import { prisma } from "@/lib/db";
import { findAccount, hashEnrollmentCode, requireUser } from "@/lib/auth";
import { tokensEqual } from "@/lib/canonical";
import { badRequest, forbidden, json, notFound, tooManyRequests } from "@/lib/http";
import { checkRateLimit } from "@/lib/rate-limit";
import { registrationOptions } from "@/lib/webauthn";

export async function POST(request: Request) {
  const rate = checkRateLimit(request, "webauthn-reg-opt", 15, 5 * 60 * 1000);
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

  const user = await findAccount(username, org);
  if (!user) return notFound("No account matches that username and organization.");

  const existing = await prisma.webAuthnCredential.count({ where: { userId: user.id } });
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
      return forbidden("An enrollment code from your admin is required.");
    }
  }

  const options = await registrationOptions(user);
  return json({ optionsJSON: options });
}
