import Link from "next/link";
import type { Metadata } from "next";
import GuestFooter from "@/components/GuestFooter";
import TermsContent from "@/components/TermsContent";
import { ChevronLeftIcon } from "@/components/icons";
import { focusRing } from "@/lib/ui";

export const metadata: Metadata = {
  title: "Terms & Conditions — timpla",
  description:
    "Location, dinner service, menu, how to pay and confirm your reservation, contact details, dress code, parking and seating terms for dining at timpla.",
};

export default function TermsPage() {
  return (
    <main className="animate-fade-up mx-auto max-w-xl px-4 pb-20 pt-10">
      <Link
        href="/"
        className={`inline-flex items-center gap-1 rounded text-body-sm text-emerald-700 hover:underline ${focusRing}`}
      >
        <ChevronLeftIcon className="size-3.5" />
        All evenings
      </Link>

      <h1 className="mt-8 text-balance font-serif text-headline text-stone-900">
        Restaurant Terms &amp; Conditions
      </h1>

      <div className="mt-10">
        <TermsContent />
      </div>

      <GuestFooter className="mt-16" />
    </main>
  );
}
