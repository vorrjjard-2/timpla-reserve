"use client";

import { useEffect, useId, useRef } from "react";
import { XIcon } from "@/components/icons";
import { focusRing } from "@/lib/ui";

/**
 * The one modal in the app: a titled panel with a scrolling body and a footer
 * the caller owns.
 *
 * Built on the native <dialog> so focus trapping, Escape, background inertness
 * and focus restore come from the platform rather than being re-implemented.
 * `open` drives only the imperative showModal(), never the markup, which is what
 * lets a caller decide from localStorage whether to open on first render without
 * the server and client HTML disagreeing.
 *
 * Every exit route — the footer, the X, Escape, the backdrop — arrives at
 * `onClose`, so a caller can put cleanup in one place.
 */
export default function Modal({
  open,
  onClose,
  title,
  closeLabel = "Close",
  footer,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  /** Accessible name for the X, when "Close" alone is too vague. */
  closeLabel?: string;
  footer: React.ReactNode;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  // Keep the page behind from scrolling while the dialog owns the screen.
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      // A click landing on the element itself is a click on the backdrop:
      // the inner panel stops propagation.
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
      className="m-auto w-[min(42rem,calc(100vw-2rem))] rounded-2xl p-0 backdrop:bg-stone-900/50 open:animate-fade-up"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[min(85vh,52rem)] flex-col bg-white"
      >
        <div className="flex items-start justify-between gap-4 border-b border-stone-200 px-6 py-4">
          <h2
            id={titleId}
            className="text-balance font-serif text-subtitle text-stone-900"
          >
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={closeLabel}
            className={`-mr-1 inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-stone-500 transition-colors hover:bg-stone-100 hover:text-stone-900 ${focusRing}`}
          >
            <XIcon className="size-4" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-6">
          {children}
        </div>

        <div className="border-t border-stone-200 px-6 py-4">{footer}</div>
      </div>
    </dialog>
  );
}
