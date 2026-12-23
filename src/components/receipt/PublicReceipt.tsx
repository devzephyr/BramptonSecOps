"use client";

import { createLocalJWKSet, jwtVerify } from "jose";
import { AlertCircle, CheckCircle2, Printer } from "lucide-react";
import { useEffect, useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from "@/components/ui/card";
import { fieldTitle, roleTitle, useI18n, type Lang, type Messages } from "@/lib/i18n";
import { redactValue } from "@/lib/policy";
import { referenceCode } from "@/lib/reference";
import { requestTitle } from "@/preview/data";

export type ReceiptApprover = {
  role: string;
  name: string;
  approvedAt: string;
};

export type ReceiptClaims = {
  requestType: string;
  payloadHash: string;
  matchesUploaded: boolean;
  dualControl: boolean;
  uv: boolean;
  approvers: ReceiptApprover[];
  org: string;
  counterparty: string;
  oobNote?: string;
  onFile?: Record<string, string>;
  requested?: Record<string, string>;
};

export type PublicReceiptData = {
  token: string;
  jws: string;
  jwksKid?: string;
  claims: ReceiptClaims;
  createdAt: string;
  onFile?: Record<string, string>;
  requested?: Record<string, string>;
};

type VerifyState =
  | { status: "idle" | "checking" }
  | { status: "verified"; claims: ReceiptClaims }
  | { status: "failed"; reason: "badSignature" | "mismatch" | "checkUnavailable" };

function isStringRecord(value: unknown): value is Record<string, string> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  return Object.values(value).every((v) => typeof v === "string");
}

function parseVerifiedClaims(payload: Record<string, unknown>): ReceiptClaims | null {
  if (
    typeof payload.requestType !== "string" ||
    typeof payload.payloadHash !== "string" ||
    typeof payload.org !== "string" ||
    typeof payload.counterparty !== "string" ||
    typeof payload.dualControl !== "boolean" ||
    typeof payload.uv !== "boolean" ||
    typeof payload.matchesUploaded !== "boolean" ||
    !Array.isArray(payload.approvers)
  ) {
    return null;
  }
  const approvers: ReceiptApprover[] = [];
  for (const row of payload.approvers) {
    if (
      typeof row !== "object" ||
      row === null ||
      typeof (row as Record<string, unknown>).role !== "string" ||
      typeof (row as Record<string, unknown>).name !== "string" ||
      typeof (row as Record<string, unknown>).approvedAt !== "string"
    ) {
      return null;
    }
    const r = row as ReceiptApprover;
    approvers.push({ role: r.role, name: r.name, approvedAt: r.approvedAt });
  }
  return {
    requestType: payload.requestType,
    payloadHash: payload.payloadHash,
    matchesUploaded: payload.matchesUploaded,
    dualControl: payload.dualControl,
    uv: payload.uv,
    approvers,
    org: payload.org,
    counterparty: payload.counterparty,
    oobNote: typeof payload.oobNote === "string" ? payload.oobNote : undefined,
    onFile: isStringRecord(payload.onFile) ? payload.onFile : undefined,
    requested: isStringRecord(payload.requested) ? payload.requested : undefined,
  };
}

function fieldName(key: string, t: Messages) {
  return t.publicReceipt.fields[key] ?? fieldTitle(key, t);
}

/** Receipts signed before the role was renamed still say "manager". */
function roleName(role: string, t: Messages) {
  return roleTitle(role === "manager" ? "logistics" : role, t);
}

/** French sets a no-break space before a colon. */
function label(text: string, lang: Lang) {
  return lang === "fr" ? `${text}\u00a0:` : `${text}:`;
}

function formatToronto(iso: string, lang: Lang) {
  return new Intl.DateTimeFormat(lang === "fr" ? "fr-CA" : "en-CA", {
    timeZone: "America/Toronto",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
    timeZoneName: "shortOffset",
  }).format(new Date(iso));
}

function redactFields(fields: Record<string, string> | undefined) {
  if (!fields) return null;
  const entries = Object.entries(fields);
  if (entries.length === 0) return null;
  return Object.fromEntries(
    entries.map(([key, value]) => [key, redactValue(key, value)]),
  );
}

