import Link from "next/link";
import { focusRing } from "@/lib/ui";

/** Shared footer for the three guest-facing pages. */
export default function GuestFooter({ className = "" }: { className?: string }) {
  return (
    <footer
      className={`flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center text-meta text-stone-500 ${className}`}
    >
      <Link
        href="/terms"
        className={`rounded text-emerald-700 hover:underline ${focusRing}`}
      >
        Terms &amp; conditions
      </Link>
      <span aria-hidden="true">·</span>
      <span>All times Philippine Time (Asia/Manila)</span>
    </footer>
  );
}
