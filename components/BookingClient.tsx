"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import SeatMap from "@/components/SeatMap";
import { createReservation } from "@/app/book/actions";
import type { SeatMapTable } from "@/lib/booking";

type Props = {
  slotId: string;
  tables: SeatMapTable[];
};

const inputCls =
  "mt-1.5 w-full rounded-lg border border-stone-700 bg-white/[0.04] px-3 py-2.5 text-sm text-stone-100 placeholder:text-stone-600 transition-colors duration-300 focus:border-gold focus:outline-none";

export default function BookingClient({ slotId, tables }: Props) {
  const router = useRouter();
  const [selected, setSelected] = useState<string[]>([]);
  const [guestName, setGuestName] = useState("");
  const [contact, setContact] = useState("");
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
      <SeatMap dark tables={tables} selected={selected} onToggle={toggleSeat} />

      <form
        onSubmit={submit}
        className="animate-fade-up h-fit rounded-2xl border border-white/10 bg-white/[0.03] p-7 lg:sticky lg:top-6"
        style={{ animationDelay: "250ms" }}
      >
        <h3 className="font-serif text-xl text-stone-100">Your Reservation</h3>
        <div className="mt-3 h-px w-16 bg-gradient-to-r from-gold/60 to-transparent" />

        <div className="mt-4 min-h-10 text-sm">
          {selectedLabels.length === 0 ? (
            <p className="italic text-stone-500">
              Touch a seat on the map to begin.
            </p>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {selectedLabels.map((label) => (
                <span
                  key={label}
                  className="animate-scale-in rounded-full border border-gold/40 bg-gold/10 px-3 py-1 text-xs tracking-wide text-gold-bright"
                >
                  {label}
                </span>
              ))}
            </div>
          )}
        </div>

        <label className="mt-5 block text-xs font-semibold uppercase tracking-[0.2em] text-stone-400">
          Name
          <input
            type="text"
            required
            value={guestName}
            onChange={(e) => setGuestName(e.target.value)}
            className={inputCls}
            placeholder="Juan dela Cruz"
          />
        </label>

        <label className="mt-4 block text-xs font-semibold uppercase tracking-[0.2em] text-stone-400">
          Contact
          <input
            type="text"
            required
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            className={inputCls}
            placeholder="Mobile or email"
          />
        </label>

        {error && (
          <p className="animate-fade-in mt-4 rounded-lg border border-red-900/60 bg-red-950/40 px-3 py-2.5 text-sm text-red-300">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={pending || selected.length === 0}
          className="mt-6 w-full rounded-full bg-gold px-4 py-3 text-sm font-semibold tracking-wide text-ink transition-all duration-300 hover:bg-gold-bright hover:shadow-[0_0_28px_rgba(201,169,106,0.4)] disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:shadow-none"
        >
          {pending
            ? "Reserving…"
            : selected.length === 0
              ? "Select your seats"
              : `Reserve ${selected.length} seat${selected.length > 1 ? "s" : ""}`}
        </button>

        <p className="mt-4 text-center text-[11px] leading-relaxed text-stone-600">
          Your seats are held the moment your reservation is confirmed.
        </p>
      </form>
    </div>
  );
}