function SummaryBlock({
  claims,
  onFile,
  requested,
}: {
  claims: ReceiptClaims;
  onFile?: Record<string, string>;
  requested?: Record<string, string>;
}) {
  const { lang, t } = useI18n();
  const onFileRedacted = redactFields(onFile ?? claims.onFile);
  const requestedRedacted = redactFields(requested ?? claims.requested);

  return (
    <dl className="grid gap-3 text-sm">
      <div className="grid gap-0.5">
        <dt className="text-muted-foreground">{t.orgLabel}</dt>
        <dd className="font-medium">{claims.org}</dd>
      </div>
      <div className="grid gap-0.5">
        <dt className="text-muted-foreground">{t.who}</dt>
        <dd className="font-medium">{claims.counterparty}</dd>
      </div>
      {onFileRedacted ? (
        <div className="grid gap-1">
          <dt className="text-muted-foreground">{t.onFile}</dt>
          <dd className="font-mono text-xs">
            {Object.entries(onFileRedacted).map(([key, value]) => (
              <div key={key}>
                {label(fieldName(key, t), lang)} {value}
              </div>
            ))}
          </dd>
        </div>
      ) : null}
      {requestedRedacted ? (
        <div className="grid gap-1">
          <dt className="text-muted-foreground">{t.requestedChange}</dt>
          <dd className="font-mono text-xs">
            {Object.entries(requestedRedacted).map(([key, value]) => (
              <div key={key}>
                {label(fieldName(key, t), lang)} {value}
              </div>
            ))}
          </dd>
        </div>
      ) : null}
      {claims.oobNote?.trim() ? (
        <div className="grid gap-0.5">
          <dt className="text-muted-foreground">{t.publicReceipt.confirmedByPhone}</dt>
          <dd>{claims.oobNote.trim()}</dd>
        </div>
      ) : null}
    </dl>
  );
}

