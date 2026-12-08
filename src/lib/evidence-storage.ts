import { createHash, randomBytes } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { GetObjectCommand, NoSuchKey, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

export function sha256Buffer(data: Buffer | Uint8Array) {
  return createHash("sha256").update(data).digest("hex");
}

let cachedS3: S3Client | null = null;

function s3Enabled() {
  return Boolean(process.env.S3_ENDPOINT);
}

function s3Client() {
  if (cachedS3) return cachedS3;
  const endpoint = process.env.S3_ENDPOINT!;
  const accessKeyId = process.env.S3_ACCESS_KEY;
  const secretAccessKey = process.env.S3_SECRET_KEY;
  if (!accessKeyId || !secretAccessKey) {
    throw new StorageNotConfigured("Evidence storage credentials (S3_ACCESS_KEY / S3_SECRET_KEY) are not configured.");
  }
  cachedS3 = new S3Client({
    region: process.env.S3_REGION ?? "auto",
    endpoint,
    forcePathStyle: true,
    credentials: {
      accessKeyId,
      secretAccessKey,
    },
  });
  return cachedS3;
}

export function evidenceKey(orgId: string, label: string) {
  const safe = label.replace(/[^a-zA-Z0-9._-]+/g, "_").slice(0, 80);
  return `${orgId}/${Date.now()}_${randomBytes(8).toString("hex")}_${safe}`;
}

/** Vercel caps function request bodies at 4.5 MB; the client downscales photos to fit. */
export const MAX_EVIDENCE_BYTES = 4 * 1024 * 1024;

export class StorageNotConfigured extends Error {}
export class EvidenceNotFound extends Error {}

const SAFE_DOC_MIME = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "text/plain",
  "text/csv",
  "application/octet-stream",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
]);

const BLOCKED_MIME = new Set([
  "text/html",
  "application/xhtml+xml",
  "image/svg+xml",
  "text/javascript",
  "application/javascript",
  "application/x-javascript",
]);

/** Sniff known binary formats and reject active web formats like HTML/SVG/JS. */
export function resolveEvidenceContentType(buffer: Buffer, rawHeader: string | null): string | null {
  if (buffer.length > 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return "image/jpeg";
  if (
    buffer.length > 8 &&
    buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
  ) {
    return "image/png";
  }
  if (
    buffer.length > 12 &&
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP"
  ) {
    return "image/webp";
  }
  if (buffer.length > 6 && (buffer.toString("ascii", 0, 6) === "GIF87a" || buffer.toString("ascii", 0, 6) === "GIF89a")) {
    return "image/gif";
  }
  if (buffer.length > 5 && buffer.toString("ascii", 0, 5) === "%PDF-") return "application/pdf";

  const base = (rawHeader ?? "").split(";")[0]?.trim().toLowerCase() ?? "";
  if (BLOCKED_MIME.has(base)) return null;
  // Also reject HTML/SVG payloads disguised with another MIME type.
  const head = buffer.subarray(0, 256).toString("utf8").trimStart().toLowerCase();
  if (head.startsWith("<!doctype html") || head.startsWith("<html") || head.startsWith("<svg") || head.startsWith("<?xml") && head.includes("<svg")) {
    return null;
  }
  if (SAFE_DOC_MIME.has(base)) return base;
  return "application/octet-stream";
}

export async function putObject(
  key: string,
  body: Buffer,
  contentType: string,
) {
  const client = s3Client();
  const bucket = process.env.S3_BUCKET ?? "supplychek-evidence";
  await client.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: body,
      ContentType: contentType,
    }),
  );
  return { bucket, key };
}

function localEvidencePath(key: string) {
  const root = path.resolve(process.cwd(), "data", "evidence");
  const file = path.resolve(root, key);
  if (!file.startsWith(root + path.sep)) throw new Error("Evidence key escapes the storage root.");
  return file;
}

export async function writeLocalEvidence(key: string, body: Buffer) {
  const file = localEvidencePath(key);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, body);
  return file;
}

export async function storeEvidence(key: string, body: Buffer, contentType: string) {
  if (s3Enabled()) {
    await putObject(key, body, contentType);
    return;
  }
  if (process.env.VERCEL) {
    throw new StorageNotConfigured("Evidence storage is not configured. Set the S3_* variables for R2.");
  }
  await writeLocalEvidence(key, body);
}

export async function readEvidence(key: string): Promise<Buffer> {
  if (s3Enabled()) {
    try {
      const res = await s3Client().send(
        new GetObjectCommand({ Bucket: process.env.S3_BUCKET ?? "supplychek-evidence", Key: key }),
      );
      if (!res.Body) throw new EvidenceNotFound("Stored object has no body.");
      return Buffer.from(await res.Body.transformToByteArray());
    } catch (error) {
      if (error instanceof EvidenceNotFound || error instanceof StorageNotConfigured) throw error;
      const errObj = typeof error === "object" && error !== null ? (error as { name?: unknown; $metadata?: { httpStatusCode?: number } }) : null;
      const name = errObj?.name ? String(errObj.name) : "";
      const httpStatus = errObj?.$metadata?.httpStatusCode;
      if (error instanceof NoSuchKey || name === "NoSuchKey" || name === "NotFound" || httpStatus === 404) {
        throw new EvidenceNotFound("Stored file was not found.");
      }
      throw error;
    }
  }
  if (process.env.VERCEL) {
    throw new StorageNotConfigured("Evidence storage is not configured. Set the S3_* variables for R2.");
  }
  try {
    return await readFile(localEvidencePath(key));
  } catch (error) {
    const code = typeof error === "object" && error !== null && "code" in error ? String((error as { code: unknown }).code) : "";
    if (code === "ENOENT") throw new EvidenceNotFound("Stored file was not found.");
    throw error;
  }
}
