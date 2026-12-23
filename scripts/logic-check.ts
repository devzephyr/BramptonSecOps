import assert from "node:assert/strict";

process.env.DATABASE_URL ??= "postgres://unused@localhost/unused";
async function main() {
  const { evidenceKey } = await import("../src/lib/evidence-storage");
  const { hashEnrollmentCode, newEnrollmentCode } = await import("../src/lib/auth");
  const { mergeRequestedPatch } = await import("../src/lib/cases");
  const { ROUTE, SIM_STEPS, simPosition } = await import("./routes");
  const { DOC_TYPES, isDocType, parseAmountCents } = await import("../src/lib/policy");
  const { DocType } = await import("@prisma/client");
  const org = "org123";
  for (const label of ["bill of lading.pdf", "../../etc/passwd", "a/../../x", "photo.webp"]) {
    const key = evidenceKey(org, label);
    assert.match(key, /^org123\/\d+_[a-f0-9]{16}_[A-Za-z0-9._-]{1,80}$/, key);
  }
  const { code, hash } = newEnrollmentCode();
  assert.equal(hashEnrollmentCode(code), hash);
  assert.equal(hashEnrollmentCode(code.replace(/-/g, "").toLowerCase()), hash);
  assert.equal(hashEnrollmentCode(` ${code.toLowerCase()} `), hash);
  assert.deepEqual(mergeRequestedPatch({ a: "1" }, { requested: { b: 2, c: "x", "bad key": "y" } }), { a: "1", c: "x" });
  assert.deepEqual(simPosition(0), ROUTE[0]);
  assert.deepEqual(simPosition(SIM_STEPS), ROUTE[ROUTE.length - 1]);
  assert.deepEqual(simPosition(SIM_STEPS * 5), ROUTE[ROUTE.length - 1]);
  const mid = simPosition(SIM_STEPS / 2);
  assert.ok(mid.lat > ROUTE[0].lat && mid.lat < ROUTE[ROUTE.length - 1].lat);
  assert.deepEqual([...DOC_TYPES].sort(), Object.values(DocType).sort());
  assert.ok(isDocType("invoice") && !isDocType("Invoice") && !isDocType(null));
  assert.equal(parseAmountCents(""), null);
  assert.equal(parseAmountCents(null), null);
  assert.equal(parseAmountCents("1,234.5"), 123450);
  assert.equal(parseAmountCents("$ 0.07"), 7);
  assert.equal(parseAmountCents("12"), 1200);
  for (const bad of ["-5", "1.234", "abc", "1e5", "9999999999"]) assert.equal(parseAmountCents(bad), undefined, bad);

  const { DutyStatus } = await import("@prisma/client");
  const { DUTY_STATUSES, summarizeHos } = await import("../src/lib/hos");
  const { dutyHash, GENESIS_HASH } = await import("../src/lib/duty");
  assert.deepEqual([...DUTY_STATUSES].sort(), Object.values(DutyStatus).sort());
  const H = 3600_000, M = 60_000, t0 = Date.UTC(2026, 8, 26, 6);
  const at = (status: (typeof DUTY_STATUSES)[number], offset: number) => ({ status, at: new Date(t0 + offset) });
  assert.equal(summarizeHos([], t0).breakOwed, false);
  assert.equal(summarizeHos([at("driving", 0)], t0 + 8 * H - M).breakOwed, false);
  assert.equal(summarizeHos([at("driving", 0)], t0 + 8 * H + 10 * M).overLimitMs, 10 * M);
  // A 20-minute stop is not a break: driving keeps accumulating.
  const short = [at("driving", 0), at("on_duty", 5 * H), at("driving", 5 * H + 20 * M)];
  assert.equal(summarizeHos(short, t0 + 8 * H + 20 * M).drivingMs, 8 * H);
  // Ten minutes into the owed break, twenty remain; at thirty the clock resets.
  const owed = [...short, at("off_duty", 8 * H + 20 * M)];
  assert.equal(summarizeHos(owed, t0 + 8 * H + 30 * M).breakLeftMs, 20 * M);
  assert.equal(summarizeHos(owed, t0 + 8 * H + 50 * M).drivingMs, 0);
  // On duty then off duty back to back is one continuous break.
  const split = [at("driving", 0), at("on_duty", 4 * H), at("off_duty", 4 * H + 15 * M), at("driving", 4 * H + 30 * M)];
  assert.equal(summarizeHos(split, t0 + 6 * H).drivingMs, 90 * M);
  assert.equal(summarizeHos([at("driving", 0), at("on_duty", 4 * H), at("driving", 4 * H + 29 * M)], t0 + 6 * H).drivingMs, 4 * H + 91 * M);
  const entry = {
    driverId: "d", seq: 1, kind: "status", status: "driving" as const, at: new Date(t0), lat: null, lng: null,
    loadId: null, note: null, source: "driver", refId: null, actorId: "d", prevHash: GENESIS_HASH,
  };
  assert.notEqual(dutyHash(entry), dutyHash({ ...entry, at: new Date(t0 - H) }), "back-dating changes the hash");
  assert.notEqual(dutyHash(entry), dutyHash({ ...entry, status: "off_duty" as const }));
  const { normalizeLoadRef } = await import("../src/lib/policy");
  assert.equal(normalizeLoadRef("4419"), "LO-4419");
  assert.equal(normalizeLoadRef(" lo-4419 "), "LO-4419");
  assert.equal(normalizeLoadRef("LO 12"), "LO-12");
  for (const bad of ["", "LO-", "44a", "PP-204", "12345678901"]) assert.equal(normalizeLoadRef(bad), null, bad);
  const { toFlagView } = await import("../src/lib/flags");
  const { referenceCode } = await import("../src/lib/reference");
  // Sentences stored by older versions still map to codes, so they translate.
  assert.deepEqual(toFlagView("dock does not match the file"), { code: "ON_FILE_MISMATCH", params: { field: "dock" } });
  assert.deepEqual(toFlagView("Not the domain on file (peelproduce.example)"), { code: "DOMAIN_NOT_ON_FILE", params: { onFile: "peelproduce.example" } });
  assert.equal(toFlagView("A mail check does not prove this request is real").code, "MAIL_AUTH_NOT_CHECKED");
  assert.equal(toFlagView("The message asks for access").code, "CREDENTIAL_ASK");
  assert.deepEqual(
    toFlagView({ code: "DOMAIN_NOT_ON_FILE", kind: "heuristic", detail: "x.co is not the domain on file (y.example)." }),
    { code: "DOMAIN_NOT_ON_FILE", params: { domain: "x.co", onFile: "y.example" } },
  );
  assert.deepEqual(toFlagView("something new"), { code: "OTHER", params: {}, text: "something new" });
  assert.equal(referenceCode("26e16a94fe7bbfcf9cf0e1aee8105490d0eb44c16e20b06fe3628667eb2101b0"), "26E1-6A94-FE7B");

  // Checklists: the playbooks hold codes, and every sentence older cases saved maps back to one.
  const { isStepCode, STEP_CODES, toStep } = await import("../src/lib/oob-steps");
  const { playbooks } = await import("../src/lib/playbooks");
  const used = Object.values(playbooks().requestTypes).flatMap((book) => book.oobSteps);
  assert.ok(used.length > 0 && used.every(isStepCode));
  assert.equal(new Set(used).size, used.length, "a step code is used twice");
  assert.ok(STEP_CODES.every((code) => toStep(code) === code));
  assert.equal(toStep("Stop. Do not change anything in your payment system."), "bank_change.stop");
  assert.equal(toStep("Write who confirmed the stop."), "seed.dock_who");
  assert.equal(
    toStep("Call trade references using numbers you look up\u2014not numbers in the application."),
    "first_order_credit.call_references",
  );
  assert.equal(toStep("A step nobody wrote"), "A step nobody wrote");

  const { fieldsForRequestType, isLoadAffectingType, loadUpdateFromRequested } = await import("../src/lib/loads");
  assert.equal(isLoadAffectingType("destination_change"), true);
  assert.equal(isLoadAffectingType("bol_pod_alter"), true);
  assert.equal(isLoadAffectingType("new_carrier"), true);
  assert.equal(isLoadAffectingType("bank_change"), false);
  assert.deepEqual(loadUpdateFromRequested({ dock: "Door 8", destination: "Don Valley Frozen" }), {
    data: {
      scheduledDock: "Door 8",
      approvedDock: "Door 8",
      destination: "Don Valley Frozen",
      approvedDestination: "Don Valley Frozen",
    },
    summary: ["Dock Door 8", "Don Valley Frozen"],
  });
  assert.deepEqual(loadUpdateFromRequested({ seal: "SL-9902" }).data, { sealNumber: "SL-9902" });
  assert.deepEqual(loadUpdateFromRequested({ carrier: "North Dock" }).data, { carrierName: "North Dock" });
  const sealCase = { dock: "Door 2", destination: "Don Valley Frozen", seal: "SL-9902", carrier: "North Dock" };
  assert.deepEqual(fieldsForRequestType("bol_pod_alter", sealCase), { seal: "SL-9902" });
  assert.deepEqual(fieldsForRequestType("destination_change", sealCase), { dock: "Door 2", destination: "Don Valley Frozen" });
  assert.deepEqual(fieldsForRequestType("bank_change", sealCase), {});
  assert.deepEqual(fieldsForRequestType("new_carrier", null), {});

  const { mkdtempSync, writeFileSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const path = await import("node:path");
  const { findUnscopedQueries } = await import("./tenancy-check.mjs");
  const tenancyDir = mkdtempSync(path.join(tmpdir(), "tenancy-"));
  const routeFile = path.join(tenancyDir, "route.ts");
  writeFileSync(
    routeFile,
    `export async function leaks(id: string) { return prisma.load.findFirst({ where: { id } }); }
export async function scoped(id: string, orgId: string) { return prisma.load.findFirst({ where: { id, orgId } }); }
export async function guarded(id: string, orgId: string) {
  await prisma.load.findFirst({ where: { id, orgId } });
  return prisma.load.update({ where: { id }, data: {} });
}
export async function exempt(id: string) {
  // tenancy: test fixture
  return prisma.load.findUnique({ where: { id } });
}
`,
  );
  assert.deepEqual(findUnscopedQueries([routeFile], new Set(["load"])).map((hit: { line: number }) => hit.line), [1]);

  // Evidence MIME sniffing and active-content blocking
  const { resolveEvidenceContentType } = await import("../src/lib/evidence-storage");
  assert.equal(resolveEvidenceContentType(Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00]), "text/html"), "image/jpeg");
  assert.equal(
    resolveEvidenceContentType(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00]), "application/octet-stream"),
    "image/png",
  );
  assert.equal(resolveEvidenceContentType(Buffer.from("%PDF-1.7\n"), "application/octet-stream"), "application/pdf");
  assert.equal(resolveEvidenceContentType(Buffer.from("hello"), "text/html; charset=utf-8"), null);
  assert.equal(resolveEvidenceContentType(Buffer.from("hello"), "image/svg+xml"), null);
  assert.equal(resolveEvidenceContentType(Buffer.from("<!doctype html><script>alert(1)</script>"), "text/plain"), null);
  assert.equal(resolveEvidenceContentType(Buffer.from("<svg onload=alert(1)></svg>"), "application/octet-stream"), null);
  assert.equal(resolveEvidenceContentType(Buffer.from("sku,qty\nA,1\n"), "text/csv"), "text/csv");

  // Rate limiter bounds and scope isolation
  const { checkRateLimit } = await import("../src/lib/rate-limit");
  const reqA = new Request("http://localhost/test", { headers: { "x-forwarded-for": "198.51.100.10" } });
  const reqB = new Request("http://localhost/test", { headers: { "x-forwarded-for": "198.51.100.11" } });
  assert.equal(checkRateLimit(reqA, "logic-test", 2, 60_000).allowed, true);
  assert.equal(checkRateLimit(reqA, "logic-test", 2, 60_000).allowed, true);
  const denied = checkRateLimit(reqA, "logic-test", 2, 60_000);
  assert.equal(denied.allowed, false);
  assert.ok(denied.retryAfterSec >= 1);
  assert.equal(checkRateLimit(reqB, "logic-test", 2, 60_000).allowed, true);
  assert.equal(checkRateLimit(reqA, "logic-test-other", 2, 60_000).allowed, true);

  // mergeRequestedPatch caps and array guard
  assert.deepEqual(mergeRequestedPatch({ a: "1" }, { requested: ["bad"] as unknown as Record<string, unknown> }), { a: "1" });
  const many: Record<string, string> = {};
  for (let i = 0; i < 30; i++) many[`k${String.fromCharCode(65 + (i % 26))}${String.fromCharCode(97 + Math.floor(i / 26))}`] = "v";
  assert.equal(Object.keys(mergeRequestedPatch({}, { requested: many })).length, 20);
  assert.equal(mergeRequestedPatch({}, { dock: `  ${"D".repeat(250)}  ` }).dock.length, 200);

  // extractClientChallenge defensive parsing
  const { extractClientChallenge } = await import("../src/lib/canonical");
  const validClientData = Buffer.from(JSON.stringify({ challenge: "abc123" })).toString("base64url");
  assert.equal(extractClientChallenge({ response: { clientDataJSON: validClientData } }), "abc123");
  assert.equal(extractClientChallenge(null), null);
  assert.equal(extractClientChallenge({ response: { clientDataJSON: "!!!not-json" } }), null);
  assert.equal(extractClientChallenge({ response: {} }), null);

  // Streaming body size limit
  const { readBodyWithLimit } = await import("../src/lib/http");
  const smallReq = new Request("http://localhost/upload", { method: "POST", body: "hello" });
  assert.equal((await readBodyWithLimit(smallReq, 10))?.toString("utf8"), "hello");
  const largeReq = new Request("http://localhost/upload", { method: "POST", body: "x".repeat(25) });
  assert.equal(await readBodyWithLimit(largeReq, 10), null);

  // Static API route authentication & RBAC coverage gate
  const { readdirSync, readFileSync } = await import("node:fs");
  const ts = await import("typescript");
  const apiRoot = path.resolve(process.cwd(), "src/app/api");
  const walkRoutes = (dir: string): string[] =>
    readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) return walkRoutes(full);
      return entry.name === "route.ts" ? [full] : [];
    });
  const PUBLIC_API_ROUTES = new Set([
    "health/route.ts",
    "orgs/route.ts",
    "receipts/[token]/route.ts",
    "session/route.ts",
    "session/sign-out/route.ts",
    "webauthn/register-options/route.ts",
    "webauthn/register-verify/route.ts",
    "webauthn/sign-in-options/route.ts",
    "webauthn/sign-in-verify/route.ts",
  ]);
  const HTTP_METHODS = new Set(["GET", "POST", "PATCH", "PUT", "DELETE"]);
  for (const file of walkRoutes(apiRoot)) {
    const rel = path.relative(apiRoot, file).split(path.sep).join("/");
    if (PUBLIC_API_ROUTES.has(rel)) continue;
    const text = readFileSync(file, "utf8");
    const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);
    for (const stmt of source.statements) {
      if (
        ts.isFunctionDeclaration(stmt) &&
        stmt.name &&
        HTTP_METHODS.has(stmt.name.text) &&
        stmt.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)
      ) {
        const body = stmt.getText(source);
        assert.ok(
          /\brequire(User|Role)\s*\(/.test(body),
          `${rel} ${stmt.name.text} must call requireUser() or requireRole()`,
        );
        if (rel.startsWith("verify-cases/") || rel === "directory/route.ts") {
          assert.ok(
            /\b(requireRole|hasRole)\s*\(/.test(body),
            `${rel} ${stmt.name.text} must gate access with requireRole() or hasRole()`,
          );
        }
        if (rel.startsWith("orgs/users/")) {
          assert.ok(
            /\b(requireRole|hasRole)\s*\([^)]*(MANAGERS|"admin")/.test(body),
            `${rel} ${stmt.name.text} must require MANAGERS or admin`,
          );
        }
      }
    }
  }

  console.log("checks ok");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