export function PublicReceipt({
  token,
  initial,
}: {
  token: string;
  initial?: PublicReceiptData | null;
}) {
  const { lang, t } = useI18n();
  const text = t.publicReceipt;
  const [data, setData] = useState<PublicReceiptData | null>(initial ?? null);
  const [loadError, setLoadError] = useState<"notFound" | "loadFailed" | null>(
    initial === null ? "notFound" : null,
  );
  const [verify, setVerify] = useState<VerifyState>({ status: "idle" });

  // No dependency list: Next writes its English title after the first render, so later renders set it again.
  useEffect(() => {
    document.title = text.pageTitle;
  });

  useEffect(() => {
    if (initial !== undefined) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`/api/receipts/${encodeURIComponent(token)}`, {
          cache: "no-store",
        });
        if (!res.ok) {
          if (!cancelled) {
            setLoadError(res.status === 404 ? "notFound" : "loadFailed");
          }
          return;
        }
        const body = (await res.json()) as PublicReceiptData;
        if (!cancelled) {
          setData(body);
          setLoadError(null);
        }
      } catch {
        if (!cancelled) setLoadError("loadFailed");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [initial, token]);

  useEffect(() => {
    if (!data?.jws) return;
    let cancelled = false;
    setVerify({ status: "checking" });
    (async () => {
      const fail = (reason: "badSignature" | "mismatch" | "checkUnavailable") => {
        if (!cancelled) setVerify({ status: "failed", reason });
      };
      let jwks: ReturnType<typeof createLocalJWKSet>;
      try {
        const res = await fetch("/.well-known/jwks.json");
        if (!res.ok) return fail("checkUnavailable");
        jwks = createLocalJWKSet(await res.json());
      } catch {
        return fail("checkUnavailable");
      }
      try {
        const { payload } = await jwtVerify(data.jws, jwks, {
          issuer: "supplychek",
          algorithms: ["EdDSA"],
          typ: "JWT",
        });
        const verifiedClaims = parseVerifiedClaims(payload as Record<string, unknown>);
        if (!verifiedClaims || verifiedClaims.payloadHash !== data.claims.payloadHash) {
          return fail("mismatch");
        }
        if (!cancelled) setVerify({ status: "verified", claims: verifiedClaims });
      } catch {
        fail("badSignature");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [data?.jws, data?.claims.payloadHash]);

  // Once the signature is verified, render exclusively from the signed JWS payload.
  const claims = verify.status === "verified" ? verify.claims : data?.claims;
  const displayedOnFile = verify.status === "verified" ? verify.claims.onFile : data?.onFile;
  const displayedRequested = verify.status === "verified" ? verify.claims.requested : data?.requested;

  if (loadError) {
    return (
      <main className="mx-auto flex min-h-screen max-w-2xl items-center p-6">
        <Alert variant="error" className="w-full">
          <AlertCircle />
          <AlertTitle>{text.unavailable}</AlertTitle>
          <AlertDescription>{text[loadError]}</AlertDescription>
        </Alert>
      </main>
    );
  }

  if (!data || !claims) {
    return (
      <main className="mx-auto flex min-h-screen max-w-2xl items-center justify-center p-6 text-muted-foreground text-sm">
        {text.loading}
      </main>
    );
  }

  return (
    <main className="public-receipt mx-auto min-h-screen max-w-2xl p-6 pb-16">
      <div
        className="receipt-watermark pointer-events-none fixed inset-0 flex items-center justify-center opacity-[0.07] print:opacity-20"
        aria-hidden="true"
        role="presentation"
      >
        <p className="max-w-md rotate-[-18deg] text-center font-heading text-lg">
          {t.notGov}
        </p>
      </div>

      <Card className="print-stamp relative">
        <CardHeader className="gap-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0 flex-1">
              <h1 className="font-heading font-semibold text-xl leading-snug">
                {t.receiptTitle}
              </h1>
              <CardDescription className="mt-1">
                {text.intro}
              </CardDescription>
            </div>
            <div className="no-print flex shrink-0 flex-wrap items-center gap-2 sm:flex-col sm:items-end">
              {verify.status === "verified" ? (
                <Badge variant="success">
                  <CheckCircle2 />
                  {text.authentic}
                </Badge>
              ) : null}
              {verify.status === "checking" ? (
                <Badge variant="outline">{text.checking}</Badge>
              ) : null}
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => window.print()}
              >
                <Printer />
                {t.print}
              </Button>
            </div>
          </div>
          {verify.status === "failed" ? (
            <Alert variant="error">
              <AlertCircle />
              <AlertTitle>{text.notConfirmed}</AlertTitle>
              <AlertDescription>{text[verify.reason]}</AlertDescription>
            </Alert>
          ) : null}
          {verify.status === "verified" ? (
            <div className="print-only hidden">
              <Badge variant="success">
                <CheckCircle2 />
                {text.authentic}
              </Badge>
            </div>
          ) : null}
        </CardHeader>
        <CardContent className="grid gap-6">
          <p className="text-muted-foreground text-xs print:text-foreground">
            {t.notGov}
          </p>

          <section className="grid gap-2">
            <h2 className="font-heading font-semibold text-sm">{text.request}</h2>
            <p className="text-sm">{requestTitle(claims.requestType, lang)}</p>
          </section>

          <section className="grid gap-2">
            <h2 className="font-heading font-semibold text-sm">
              {text.summary}
            </h2>
            <SummaryBlock
              claims={claims}
              onFile={displayedOnFile}
              requested={displayedRequested}
            />
          </section>

          <section className="grid gap-2">
            <h2 className="font-heading font-semibold text-sm">{t.referenceCode}</h2>
            <p className="font-mono text-base font-semibold tracking-wider">
              {referenceCode(claims.payloadHash)}
            </p>
            <p className="text-muted-foreground text-xs">
              {text.codeHint}
            </p>
            <p className="text-sm">{label(t.matches, lang)} {claims.matchesUploaded ? t.yes : t.no}</p>
          </section>

          <section className="grid gap-2">
            <h2 className="font-heading font-semibold text-sm">{text.approvers}</h2>
            <ul className="grid gap-2 text-sm">
              {claims.approvers.map((approver) => (
                <li key={`${approver.name}-${approver.approvedAt}`} className="flex flex-wrap gap-x-3">
                  <span className="font-medium">{approver.name}</span>
                  <span className="text-muted-foreground">{roleName(approver.role, t)}</span>
                  <span className="text-muted-foreground">{formatToronto(approver.approvedAt, lang)}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="grid gap-1 text-sm">
            <p>
              {label(text.twoPerson, lang)}{" "}
              <span className="font-medium">
                {claims.dualControl ? t.yes : t.no}
              </span>
            </p>
            <p>
              {label(text.userVerified, lang)}{" "}
              <span className="font-medium">{claims.uv ? t.yes : t.no}</span>
            </p>
          </section>

          <section className="border-t pt-4 text-muted-foreground text-xs">
            <p>{text.issued.replace("{date}", formatToronto(data.createdAt, lang))}</p>
            <details className="mt-2">
              <summary className="cursor-pointer">{t.technicalDetails}</summary>
              <p className="mt-1">{label(t.fullFingerprint, lang)}</p>
              <p className="font-mono break-all">{claims.payloadHash}</p>
              <p className="mt-1 font-mono">{label(text.receiptId, lang)} {data.token}</p>
            </details>
          </section>
        </CardContent>
      </Card>
    </main>
  );
}
