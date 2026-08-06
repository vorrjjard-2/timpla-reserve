"use client";

import { useState } from "react";
import TermsDialog from "@/components/TermsDialog";
import { primaryBtnCls, focusRing } from "@/lib/ui";

/**
 * First-visit terms popup for the home page. The seating times, the dress code
 * and the communal table are all easier to hear before a guest picks an
 * evening than after.
 *
 * Whether a guest has dismissed this lives in localStorage, which the server
 * cannot read, so the decision is made in a lazy state initializer — the first
 * client render already knows. Nothing flashes: `open` drives only the
 * imperative showModal(), never the markup, so the server and client HTML are
 * identical and a returning guest simply sees the page.
 */

/** Namespaced, since this shares an origin with nothing else we control. */
const STORAGE_KEY = "timpla:welcome-terms-dismissed";

function alreadyDismissed() {
  try {
    return localStorage.getItem(STORAGE_KEY) !== null;
  } catch {
    // Private browsing, or storage blocked. Showing the terms is the safe side
    // to fail on — the guest sees them again, rather than never.
    return false;
  }
}

export default function WelcomeTerms() {
  const [open, setOpen] = useState(
    () => typeof window !== "undefined" && !alreadyDismissed(),
  );
  const [dismissForGood, setDismissForGood] = useState(false);

  // Reached by the button, the X, Escape and the backdrop alike, so the
  // checkbox is honoured however the guest chooses to leave.
  function close() {
    if (dismissForGood) {
      try {
        localStorage.setItem(STORAGE_KEY, "1");
      } catch {
        // Nothing to persist to; the popup simply returns next visit.
      }
    }
    setOpen(false);
  }

  return (
    <TermsDialog
      open={open}
      onClose={close}
      footer={
        <div className="space-y-3">
          <label className="flex items-start gap-2.5 text-body-sm text-stone-700">
            <input
              type="checkbox"
              checked={dismissForGood}
              onChange={(e) => setDismissForGood(e.target.checked)}
              className={`mt-0.5 size-5 shrink-0 accent-emerald-700 ${focusRing}`}
            />
            Don&apos;t show this again on this device
          </label>

          {/* Said next to the checkbox rather than below the button: it is the
              reassurance that makes ticking the box safe. */}
          <p className="text-meta text-stone-500">
            You can read these again any time — the{" "}
            <span className="font-medium text-stone-600">
              Terms &amp; conditions
            </span>{" "}
            link sits at the bottom of every page.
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
    />
  );
}
