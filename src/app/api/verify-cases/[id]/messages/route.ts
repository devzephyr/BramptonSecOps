import { prisma } from "@/lib/db";
import { hasRole, requireUser } from "@/lib/auth";
import { CASE_STAFF } from "@/lib/policy";
import { badRequest, forbidden, json, notFound, unauthorized } from "@/lib/http";

type Params = { params: Promise<{ id: string }> };

async function orgCase(id: string, orgId: string) {
  return prisma.verifyCase.findFirst({
    where: { id, orgId },
    select: { id: true, revokedAt: true },
  });
}

const ENVELOPE_KEY_RE = /^[A-Za-z0-9_-]{1,64}(\.\d{1,10})?$/;
const FORBIDDEN_KEYS = new Set(["__proto__", "constructor", "prototype"]);

/** `from` is the sender's device, so readers decrypt with the right session instead of guessing. */
function validEnvelopes(value: unknown): value is Record<string, { type: number; body: string; from?: number }> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const entries = Object.entries(value as Record<string, unknown>);
  if (entries.length === 0 || entries.length > 25) return false;
  return entries.every(([key, env]) => {
    if (FORBIDDEN_KEYS.has(key) || !ENVELOPE_KEY_RE.test(key)) return false;
    if (typeof env !== "object" || env === null || Array.isArray(env)) return false;
    const row = env as Record<string, unknown>;
    return (
      (row.type === 1 || row.type === 3) &&
      typeof row.body === "string" &&
      row.body.length > 0 &&
      row.body.length < 20000 &&
      /^[A-Za-z0-9+/=]+$/.test(row.body) &&
      (row.from === undefined || (Number.isInteger(row.from) && (row.from as number) > 0 && (row.from as number) <= 0x7fffffff))
    );
  });
}

export async function GET(_request: Request, { params }: Params) {
  const user = await requireUser();
  if (!user) return unauthorized();
  if (!hasRole(user, CASE_STAFF)) return forbidden("Only supplier or logistics staff can view cases.");
  const { id } = await params;
  if (!(await orgCase(id, user.orgId))) return notFound();

  const rows = await prisma.message.findMany({
    where: { orgId: user.orgId, caseId: id },
    orderBy: { createdAt: "desc" },
    take: 200,
    include: { sender: { select: { id: true, name: true, role: true } } },
  });
  rows.reverse();
  return json({
    messages: rows.map((row) => ({
      id: row.id,
      envelopes: row.envelopes,
      bodyHash: row.bodyHash,
      createdAt: row.createdAt,
      sender: row.sender,
      own: row.senderId === user.id,
    })),
  });
}

export async function POST(request: Request, { params }: Params) {
  const user = await requireUser();
  if (!user) return unauthorized();
  if (!hasRole(user, CASE_STAFF)) return forbidden("Only supplier or logistics staff can view cases.");
  const { id } = await params;
  const kase = await orgCase(id, user.orgId);
  if (!kase) return notFound();
  if (kase.revokedAt) return forbidden("This case was revoked. You can't send new messages.");

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return badRequest("Invalid JSON body.");
  }
  if (!validEnvelopes(body.envelopes)) {
    return badRequest("envelopes must map recipient ids to ciphertext.");
  }
  const senderDevices = new Set(
    Object.values(body.envelopes).flatMap((env) => (env.from === undefined ? [] : [env.from])),
  );
  if (senderDevices.size > 1) return badRequest("All envelopes must come from one device.");
  const [fromDevice] = [...senderDevices];
  if (fromDevice !== undefined) {
    const registered = await prisma.signalIdentity.count({ where: { userId: user.id, deviceId: fromDevice } });
    if (!registered) return badRequest("This device is not set up for secure messaging. Reload the page and try again.");
  }
  const bodyHash = body.bodyHash;
  if (typeof bodyHash !== "string" || !/^[a-f0-9]{64}$/.test(bodyHash)) {
    return badRequest("bodyHash must be a sha256 hex digest.");
  }

  const row = await prisma.message.create({
    data: {
      orgId: user.orgId,
      caseId: id,
      senderId: user.id,
      envelopes: body.envelopes,
      bodyHash,
    },
    include: { sender: { select: { id: true, name: true, role: true } } },
  });
  return json(
    {
      id: row.id,
      envelopes: row.envelopes,
      bodyHash: row.bodyHash,
      createdAt: row.createdAt,
      sender: row.sender,
      own: true,
    },
    201,
  );
}
