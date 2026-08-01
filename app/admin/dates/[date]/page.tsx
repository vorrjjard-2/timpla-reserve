import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import ActionForm from "@/components/ActionForm";
import TablePicker from "@/components/TablePicker";
import { ChevronLeftIcon, ChevronRightIcon, PrinterIcon } from "@/components/icons";
import {
  formatDateLong,
  formatTime,
  manilaToday,
  isValidDateString,
} from "@/lib/time";
import {
  inputCls,
  primaryBtnCls,
  smallBtnCls,
  dangerBtnCls,
  focusRing,
  occupancy,
  badgeCls,
} from "@/lib/ui";
import {
  updateNotes,
  createSlot,
  updateSlotTables,
  deleteSlot,
} from "@/app/admin/dates/actions";

export const dynamic = "force-dynamic";

export default async function DateDetailPage({
  params,
}: {
  params: Promise<{ date: string }>;
}) {
  const { date } = await params;
  if (!isValidDateString(date)) notFound();

  const [openDate, tables] = await Promise.all([
    prisma.openDate.findUnique({
      where: { date },
      include: {
        slots: {
          orderBy: { time: "asc" },
          include: {
            tables: true,
            _count: { select: { seatsTaken: true } },
            reservations: {
              where: { status: "confirmed" },
              select: { id: true },
            },
          },
        },
      },
    }),
    prisma.table.findMany({
      orderBy: [{ sortOrder: "asc" }, { label: "asc" }],
      include: { _count: { select: { seats: true } } },
    }),
  ]);

  if (!openDate) notFound();

  const isPast = openDate.date < manilaToday();
  const capacity = openDate.slots.reduce(
    (n, s) =>
      n +
      s.tables.reduce(
        (m, st) => m + (tables.find((t) => t.id === st.tableId)?._count.seats ?? 0),
        0
      ),
    0
  );
  const taken = openDate.slots.reduce((n, s) => n + s._count.seatsTaken, 0);

  return (
    <main>
      <Link
        href="/admin/dates"
        className={`inline-flex items-center gap-1 rounded text-body-sm text-emerald-700 hover:underline ${focusRing}`}
      >
        <ChevronLeftIcon className="size-3.5" />
        All dates
      </Link>

      {/* ---------- Header ---------- */}
      <div className="mt-4 flex flex-wrap items-start justify-between gap-x-4 gap-y-3">
        <div>
          <h1 className="text-balance text-title font-bold text-stone-900">
            {formatDateLong(openDate.date)}
          </h1>
          <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-body-sm tabular-nums text-stone-500">
            <span>
              {openDate.slots.length === 0
                ? "No seatings yet"
                : `${openDate.slots.length} ${
                    openDate.slots.length === 1 ? "seating" : "seatings"
                  } · ${taken} of ${capacity} seats taken`}
            </span>
            {isPast && <span className={badgeCls.cancelled}>Past date</span>}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/admin/reservations?date=${openDate.date}`}
            className={`inline-flex items-center gap-1 ${smallBtnCls}`}
          >
            Reservations
            <ChevronRightIcon className="size-3.5" />
          </Link>
          <Link
            href={`/admin/reservations/print?date=${openDate.date}`}
            className={`inline-flex items-center gap-2 ${smallBtnCls}`}
          >
            <PrinterIcon className="size-4" />
            Door sheet
          </Link>
        </div>
      </div>

      {/* ---------- Notes ---------- */}
      <section className="mt-6 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
        <ActionForm action={updateNotes}>
          <input type="hidden" name="openDateId" value={openDate.id} />
          <label
            htmlFor="notes"
            className="block text-label font-medium text-stone-700"
          >
            Notes shown to guests
          </label>
          <div className="mt-1.5 flex flex-wrap items-center gap-2">
            <input
              id="notes"
              name="notes"
              defaultValue={openDate.notes ?? ""}
              placeholder="e.g. Wine pairing night"
              className={`min-w-0 flex-1 sm:max-w-sm ${inputCls}`}
            />
            <button type="submit" className={smallBtnCls}>
              Save notes
            </button>
          </div>
        </ActionForm>
      </section>

      {/* ---------- Seatings ---------- */}
      <h2 className="mt-8 text-subtitle font-semibold text-stone-900">
        Seatings
      </h2>

      {openDate.slots.length === 0 ? (
        <p className="mt-3 rounded-2xl border border-dashed border-stone-300 p-8 text-center text-body-sm text-stone-500">
          No seatings yet. Add the first one below and guests will be able to
          book.
        </p>
      ) : (
        <ul className="mt-3 divide-y divide-stone-200 rounded-2xl border border-stone-200 bg-white shadow-sm">
          {openDate.slots.map((slot) => {
            const assigned = tables.filter((t) =>
              slot.tables.some((st) => st.tableId === t.id)
            );
            const slotCapacity = assigned.reduce(
              (n, t) => n + t._count.seats,
              0
            );
            const seats = occupancy(slot._count.seatsTaken, slotCapacity);

            return (
              <li key={slot.id} className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                      <p className="text-subtitle font-semibold tabular-nums text-stone-900">
                        {formatTime(slot.time)}
                      </p>
                      <span className={seats.cls}>{seats.label}</span>
                    </div>
                    <p className="mt-1.5 text-meta tabular-nums text-stone-500">
                      {assigned.length === 0 ? (
                        <span className="font-medium text-amber-700">
                          No tables assigned — guests cannot book this seating
                        </span>
                      ) : (
                        <>
                          {assigned.map((t) => t.label).join(", ")} ·{" "}
                          {slotCapacity} seats · {slot.reservations.length}{" "}
                          {slot.reservations.length === 1
                            ? "reservation"
                            : "reservations"}
                        </>
                      )}
                    </p>
                  </div>
                  <ActionForm
                    action={deleteSlot}
                    confirmMessage={`Delete the ${formatTime(
                      slot.time
                    )} seating?`}
                  >
                    <input type="hidden" name="slotId" value={slot.id} />
                    <button type="submit" className={dangerBtnCls}>
                      Delete seating
                    </button>
                  </ActionForm>
                </div>

                {/* The table grid is opt-in, so the list stays scannable */}
                <details className="group mt-3">
                  {/* The summary keeps its default display: forcing flex on a
                      <summary> stops Safari toggling it. Layout lives on the
                      inner span, and the block-level summary gives a full-width
                      44px tap strip instead of a 19px sliver. */}
                  <summary
                    className={`cursor-pointer select-none list-none rounded py-3 text-meta font-medium text-emerald-700 hover:underline ${focusRing} [&::-webkit-details-marker]:hidden`}
                  >
                    <span className="inline-flex items-center gap-1.5 align-middle">
                      <ChevronRightIcon className="size-3.5 transition-transform group-open:rotate-90" />
                      Change tables
                    </span>
                  </summary>
                  <ActionForm
                    action={updateSlotTables}
                    className="mt-3 rounded-xl bg-stone-50 p-4"
                  >
                    <input type="hidden" name="slotId" value={slot.id} />
                    <TablePicker
                      tables={tables}
                      isChecked={(id) =>
                        slot.tables.some((st) => st.tableId === id)
                      }
                    />
                    <button type="submit" className={`mt-4 ${smallBtnCls}`}>
                      Update tables
                    </button>
                  </ActionForm>
                </details>
              </li>
            );
          })}
        </ul>
      )}

      {/* ---------- Add a seating ---------- */}
      <section className="mt-6 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
        <h3 className="text-subtitle font-semibold text-stone-900">
          Add a seating
        </h3>
        <ActionForm action={createSlot} className="mt-4">
          <input type="hidden" name="openDateId" value={openDate.id} />
          <div className="flex flex-wrap items-end gap-x-6 gap-y-4">
            <label className="text-label font-medium text-stone-700">
              Time
              <input
                type="time"
                name="time"
                required
                className={`mt-1.5 block ${inputCls}`}
              />
            </label>
            <div className="pb-0.5">
              <TablePicker tables={tables} isChecked={() => true} />
            </div>
            <button type="submit" className={primaryBtnCls}>
              Add seating
            </button>
          </div>
        </ActionForm>
      </section>
    </main>
  );
}
