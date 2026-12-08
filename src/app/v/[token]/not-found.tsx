import type { Metadata } from "next";
import { ReceiptUnverifiedDiagram } from "@/components/plotter/illustrations";

export const metadata: Metadata = {
  title: "Receipt not found — SupplyChek",
  robots: { index: false, follow: false },
};

export default function ReceiptNotFound() {
  return (
    <main className="mx-auto flex max-w-xl flex-col items-center gap-4 px-6 py-16 text-center">
      <p className="font-heading text-sm font-semibold text-muted-foreground">
        SupplyChek
      </p>
      <ReceiptUnverifiedDiagram className="max-w-[480px]" />
      <h1 className="font-heading text-2xl font-semibold">Receipt not found</h1>
      <p className="max-w-md text-sm text-muted-foreground">
        This verification link is invalid, revoked, or has expired. Ask the
        sender for a current receipt link.
      </p>
    </main>
  );
}
