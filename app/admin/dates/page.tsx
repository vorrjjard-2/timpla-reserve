import Link from "next/link";
import { prisma } from "@/lib/prisma";
import ActionForm from "@/components/ActionForm";
import { formatDateLong, formatTime, manilaToday } from "@/lib/time";
import {
  createOpenDate,
  updateNotes,
  deleteOpenDate,
  createSlot,
  updateSlotTables,
  deleteSlot,
} from "@/app/admin/dates/actions";

export const dynamic = "force-dynamic";

const inputCls =
  "rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none";
const smallBtnCls =
  "rounded-lg border border-stone-300 px-3 py-2 text-xs font-medium text-stone-600 hover:bg-stone-100";
const dangerBtnCls =
  "rounded-lg border border-red-200 px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50";

export default async function DatesPage() {
  const [dates, tables] = await Promise.all([
    prisma.openDate.findMany({
      orderBy: { date: "asc" },
      where: { date: { gte: manilaToday() } },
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

  return (
    <main>
      <h1 className="text-2xl font-bold text-stone-900">Dates &amp; Slots</h1>
      <p className="mt-1 text-sm text-stone-500">
        Open dates for booking, add time slots, and choose which tables are
        available per slot. Times are Philippine Time.
      </p>

      <section className="mt-6 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
        <h2 className="text-base font-semibold text-stone-900">Open a date</h2>
        <ActionForm
          action={createOpenDate}
          className="mt-3 flex flex-wrap items-end gap-3"
        >
          <label className="text-sm font-medium text-stone-700">
            Date
            <input
              type="date"
              name="date"
              required
              min={manilaToday()}
              className={`mt-1 block ${inputCls}`}
            />
          </label>
          <label className="text-sm font-medium text-stone-700">
            Notes (optional)
            <input
              name="notes"
              placeholder="Wine pairing night"
              className={`mt-1 block w-64 ${inputCls}`}
            />
          </label>
          <button
            type="submit"
            className="rounded-lg bg-stone-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-stone-700"
          >
            Open date
          </button>
        </ActionForm>
      </section>

      <div className="mt-6 space-y-5">
        {dates.length === 0 && (
          <p className="text-sm text-stone-500">No upcoming open dates.</p>
        )}
        {dates.map((d) => (
          <section
            key={d.id}
            className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-stone-900">
                  {formatDateLong(d.date)}
                </h2>
                <ActionForm
                  action={updateNotes}
                  className="mt-1 flex items-center gap-2"
                >
                  <input type="hidden" name="openDateId" value={d.id} />
                  <input
                    name="notes"
                    defaultValue={d.notes ?? ""}
                    placeholder="Notes"
                    className={`w-64 ${inputCls}`}
                  />
                  <button type="submit" className={smallBtnCls}>
                    Save
                  </button>
                </ActionForm>
              </div>
              <div className="flex items-center gap-2">
                <Link
                  href={`/admin/reservations?date=${d.date}`}
                  className={smallBtnCls}
                >
                  Reservations
                </Link>
                <ActionForm
                  action={deleteOpenDate}
                  confirmMessage={`Close ${d.date}? Its slots will be removed.`}
                >
                  <input type="hidden" name="openDateId" value={d.id} />
                  <button type="submit" className={dangerBtnCls}>
                    Delete date
                  </button>
                </ActionForm>
              </div>
            </div>

            <div className="mt-4 space-y-3">
              {d.slots.map((slot) => (
                <div
                  key={slot.id}
                  className="rounded-xl border border-stone-200 bg-stone-50 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-semibold text-stone-900">
                      {formatTime(slot.time)}
                      <span className="ml-3 text-xs font-normal text-stone-500">
                        {slot._count.seatsTaken} seat(s) taken ·{" "}
                        {slot.reservations.length} reservation(s)
                      </span>
                    </p>
                    <ActionForm
                      action={deleteSlot}
                      confirmMessage={`Delete the ${slot.time} slot?`}
                    >
                      <input type="hidden" name="slotId" value={slot.id} />
                      <button type="submit" className={dangerBtnCls}>
                        Delete slot
                      </button>
                    </ActionForm>
                  </div>
                  <ActionForm
                    action={updateSlotTables}
                    className="mt-3 flex flex-wrap items-center gap-4"
                  >
                    <input type="hidden" name="slotId" value={slot.id} />
                    {tables.map((t) => (
                      <label
                        key={t.id}
                        className="flex items-center gap-1.5 text-sm text-stone-700"
                      >
                        <input
                          type="checkbox"
                          name="tableIds"
                          value={t.id}
                          defaultChecked={slot.tables.some(
                            (st) => st.tableId === t.id
                          )}
                          className="accent-emerald-600"
                        />
                        {t.label}
                        <span className="text-xs text-stone-400">
                          ({t._count.seats})
                        </span>
                      </label>
                    ))}
                    <button type="submit" className={smallBtnCls}>
                      Update tables
                    </button>
                  </ActionForm>
                </div>
              ))}
            </div>

            <ActionForm
              action={createSlot}
              className="mt-4 flex flex-wrap items-end gap-4 rounded-xl border border-dashed border-stone-300 p-4"
            >
              <input type="hidden" name="openDateId" value={d.id} />
              <label className="text-sm font-medium text-stone-700">
                New slot time
                <input
                  type="time"
                  name="time"
                  required
                  className={`mt-1 block ${inputCls}`}
                />
              </label>
              <div className="flex flex-wrap items-center gap-4 pb-2">
                {tables.map((t) => (
                  <label
                    key={t.id}
                    className="flex items-center gap-1.5 text-sm text-stone-700"
                  >
                    <input
                      type="checkbox"
                      name="tableIds"
                      value={t.id}
                      defaultChecked
                      className="accent-emerald-600"
                    />
                    {t.label}
                    <span className="text-xs text-stone-400">
                      ({t._count.seats})
                    </span>
                  </label>
                ))}
              </div>
              <button
                type="submit"
                className="rounded-lg bg-stone-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-stone-700"
              >
                Add slot
              </button>
            </ActionForm>
          </section>
        ))}
      </div>
    </main>
  );
}
