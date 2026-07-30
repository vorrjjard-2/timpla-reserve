"use client";

import type { SeatMapTable } from "@/lib/booking";

type Props = {
  tables: SeatMapTable[];
  selected?: string[];
  onToggle?: (seatId: string) => void;
  showOccupants?: boolean;
  dark?: boolean;
};

export default function SeatMap({
  tables,
  selected = [],
  onToggle,
  showOccupants = false,
  dark = false,
}: Props) {
  let seatIndex = 0;

  return (
    <div className="space-y-6">
      {tables.map((table, tableIdx) => (
        <div
          key={table.id}
          className={
            dark
              ? "animate-fade-up rounded-2xl border border-white/10 bg-white/[0.03] p-6"
              : "rounded-2xl border border-stone-200 bg-white p-5 shadow-sm"
          }
          style={dark ? { animationDelay: `${tableIdx * 150}ms` } : undefined}
        >
          <h3
            className={
              dark
                ? "mb-5 text-center text-[11px] font-semibold uppercase tracking-[0.35em] text-gold/90"
                : "mb-4 text-sm font-semibold uppercase tracking-wide text-stone-500"
            }
          >
            {table.label}
          </h3>
          {dark && (
            <div className="mx-auto mb-6 h-px w-24 bg-gradient-to-r from-transparent via-gold/40 to-transparent" />
          )}
          <div className="flex flex-wrap justify-center gap-3 sm:gap-4">
            {table.seats.map((seat) => {
              const delay = dark ? `${300 + seatIndex++ * 35}ms` : undefined;
              const isSelected = selected.includes(seat.id);
              const shape = dark
                ? "relative flex h-13 w-13 sm:h-14 sm:w-14 items-center justify-center rounded-full border text-sm font-medium transition-all duration-300"
                : "relative flex h-14 w-14 flex-col items-center justify-center rounded-xl border text-sm font-semibold transition";
              const cls = seat.taken
                ? dark
                  ? "cursor-not-allowed border-white/10 bg-white/[0.04] text-stone-600 line-through"
                  : "cursor-not-allowed border-stone-200 bg-stone-100 text-stone-400 line-through"
                : isSelected
                  ? dark
                    ? "seat-selected scale-110 border-gold bg-gold text-ink shadow-[0_0_20px_rgba(201,169,106,0.45)]"
                    : "border-emerald-600 bg-emerald-600 text-white shadow"
                  : onToggle
                    ? dark
                      ? "cursor-pointer border-stone-600 text-stone-300 hover:scale-110 hover:border-gold hover:text-gold-bright hover:shadow-[0_0_16px_rgba(201,169,106,0.25)]"
                      : "cursor-pointer border-stone-300 bg-white text-stone-700 hover:border-emerald-500 hover:bg-emerald-50"
                    : dark
                      ? "border-stone-600 text-stone-300"
                      : "border-stone-300 bg-white text-stone-700";
              return (
                <div key={seat.id} className="flex flex-col items-center gap-1">
                  <button
                    type="button"
                    disabled={seat.taken || !onToggle}
                    onClick={() => onToggle?.(seat.id)}
                    className={`${dark ? "animate-scale-in" : ""} ${shape} ${cls}`}
                    style={delay ? { animationDelay: delay } : undefined}
                    aria-pressed={isSelected}
                    aria-label={`Seat ${seat.label}${seat.taken ? " (taken)" : ""}`}
                  >
                    {seat.label}
                  </button>
                  {showOccupants && seat.occupant && (
                    <span
                      className={`max-w-16 truncate text-[10px] ${
                        dark ? "text-stone-500" : "text-stone-500"
                      }`}
                    >
                      {seat.occupant}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ))}

      <div
        className={`flex items-center justify-center gap-6 text-xs ${
          dark ? "animate-fade-in text-stone-500" : "text-stone-500"
        }`}
        style={dark ? { animationDelay: "700ms" } : undefined}
      >
        <span className="flex items-center gap-1.5">
          <span
            className={
              dark
                ? "inline-block h-3.5 w-3.5 rounded-full border border-stone-600"
                : "inline-block h-3.5 w-3.5 rounded border border-stone-300 bg-white"
            }
          />
          Available
        </span>
        <span className="flex items-center gap-1.5">
          <span
            className={
              dark
                ? "inline-block h-3.5 w-3.5 rounded-full border border-gold bg-gold"
                : "inline-block h-3.5 w-3.5 rounded border border-emerald-600 bg-emerald-600"
            }
          />
          Selected
        </span>
        <span className="flex items-center gap-1.5">
          <span
            className={
              dark
                ? "inline-block h-3.5 w-3.5 rounded-full border border-white/10 bg-white/[0.06]"
                : "inline-block h-3.5 w-3.5 rounded border border-stone-200 bg-stone-100"
            }
          />
          Taken
        </span>
      </div>
    </div>
  );
}
