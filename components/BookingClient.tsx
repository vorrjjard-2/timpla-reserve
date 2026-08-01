"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import SeatMap from "@/components/SeatMap";
import TermsDialog from "@/components/TermsDialog";
import { createReservation } from "@/app/book/actions";
import { inputCls, ctaBtnCls, focusRing } from "@/lib/ui";
import type { SeatMapTable } from "@/lib/booking";

type Props = {
  slotId: string;
  tables: SeatMapTable[];
};

export default function BookingClient({ slotId, tables }: Props) {
  const router = useRouter();
  const [selected, setSelected] = useState<string[]>([]);
  const [guestName, setGuestName] = useState("");
  const [contact, setContact] = useState("");
  const [allergens, setAllergens] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [termsOpen, setTermsOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function toggleSeat(seatId: string) {
    setError(null);
    setSelected((prev) =>
      prev.includes(seatId)
        ? prev.filter((id) => id !== seatId)
        : [...prev, seatId]
    );
  }

  const selectedLabels = tables
    .flatMap((t) =>
      t.seats
        .filter((s) => selected.includes(s.id))
        .map((s) => `${t.label} ${s.label}`)
    )
    .sort();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const result = await createReservation({
        slotId,
        seatIds: selected,
        guestName,
        contact,
        allergens,
        acceptedTerms: agreed,
      });
      if (result.ok) {
        router.push(`/confirmation/${result.code}`);
      } else {
        setError(result.error);
        if (result.conflict) {
          setSelected([]);
          router.refresh(); // re-render the seat map with fresh availability
        }
      }
    });
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_330px]">
      <SeatMap tables={tables} selected={selected} onToggle={toggleSeat} />

      <form
        onSubmit={submit}
        aria-busy={pending}
        className="h-fit rounded-2xl border border-stone-200 bg-white p-6 shadow-sm lg:sticky lg:top-6"
      >
        <h2 className="font-serif text-subtitle text-stone-900">Your reservation</h2>

        <div className="mt-4 min-h-10">
          {selectedLabels.length === 0 ? (
            <p className="text-body text-stone-500">Pick a seat on the map to begin.</p>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {selectedLabels.map((label) => (
                <span
                  key={label}
                  className="rounded-full border border-emerald-600 bg-emerald-50 px-3 py-1 text-meta font-medium text-emerald-800"
                >
                  {label}
                </span>
              ))}
            </div>
          )}
        </div>

        <label className="mt-5 block text-label font-medium text-stone-700">
          Name
          <input
            type="text"
            required
            value={guestName}
            onChange={(e) => setGuestName(e.target.value)}
            className={`mt-1 w-full ${inputCls}`}
            placeholder="Juan dela Cruz"
          />
        </label>

        <label className="mt-4 block text-label font-medium text-stone-700">
          Contact
          <input
            type="text"
            required
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            className={`mt-1 w-full ${inputCls}`}
            placeholder="Mobile or email"
          />
        </label>

        <label className="mt-4 block text-label font-medium text-stone-700">
          Allergies or dietary needs{" "}
          <span className="font-normal text-stone-500">(optional)</span>
          <textarea
            value={allergens}
            onChange={(e) => setAllergens(e.target.value)}
            rows={2}
            maxLength={500}
            className={`mt-1 w-full resize-y ${inputCls}`}
            placeholder="e.g. shellfish, tree nuts"
          />
        </label>
        <p className="mt-1.5 text-meta text-stone-500">
          We pass this straight to the kitchen.
        </p>

        <div className="mt-5 flex items-start gap-2.5 rounded-lg bg-stone-50 p-3">
          <input
            id="terms-agree"
            type="checkbox"
            checked={agreed}
            onChange={(e) => setAgreed(e.target.checked)}
            className={`mt-0.5 size-4 shrink-0 accent-emerald-700 ${focusRing}`}
          />
          <label
            htmlFor="terms-agree"
            className="text-body-sm text-stone-700"
          >
            I have read and agree to the{" "}
            <button
              type="button"
              onClick={() => setTermsOpen(true)}
              className={`rounded font-medium text-emerald-700 underline underline-offset-2 hover:text-emerald-800 ${focusRing}`}
            >
              Terms &amp; Conditions
            </button>
            , including the 50% non-refundable deposit.
          </label>
        </div>

        {error && (
          <p
            role="alert"
            className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-body-sm text-red-700"
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={pending || selected.length === 0 || !agreed}
          className={`mt-6 ${ctaBtnCls}`}
        >
          {pending
            ? "Reserving…"
            : selected.length === 0
              ? "Select your seats"
              : `Reserve ${selected.length} seat${selected.length > 1 ? "s" : ""}`}
        </button>

        <TermsDialog
          open={termsOpen}
          onClose={() => setTermsOpen(false)}
          onAgree={() => {
            setAgreed(true);
            setTermsOpen(false);
          }}
        />
      </form>
    </div>
  );
}
