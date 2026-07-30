// Shared UI classes — one place for the form/button styles and status colors
// used by both the guest booking flow and the admin pages.
//
// One palette across the whole app:
//   emerald — actions, links, selection, and confirmed/positive status
//   amber   — a seating at capacity: worth noticing, not a problem
//   stone   — canvas, structure, and inert/cancelled records
//   red     — destructive actions only
// Emerald stays rare enough to keep meaning: it never decorates a surface.

/**
 * One keyboard focus indicator for the whole app. emerald-700 on the page
 * background is 5.48:1 — comfortably past the 3:1 a focus indicator needs — and
 * the offset lifts the ring clear of filled controls like the CTA and a
 * selected seat.
 */
export const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700";

/** Same ring, hugging the control — for fields that already own their box. */
export const focusRingTight =
  "focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-emerald-700";

// Inputs stay at text-body (16px) everywhere: below that, iOS Safari zooms the
// viewport the moment a field takes focus.
export const inputCls =
  `rounded-lg border border-stone-300 px-3 py-2 text-body focus:border-emerald-600 ${focusRingTight}`;

export const primaryBtnCls =
  `rounded-lg bg-emerald-700 px-4 py-2 text-label font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-40 ${focusRing}`;

/** Full-width primary action, for the guest booking form. */
export const ctaBtnCls =
  `w-full rounded-lg bg-emerald-700 px-4 py-3 text-body font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-40 ${focusRing}`;

export const smallBtnCls =
  `rounded-lg border border-stone-300 px-3 py-2 text-meta font-medium text-stone-600 hover:bg-stone-100 ${focusRing}`;

export const dangerBtnCls =
  `rounded-lg border border-red-200 px-3 py-2 text-meta font-medium text-red-600 hover:bg-red-50 ${focusRing}`;

const badgeBase =
  "inline-flex items-center rounded-full px-2 py-0.5 text-badge font-semibold uppercase";

/** Reservation status. Each badge carries its own word, so color is never the only cue. */
export const badgeCls = {
  confirmed: `${badgeBase} bg-emerald-50 text-emerald-700`,
  cancelled: `${badgeBase} bg-stone-100 text-stone-600`,
  full: `${badgeBase} bg-amber-50 text-amber-700`,
  open: `${badgeBase} bg-stone-100 text-stone-600`,
} as const;

/**
 * How full a seating is. Returns a badge label plus the matching class, so the
 * occupancy read is identical everywhere it appears.
 */
export function occupancy(taken: number, capacity: number) {
  if (capacity === 0) return { label: "No tables", cls: badgeCls.open };
  if (taken >= capacity) return { label: "Full", cls: badgeCls.full };
  return {
    label: `${capacity - taken} of ${capacity} free`,
    cls: taken > 0 ? badgeCls.confirmed : badgeCls.open,
  };
}
