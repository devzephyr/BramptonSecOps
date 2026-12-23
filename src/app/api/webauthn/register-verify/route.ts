import { prisma } from "@/lib/db";
import { findAccount, hashEnrollmentCode, requireUser } from "@/lib/auth";
import { tokensEqual } from "@/lib/canonical";
import { badRequest, forbidden, json, notFound, tooManyRequests } from "@/lib/http";
import { checkRateLimit } from "@/lib/rate-limit";
import { verifyRegistration } from "@/lib/webauthn";

export async function POST(request: Request) {
  const rate = checkRateLimit(request, "webauthn-reg-verify", 15, 5 * 60 * 1000);
  if (!rate.allowed) return tooManyRequests(rate.retryAfterSec);

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return badRequest("Invalid JSON body.");
  }

  const { username, org } = body;
  if (typeof username !== "string" || typeof org !== "string") {
    return badRequest("username and org are required.");
  }
  if (!body.response) return badRequest("response is required.");

  const user = await findAccount(username, org);
  if (!user) return notFound("No account matches that username and organization.");

  const existing = await prisma.webAuthnCredential.count({ where: { userId: user.id } });
  let enrollmentHash: string | undefined;
  if (existing > 0) {
    const session = await requireUser();
    if (!session || session.id !== user.id) {
      return forbidden("This account already has a passkey. Sign in to add another.");
    }
  } else {
    const code = body.enrollmentToken;
    if (
      typeof code !== "string" ||
      !user.enrollmentTokenHash ||
      !user.enrollmentTokenExpires ||
      user.enrollmentTokenExpires < new Date() ||
      !tokensEqual(hashEnrollmentCode(code), user.enrollmentTokenHash)
    ) {
      return forbidden("Enter the enrollment code from your admin.");
    }
    enrollmentHash = user.enrollmentTokenHash;
  }

  try {
    await verifyRegistration({ userId: user.id, response: body.response, enrollmentHash });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Could not create the passkey.";
    return badRequest(message);
  }

  return json({ ok: true, userId: user.id });
}
