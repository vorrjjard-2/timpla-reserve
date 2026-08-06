"use client";

import { useEffect, useRef } from "react";
import TermsContent from "@/components/TermsContent";
import { XIcon } from "@/components/icons";
import { focusRing } from "@/lib/ui";

/**
 * Terms shown without leaving the page — on the booking page, navigating to
 * /terms would discard the guest's seat selection and half-filled form.
 *
 * Built on the native <dialog> so focus trapping, Escape, background inertness
 * and focus restore come from the platform rather than being re-implemented.
 *
 * The footer is the caller's, because the two callers ask for different things:
 * booking wants an agreement, the home page welcome wants a dismissal. Every
 * exit route — the button, the X, Escape, the backdrop — arrives at `onClose`.
 */
export default function TermsDialog({
  open,
  onClose,
  footer,
}: {
  open: boolean;
  onClose: () => void;
  footer: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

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
      aria-labelledby="terms-dialog-title"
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
            id="terms-dialog-title"
            className="text-balance font-serif text-subtitle text-stone-900"
          >
            Restaurant Terms &amp; Conditions
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close terms and conditions"
            className={`-mr-1 inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-stone-500 transition-colors hover:bg-stone-100 hover:text-stone-900 ${focusRing}`}
          >
            <XIcon className="size-4" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-6">
          <TermsContent />
        </div>

        <div className="border-t border-stone-200 px-6 py-4">{footer}</div>
      </div>
    </dialog>
  );
}
