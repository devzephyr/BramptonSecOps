import type { Metadata } from "next";
import { ReceiptNotFound } from "@/components/receipt/ReceiptNotFound";

export const metadata: Metadata = {
  title: "SupplyChek: receipt not found",
  robots: { index: false, follow: false },
};

export default ReceiptNotFound;
