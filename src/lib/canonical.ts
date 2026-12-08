import { createHash, timingSafeEqual } from "node:crypto";

export function canonicalize(value: unknown): string {
  if (value === null || typeof value !== "object") {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map((item) => canonicalize(item)).join(",")}]`;
  }
  const record = value as Record<string, unknown>;
  const keys = Object.keys(record).sort();
  return `{${keys
    .map((key) => `${JSON.stringify(key)}:${canonicalize(record[key])}`)
    .join(",")}}`;
}

export function sha256Hex(input: string | Uint8Array): string {
  return createHash("sha256").update(input).digest("hex");
}

/** WebAuthn challenge bytes = SHA-256(canonical ‖ nonce). */
export function challengeBytes(canonical: string, nonce: string): Uint8Array {
  const digest = createHash("sha256")
    .update(`${canonical}\u2016${nonce}`, "utf8")
    .digest();
  return new Uint8Array(digest);
}

/** Safely extracts the WebAuthn challenge string from a client assertion/registration payload. */
export function extractClientChallenge(response: unknown): string | null {
  if (!response || typeof response !== "object") return null;
  const inner = (response as { response?: unknown }).response;
  if (!inner || typeof inner !== "object") return null;
  const clientDataJSON = (inner as { clientDataJSON?: unknown }).clientDataJSON;
  if (typeof clientDataJSON !== "string" || !clientDataJSON) return null;
  try {
    const parsed = JSON.parse(
      Buffer.from(clientDataJSON, "base64url").toString("utf8"),
    ) as { challenge?: unknown };
    return typeof parsed.challenge === "string" && parsed.challenge ? parsed.challenge : null;
  } catch {
    return null;
  }
}

export function tokensEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  if (left.length !== right.length) {
    timingSafeEqual(left, Buffer.alloc(left.length));
    return false;
  }
  return timingSafeEqual(left, right);
}
