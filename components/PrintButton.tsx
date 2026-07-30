"use client";

import { PrinterIcon } from "@/components/icons";
import { primaryBtnCls } from "@/lib/ui";

/**
 * Opens the browser's print dialog, which is also where "Save as PDF" lives on
 * every desktop platform — so one button covers both the paper copy for the
 * door and a PDF to keep.
 */
export default function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className={`inline-flex items-center gap-2 ${primaryBtnCls}`}
    >
      <PrinterIcon className="size-4" />
      Print / Save as PDF
    </button>
  );
}
