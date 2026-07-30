"use client";

import { focusRing } from "@/lib/ui";
import type { SeatMapTable } from "@/lib/booking";

type Props = {
  tables: SeatMapTable[];
  selected?: string[];
  onToggle?: (seatId: string) => void;
  showOccupants?: boolean;
};

// Seat state is carried by fill, text colour, and (for taken seats) a
// strike-through, so it survives greyscale. The neutral border stays neutral on
// purpose: emerald means "selected", and spending it on every free seat would
// cost the accent its meaning.
function seatCls(taken: boolean, isSelected: boolean, clickable: boolean) {
  if (taken) {
    return "cursor-not-allowed border-stone-200 bg-stone-100 text-stone-500 line-through";
  }
  if (isSelected) {
    return "border-emerald-700 bg-emerald-700 text-white";
  }
  if (clickable) {
    return "cursor-pointer border-stone-500 bg-white text-stone-700 hover:border-emerald-600 hover:bg-emerald-50 hover:text-emerald-800";
  }
  return "border-stone-500 bg-white text-stone-700";
}

export default function SeatMap({
  tables,
  selected = [],
  onToggle,
  showOccupants = false,
}: Props) {
  return (
    <div className="space-y-6">
      {tables.map((table) => (
        <div
          key={table.id}
          className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm"
        >
          <h3 className="mb-4 text-center text-label font-medium text-stone-500">
            {table.label}
          </h3>
          <div className="flex flex-wrap justify-center gap-3 sm:gap-4">
            {table.seats.map((seat) => {
              const isSelected = selected.includes(seat.id);
              return (
                <div key={seat.id} className="flex flex-col items-center gap-1">
                  <button
                    type="button"
                    disabled={seat.taken || !onToggle}
                    onClick={() => onToggle?.(seat.id)}
                    className={`flex h-14 w-14 items-center justify-center rounded-xl border text-body font-medium tabular-nums transition-colors ${focusRing} ${seatCls(
                      seat.taken,
                      isSelected,
                      Boolean(onToggle)
                    )}`}
                    aria-pressed={isSelected}
                    aria-label={`Seat ${seat.label}${seat.taken ? " (taken)" : ""}`}
                  >
                    {seat.label}
                  </button>
                  {showOccupants && seat.occupant && (
                    <span className="max-w-16 truncate text-meta text-stone-500">
                      {seat.occupant}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ))}

      <div className="flex items-center justify-center gap-6 text-meta text-stone-500">
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-3.5 w-3.5 rounded border border-stone-500 bg-white" />
          Available
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-3.5 w-3.5 rounded border border-emerald-700 bg-emerald-700" />
          Selected
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-3.5 w-3.5 rounded border border-stone-200 bg-stone-100" />
          Taken
        </span>
      </div>
    </div>
  );
}
