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

/** Nominal seat diameter and the minimum arc gap between neighbours, in px. */
const SEAT = 56;
const GAP = 16;

/**
 * Lay the seats out around a round table.
 *
 * The ring is sized from the seat count rather than fixed, so a four-top and a
 * twenty-top both come out evenly spaced. Everything downstream is expressed as
 * a percentage of the square box, which means the whole arrangement scales with
 * its container instead of overlapping on a narrow screen.
 */
function geometry(seatCount: number, showOccupants: boolean) {
  const n = Math.max(seatCount, 1);
  // Enough circumference that no two seats touch. The floor keeps small tables
  // (a four-top) from pulling the ring in so tight that the table surface
  // collides with the seats.
  const ringRadius = Math.max((n * (SEAT + GAP)) / (2 * Math.PI), SEAT * 1.4);
  // Room for the seat itself, plus a little for occupant names when shown.
  const box = 2 * ringRadius + SEAT + (showOccupants ? 36 : 8);
  const pct = (v: number) => (v / box) * 100;
  return {
    box,
    seatPct: pct(SEAT),
    ringPct: pct(ringRadius),
    // The table stops short of the seats so the two never visually merge.
    tablePct: pct(2 * Math.max(ringRadius - SEAT / 2 - 12, 24)),
  };
}

function RoundTable({
  table,
  selected,
  onToggle,
  showOccupants,
}: {
  table: SeatMapTable;
  selected: string[];
  onToggle?: (seatId: string) => void;
  showOccupants: boolean;
}) {
  const { box, seatPct, ringPct, tablePct } = geometry(
    table.seats.length,
    showOccupants
  );

  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
      <div
        className="relative mx-auto aspect-square w-full"
        style={{ maxWidth: `${box}px` }}
      >
        {/* The table surface */}
        <div
          className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-stone-200 bg-stone-50"
          style={{ width: `${tablePct}%`, height: `${tablePct}%` }}
        >
          <span className="px-2 text-center text-label font-medium text-stone-500">
            {table.label}
          </span>
        </div>

        {table.seats.length === 0 && (
          <p className="absolute inset-x-0 bottom-0 text-center text-body-sm text-stone-500">
            No seats yet.
          </p>
        )}

        {/* Seats, evenly spaced clockwise from the top. DOM order stays seat
            order, so keyboard traversal runs A1 → A10 regardless of position. */}
        {table.seats.map((seat, i) => {
          const angle = (i / table.seats.length) * 2 * Math.PI - Math.PI / 2;
          const left = 50 + Math.cos(angle) * ringPct;
          const top = 50 + Math.sin(angle) * ringPct;
          const isSelected = selected.includes(seat.id);

          return (
            <div
              key={seat.id}
              className="absolute -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${left}%`, top: `${top}%`, width: `${seatPct}%` }}
            >
              <button
                type="button"
                disabled={seat.taken || !onToggle}
                onClick={() => onToggle?.(seat.id)}
                className={`flex aspect-square w-full items-center justify-center rounded-full border text-body-sm font-medium tabular-nums transition-colors ${focusRing} ${seatCls(
                  seat.taken,
                  isSelected,
                  Boolean(onToggle)
                )}`}
                aria-pressed={isSelected}
                aria-label={`Seat ${seat.label}${
                  seat.taken
                    ? seat.occupant
                      ? ` (taken by ${seat.occupant})`
                      : " (taken)"
                    : ""
                }`}
              >
                {seat.label}
              </button>
              {showOccupants && seat.occupant && (
                <span
                  aria-hidden="true"
                  // Never intercept a tap meant for a neighbouring seat.
                  className="pointer-events-none absolute left-1/2 top-full mt-0.5 w-16 -translate-x-1/2 truncate text-center text-badge text-stone-500"
                >
                  {seat.occupant}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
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
        <RoundTable
          key={table.id}
          table={table}
          selected={selected}
          onToggle={onToggle}
          showOccupants={showOccupants}
        />
      ))}

      <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-meta text-stone-500">
        <span className="flex items-center gap-1.5">
          <span className="inline-block size-3.5 rounded-full border border-stone-500 bg-white" />
          Available
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block size-3.5 rounded-full border border-emerald-700 bg-emerald-700" />
          Selected
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block size-3.5 rounded-full border border-stone-200 bg-stone-100" />
          Taken
        </span>
      </div>
    </div>
  );
}
