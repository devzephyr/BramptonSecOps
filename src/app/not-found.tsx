import Link from "next/link";
import { RouteInterruptedDiagram } from "@/components/plotter/illustrations";

export default function NotFound() {
  return (
    <main className="mx-auto flex max-w-xl flex-col items-center gap-4 px-6 py-16 text-center">
      <RouteInterruptedDiagram className="max-w-[480px]" />
      <h1 className="font-heading text-2xl font-semibold">Page not found</h1>
      <p className="text-sm text-muted-foreground">
        The page you requested does not exist.
      </p>
      <Link href="/sign-in" className="text-sm underline underline-offset-4">
        Go to sign-in
      </Link>
    </main>
  );
}
