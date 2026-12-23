"use client";

import Link from "next/link";
import { LanguageToggle } from "@/components/desk/language-toggle";
import { TwoPersonReleaseDiagram } from "@/components/plotter/illustrations";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardFooter,
  CardHeader,
  CardPanel,
  CardTitle,
} from "@/components/ui/card";
import { I18nProvider, useI18n } from "@/lib/i18n";

export default function Home() {
  return (
    <I18nProvider>
      <Landing />
    </I18nProvider>
  );
}

function Landing() {
  const { t } = useI18n();
  const text = t.landing;
  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="mx-auto flex max-w-xl justify-end px-6 pt-4">
        <LanguageToggle />
      </div>
      <main className="mx-auto flex max-w-xl flex-col gap-8 px-6 py-16 sm:py-24">
        <div className="space-y-4">
          <h1 className="font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
            SupplyChek
          </h1>
          <p className="text-lg text-muted-foreground">
            {text.intro}
          </p>
        </div>

        <figure className="overflow-hidden rounded-xl border bg-card/50 px-2 py-2 sm:px-4">
          <TwoPersonReleaseDiagram className="mx-auto max-w-[560px]" labels={text} />
        </figure>

        <Card>
          <CardHeader>
            <CardTitle>{text.how}</CardTitle>
          </CardHeader>
          <CardPanel className="space-y-3 text-base">
            <p>{text.step1}</p>
            <p>{text.step2}</p>
            <p>{text.step3}</p>
          </CardPanel>
          <CardFooter>
            <Button render={<Link href="/sign-in" />} size="lg">
              {t.signInWithPasskey}
            </Button>
          </CardFooter>
        </Card>

        <p className="text-center text-xs text-muted-foreground">
          {t.notGov}
        </p>
      </main>
    </div>
  );
}
