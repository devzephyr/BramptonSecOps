import { prisma } from "@/lib/db";
import { json } from "@/lib/http";

export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return json({ ok: true, db: "up" });
  } catch (error) {
    console.error("[health] database check failed:", error);
    return json({ ok: false, db: "down" }, 503);
  }
}
