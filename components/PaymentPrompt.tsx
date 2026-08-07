"use client";

import { useState } from "react";
import Modal from "@/components/Modal";
import PaymentInstructions from "@/components/PaymentInstructions";
import { DOWN_PAYMENT_PER_PERSON_PHP, formatPeso } from "@/lib/payment";
import { primaryBtnCls, smallBtnCls } from "@/lib/ui";

/**
 * The down payment, put in front of the guest the moment the booking lands: a
 * modal
 * that opens by itself on the confirmation page, over the receipt.
 *
 * A modal that can only be dismissed would be worse than no modal at all — the
 * guest closes it, then has nowhere to look up the account number. So the strip
 * that triggers it stays on the page afterwards, and the same instructions are
 * in the terms.
 *
 * Whether it has been seen lives in localStorage, keyed per booking, which the
 * server cannot read — so the decision is made in a lazy state initializer and
 * the first client render already knows. Nothing flashes: `open` drives only
 * Modal's imperative showModal(), never the markup.
 */

const storageKey = (code: string) => `timpla:payment-seen:${code}`;

function alreadySeen(code: string) {
  try {
    return localStorage.getItem(storageKey(code)) !== null;
  } catch {
    // Private browsing, or storage blocked. Showing it again is the safe side
    // to fail on — an unpaid booking is worse than a repeated popup.
    return false;
  }
}

export default function PaymentPrompt({ code }: { code: string }) {
  const [open, setOpen] = useState(
    () => typeof window !== "undefined" && !alreadySeen(code),
  );

  // Reached by the button, the X, Escape and the backdrop alike.
  function close() {
    try {
      localStorage.setItem(storageKey(code), "1");
    } catch {
      // Nothing to persist to; it simply opens again next visit.
    }
    setOpen(false);
  }

  return (
    <>
      <section className="mb-8 rounded-2xl border border-amber-200 bg-white p-5 shadow-sm">
        <p className="text-badge font-semibold uppercase text-amber-700">
          One more step
        </p>
        <h1 className="mt-1 text-balance font-serif text-subtitle text-stone-900">
          Pay a {formatPeso(DOWN_PAYMENT_PER_PERSON_PHP)} per person down
          payment to confirm your seats
        </h1>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className={`mt-4 ${smallBtnCls}`}
        >
          How to pay
        </button>
      </section>

      <Modal
        open={open}
        onClose={close}
        title="How to pay"
        closeLabel="Close payment instructions"
        footer={
          <div className="space-y-3">
            {/* Said above the button: it is what makes closing this safe. */}
            <p className="text-meta text-stone-500">
              These stay on your confirmation page, under{" "}
              <span className="font-medium text-stone-600">How to pay</span>.
            </p>
            <button
              type="button"
              onClick={close}
              className={`w-full ${primaryBtnCls}`}
            >
              Got it
            </button>
          </div>
        }
      >
        <PaymentInstructions code={code} />
      </Modal>
    </>
  );
}
