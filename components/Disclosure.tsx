"use client";

import { useId, useState } from "react";
import { ChevronRightIcon } from "@/components/icons";
import { focusRing } from "@/lib/ui";

/**
 * An explicit show/hide toggle.
 *
 * This deliberately does not use <details>/<summary>. That element is fussy in
 * iOS Safari once its display is overridden or a form is nested inside it, and
 * a plain button with aria-expanded behaves identically everywhere. Content
 * stays mounted and is hidden with the `hidden` attribute, so any half-filled
 * form inside survives being collapsed.
 */
export default function Disclosure({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const panelId = `disclosure-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;

  return (
    <div className="mt-1">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((o) => !o)}
        className={`flex min-h-11 w-full items-center gap-1.5 rounded py-2 text-left text-meta font-medium text-emerald-700 hover:underline ${focusRing}`}
      >
        <ChevronRightIcon
          className={`size-3.5 shrink-0 transition-transform ${
            open ? "rotate-90" : ""
          }`}
        />
        {label}
      </button>
      <div id={panelId} hidden={!open}>
        {children}
      </div>
    </div>
  );
}
