"use client";

import { useRef, useState } from "react";
import { CheckIcon, CopyIcon } from "@/components/icons";
import { smallBtnCls } from "@/lib/ui";

/**
 * One payment detail, with a tap to copy it. A mistyped account number is a
 * transfer we can never match to a booking, so the value is always plain
 * selectable text first and the button is an affordance on top of it — a
 * browser that refuses clipboard access loses nothing but the shortcut.
 */
export default function CopyField({
  label,
  value,
  note,
}: {
  label: string;
  value: string;
  note?: string;
}) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      return; // No clipboard here — the number is still there to select.
    }
    setCopied(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 rounded-lg bg-stone-50 px-3 py-2.5">
      <div className="min-w-0">
        <p className="text-badge uppercase text-stone-500">{label}</p>
        <p className="text-body font-medium tabular-nums text-stone-900">
          {value}
        </p>
        {note && <p className="mt-0.5 text-meta text-stone-500">{note}</p>}
      </div>
      <button
        type="button"
        onClick={copy}
        className={`inline-flex shrink-0 items-center gap-1.5 transition print:hidden ${smallBtnCls}`}
      >
        {copied ? (
          <CheckIcon className="size-3.5" />
        ) : (
          <CopyIcon className="size-3.5" />
        )}
        {copied ? "Copied" : "Copy"}
      </button>
    </div>
  );
}
