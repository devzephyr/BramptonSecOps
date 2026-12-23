import type { ReactNode } from "react";
import { LanguageToggle } from "@/components/desk/language-toggle";
import { I18nProvider } from "@/lib/i18n";

/** Wraps the receipt and its not-found page, so both carry the language switch. */
export default function ReceiptLayout({ children }: { children: ReactNode }) {
  return (
    <I18nProvider>
      <div className="no-print relative mx-auto flex max-w-2xl justify-end px-6 pt-4">
        <LanguageToggle />
      </div>
      {children}
    </I18nProvider>
  );
}
