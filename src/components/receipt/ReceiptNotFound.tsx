"use client";

import { useEffect } from "react";
import { ReceiptUnverifiedDiagram } from "@/components/plotter/illustrations";
import { useI18n } from "@/lib/i18n";

export function ReceiptNotFound() {
  const { t } = useI18n();
  const text = t.publicReceipt;

  useEffect(() => {
    document.title = text.notFoundPageTitle;
  }, [text]);

  return (
    <main className="mx-auto flex max-w-xl flex-col items-center gap-4 px-6 py-16 text-center">
      <p className="font-heading text-sm font-semibold text-muted-foreground">
        {t.brand}
      </p>
      <ReceiptUnverifiedDiagram
        className="max-w-[480px]"
        labels={{
          link: text.figureLink,
          token: text.figureToken,
          issued: text.figureIssued,
          noMatch: text.figureNoMatch,
        }}
      />
      <h1 className="font-heading text-2xl font-semibold">{text.notFound}</h1>
      <p className="max-w-md text-sm text-muted-foreground">{text.notFoundBody}</p>
    </main>
  );
}
