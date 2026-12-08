"use client";

import { useEffect, useState } from "react";
import { MoonIcon, SunIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";

export function ThemeToggle() {
  const { lang } = useI18n();
  const [dark, setDark] = useState(false);

  useEffect(() => {
    let initial = false;
    try {
      initial = window.localStorage.getItem("sc-theme") === "dark";
    } catch {
      initial = false;
    }
    setDark(initial);
    document.documentElement.classList.toggle("dark", initial);
  }, []);

  function toggle() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      window.localStorage.setItem("sc-theme", next ? "dark" : "light");
    } catch {
      // Ignore storage errors in restricted environments.
    }
  }

  const label =
    lang === "fr"
      ? dark
        ? "Mode clair"
        : "Mode sombre"
      : dark
        ? "Light mode"
        : "Dark mode";

  return (
    <Button
      size="sm"
      variant="outline"
      aria-label={label}
      title={label}
      aria-pressed={dark}
      onClick={toggle}
    >
      {dark ? <SunIcon aria-hidden="true" /> : <MoonIcon aria-hidden="true" />}
    </Button>
  );
}
