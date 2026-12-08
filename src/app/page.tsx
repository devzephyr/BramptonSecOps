import Link from "next/link";
import { TwoPersonReleaseDiagram } from "@/components/plotter/illustrations";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardFooter,
  CardHeader,
  CardPanel,
  CardTitle,
} from "@/components/ui/card";

export default function Home() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <main className="mx-auto flex max-w-xl flex-col gap-8 px-6 py-16 sm:py-24">
        <p className="font-heading text-lg font-semibold">SupplyChek</p>

        <div className="space-y-4">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Check the request before the dock moves.
          </h1>
          <p className="text-lg text-muted-foreground">
            Log supply-chain change requests, confirm them on the phone number
            already on file, and require two passkey approvals before anyone
            acts.
          </p>
        </div>

        <figure className="overflow-hidden rounded-xl border bg-card/50 px-2 py-2 sm:px-4">
          <TwoPersonReleaseDiagram className="mx-auto max-w-[560px]" />
        </figure>

        <Card>
          <CardHeader>
            <CardTitle>How it works</CardTitle>
          </CardHeader>
          <CardPanel className="space-y-3 text-base">
            <p>1. Log the change request.</p>
            <p>2. Call the number already on file.</p>
            <p>3. Two different people approve with a passkey.</p>
          </CardPanel>
          <CardFooter>
            <Button render={<Link href="/sign-in" />} size="lg">
              Sign in with a passkey
            </Button>
          </CardFooter>
        </Card>

        <p className="text-center text-xs text-muted-foreground">
          SupplyChek is a private verification service, not a government
          certification.
        </p>
      </main>
    </div>
  );
}
