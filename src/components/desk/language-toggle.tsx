"use client";

import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";

/** EN and FR switch. The chosen language is a quiet secondary button, so the view keeps one primary. */
export function LanguageToggle() {
  const { lang, setLang } = useI18n();
  return (
    <div className="flex gap-1">
      {(["en", "fr"] as const).map((code) => (
        <Button
          key={code}
          size="sm"
          variant={lang === code ? "secondary" : "ghost"}
          aria-pressed={lang === code}
          lang={code}
          onClick={() => setLang(code)}
        >
          {code === "en" ? "EN" : "FR"}
        </Button>
      ))}
    </div>
  );
}
