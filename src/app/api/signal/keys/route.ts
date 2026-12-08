import { prisma } from "@/lib/db";
import { hasRole, requireUser } from "@/lib/auth";
import { CASE_STAFF } from "@/lib/policy";
import { badRequest, forbidden, json, unauthorized } from "@/lib/http";

const MAX_DEVICES_PER_USER = 10;

function isB64(value: unknown, max = 256): value is string {
  return (
    typeof value === "string" &&
    value.length > 0 &&
    value.length <= max &&
    /^[A-Za-z0-9+/=_-]+$/.test(value)
  );
}

function validInt32(value: unknown, min = 0): value is number {
  return (
    typeof value === "number" &&
    Number.isInteger(value) &&
    value >= min &&
    value <= 0x7fffffff
  );
}

export async function POST(request: Request) {
  const user = await requireUser();
  if (!user) return unauthorized();
  if (!hasRole(user, CASE_STAFF)) {
    return forbidden("Only supplier or logistics staff can publish messaging keys.");
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return badRequest("Invalid JSON body.");
  }

  const { registrationId, identityKey, signedPreKey, oneTimePreKeys } = body;
  if (!validInt32(body.deviceId, 1)) return badRequest("deviceId is required.");
  const deviceId = body.deviceId;
  if (!validInt32(registrationId, 0)) {
    return badRequest("registrationId is required.");
  }
  if (!isB64(identityKey, 128)) return badRequest("identityKey is required.");
  const signed = signedPreKey as Record<string, unknown> | undefined;
  if (
    !signed ||
    !validInt32(signed.keyId, 0) ||
    !isB64(signed.publicKey, 128) ||
    !isB64(signed.signature, 256)
  ) {
    return badRequest("signedPreKey is required.");
  }
  if (!Array.isArray(oneTimePreKeys) || oneTimePreKeys.length > 100) {
    return badRequest("oneTimePreKeys must be an array of at most 100.");
  }
  for (const row of oneTimePreKeys) {
    const pre = row as Record<string, unknown>;
    if (!validInt32(pre.keyId, 0) || !isB64(pre.publicKey, 128)) {
      return badRequest("Each one-time prekey needs keyId and publicKey.");
    }
  }

  const existingDevices = await prisma.signalIdentity.findMany({
    where: { userId: user.id },
    select: { deviceId: true },
  });
  if (
    !existingDevices.some((d) => d.deviceId === deviceId) &&
    existingDevices.length >= MAX_DEVICES_PER_USER
  ) {
    return badRequest("Too many messaging devices registered for this account.");
  }

  await prisma.$transaction(async (tx) => {
    await tx.signalIdentity.upsert({
      where: { userId_deviceId: { userId: user.id, deviceId } },
      create: {
        userId: user.id,
        deviceId,
        registrationId,
        identityKey,
      },
      update: {
        registrationId,
        identityKey,
      },
    });
    await tx.signalSignedPreKey.upsert({
      where: {
        userId_deviceId_keyId: { userId: user.id, deviceId, keyId: signed.keyId as number },
      },
      create: {
        userId: user.id,
        deviceId,
        keyId: signed.keyId as number,
        publicKey: signed.publicKey as string,
        signature: signed.signature as string,
      },
      update: {
        publicKey: signed.publicKey as string,
        signature: signed.signature as string,
      },
    });
    await tx.signalOneTimePreKey.deleteMany({ where: { userId: user.id, deviceId } });
    if (oneTimePreKeys.length > 0) {
      await tx.signalOneTimePreKey.createMany({
        data: (oneTimePreKeys as Record<string, unknown>[]).map((pre) => ({
          userId: user.id,
          deviceId,
          keyId: pre.keyId as number,
          publicKey: pre.publicKey as string,
        })),
        skipDuplicates: true,
      });
    }
  });
  return json({ ok: true, deviceId });
}
