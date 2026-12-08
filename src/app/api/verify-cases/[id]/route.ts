import { prisma } from "@/lib/db";
import { hasRole, requireUser } from "@/lib/auth";
import { badRequest, forbidden, json, notFound, unauthorized } from "@/lib/http";
import {
  buildCasePayload,
  clientTriedToApprove,
  mergeRequestedPatch,
  parseOobAck,
  patchTouchesPayload,
  caseInclude,
  lockCase,
  serializeCase,
  statusFromOob,
} from "@/lib/cases";
import { runHeuristics } from "@/lib/heuristics";
import { jevClassify } from "@/lib/jev";
import type { PayloadFields } from "@/lib/payload";
import { CASE_STAFF, approvalProgress } from "@/lib/policy";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  const user = await requireUser();
  if (!user) return unauthorized();
  if (!hasRole(user, CASE_STAFF)) return forbidden("Only supplier or logistics staff can view cases.");
  const { id } = await params;
  const row = await prisma.verifyCase.findFirst({
    where: { id, orgId: user.orgId },
    include: caseInclude,
  });
  if (!row || row.revokedAt) return notFound();
  return json(serializeCase(row, { includeRawText: true }));
}

export async function PATCH(request: Request, { params }: Params) {
  const user = await requireUser();
  if (!user) return unauthorized();
  if (!hasRole(user, CASE_STAFF)) return forbidden("Only supplier or logistics staff can edit a case.");
  const { id } = await params;

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return badRequest("Invalid JSON body.");
  }

  if (clientTriedToApprove(body)) {
    return forbidden(
      "Approvals must be completed with a passkey.",
    );
  }

  const result = await prisma.$transaction(async (tx) => {
    if (!(await lockCase(tx, id, user.orgId))) return notFound();
    const row = await tx.verifyCase.findFirst({
      where: { id, orgId: user.orgId },
      include: { ...caseInclude, contact: { select: { numberOnFile: true, domain: true } } },
    });
    if (!row || row.revokedAt || row.status === "revoked") return notFound();
    if (row.status === "rejected") {
      return forbidden("This case was rejected and cannot be edited.");
    }
    if (row.status === "fully_approved") {
      return forbidden("This case is already approved.");
    }

    const steps = Array.isArray(row.oobStepsJson)
      ? (row.oobStepsJson as string[])
      : [];
    let ack = parseOobAck(row.oobAckJson, steps.length);

    // The call record is what approvers sign off on, and the note goes into the partner receipt.
    // Once anyone has approved this exact request, it cannot be edited.
    const touchesCallRecord =
      "oobNote" in body || "oobSteps" in body || "oobStepIndex" in body;
    if (touchesCallRecord && !patchTouchesPayload(body)) {
      const approvals = await tx.approvalAttestation.count({
        where: { caseId: row.id, payloadHash: row.payloadHash },
      });
      if (approvals > 0) {
        return forbidden(
          "The call record is locked because someone has already approved this request.",
        );
      }
    }

    if (typeof body.oobNote === "string") {
      ack = { ...ack, note: body.oobNote.slice(0, 500) };
    }
    if (Array.isArray(body.oobSteps)) {
      ack = {
        ...ack,
        steps: body.oobSteps.map(Boolean).slice(0, steps.length),
      };
    }
    if (
      typeof body.oobStepIndex === "number" &&
      typeof body.oobStepDone === "boolean"
    ) {
      const index = body.oobStepIndex;
      if (index >= 0 && index < ack.steps.length) {
        ack.steps[index] = body.oobStepDone;
      }
    }

    let requested = row.requestedJson as PayloadFields;
    let payloadCanonical = row.payloadCanonical;
    let payloadHash = row.payloadHash;
    let status = statusFromOob(ack);
    let flagsJson = row.flagsJson;
    let jevJson = row.jevJson;

    if (patchTouchesPayload(body)) {
      requested = mergeRequestedPatch(requested, body);
      const payload = buildCasePayload({
        ...row,
        requestedJson: requested,
      });
      payloadCanonical = payload.canonical;
      payloadHash = payload.payloadHash;
      ack = parseOobAck(null, steps.length);
      status = "flagged";
      flagsJson = runHeuristics({
        rawText: row.rawText,
        requestType: row.requestType,
        onFileDomain: row.contact?.domain,
        onFile: row.onFileJson as PayloadFields,
        requested,
      });
      jevJson = jevClassify(row.rawText, row.requestType);
    } else if (status === "pending_approval") {
      const prior = await tx.approvalAttestation.findMany({
        where: { caseId: row.id, payloadHash },
        select: { userId: true },
      });
      if (
        approvalProgress({
          dualControl: row.dualControl,
          approverIds: prior.map((item) => item.userId),
        }) === "need_second"
      ) {
        status = "pending_second";
      }
    }

    return tx.verifyCase.update({
      where: { id: row.id },
      data: {
        requestedJson: requested,
        oobAckJson: ack,
        payloadCanonical,
        payloadHash,
        flagsJson: flagsJson ?? undefined,
        jevJson: jevJson ?? undefined,
        status,
      },
      include: caseInclude,
    });
  });
  if (result instanceof Response) return result;
  return json(serializeCase(result, { includeRawText: true }));
}
