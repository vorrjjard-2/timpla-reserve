import { prisma } from "@/lib/prisma";
import ActionForm from "@/components/ActionForm";
import { XIcon } from "@/components/icons";
import {
  inputCls,
  primaryBtnCls,
  smallBtnCls,
  dangerBtnCls,
  focusRing,
} from "@/lib/ui";
import {
  createTable,
  renameTable,
  addSeats,
  deleteSeat,
  deleteTable,
} from "@/app/admin/tables/actions";

export const dynamic = "force-dynamic";

export default async function TablesPage() {
  const tables = await prisma.table.findMany({
    orderBy: [{ sortOrder: "asc" }, { label: "asc" }],
    include: {
      seats: {
        orderBy: [{ sortOrder: "asc" }, { label: "asc" }],
        include: { _count: { select: { reservationSeats: true } } },
      },
    },
  });

  return (
    <main>
      <h1 className="text-title font-bold text-stone-900">Tables &amp; Seats</h1>
      <p className="mt-1 text-body-sm text-stone-500">
        The tables and labeled seats guests pick from on the booking page.
      </p>

      <section className="mt-6 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
        <h2 className="text-subtitle font-semibold text-stone-900">Add a table</h2>
        <ActionForm
          action={createTable}
          className="mt-3 flex flex-wrap items-end gap-3"
        >
          <label className="text-label font-medium text-stone-700">
            Table label
            <input
              name="label"
              required
              placeholder="Table 1"
              className={`mt-1 block ${inputCls}`}
            />
          </label>
          <label className="text-label font-medium text-stone-700">
            Seats (e.g. A1-A10 or A1, A2, A3)
            <input
              name="seatSpec"
              placeholder="A1-A10"
              className={`mt-1 block w-56 ${inputCls}`}
            />
          </label>
          <button type="submit" className={primaryBtnCls}>
            Add table
          </button>
        </ActionForm>
      </section>

      <div className="mt-6 space-y-5">
        {tables.length === 0 && (
          <p className="rounded-2xl border border-dashed border-stone-300 p-8 text-center text-body-sm text-stone-500">
            No tables yet. Add one above and guests will be able to pick its
            seats.
          </p>
        )}
        {tables.map((table) => (
          <section
            key={table.id}
            className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <ActionForm action={renameTable} className="flex items-center gap-2">
                <input type="hidden" name="tableId" value={table.id} />
                <input
                  name="label"
                  defaultValue={table.label}
                  required
                  className={`w-40 font-semibold ${inputCls}`}
                />
                <button type="submit" className={smallBtnCls}>
                  Rename
                </button>
              </ActionForm>
              <ActionForm
                action={deleteTable}
                confirmMessage={`Delete ${table.label} and all its seats?`}
              >
                <input type="hidden" name="tableId" value={table.id} />
                <button type="submit" className={dangerBtnCls}>
                  Delete table
                </button>
              </ActionForm>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {table.seats.length === 0 && (
                <span className="text-body-sm text-stone-500">No seats yet.</span>
              )}
              {table.seats.map((seat) => (
                <ActionForm
                  key={seat.id}
                  action={deleteSeat}
                  confirmMessage={`Delete seat ${seat.label}?`}
                  className="group"
                >
                  <input type="hidden" name="seatId" value={seat.id} />
                  {/* A booked seat is marked by colour, weight, and text, so the
                      state survives greyscale and screen readers alike. */}
                  <span
                    className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-body-sm font-medium tabular-nums ${
                      seat._count.reservationSeats > 0
                        ? "border-emerald-600 bg-emerald-50 text-emerald-800"
                        : "border-stone-300 bg-stone-50 text-stone-700"
                    }`}
                  >
                    {seat.label}
                    {seat._count.reservationSeats > 0 && (
                      <span className="text-badge font-semibold uppercase">
                        booked
                      </span>
                    )}
                    <button
                      type="submit"
                      className={`ml-0.5 inline-flex size-6 items-center justify-center rounded transition-colors ${focusRing} ${
                        seat._count.reservationSeats > 0
                          ? "text-emerald-700 hover:bg-red-50 hover:text-red-700"
                          : "text-stone-500 hover:bg-red-50 hover:text-red-700"
                      }`}
                      aria-label={`Delete seat ${seat.label}`}
                    >
                      <XIcon className="size-3.5" />
                    </button>
                  </span>
                </ActionForm>
              ))}
            </div>

            <ActionForm
              action={addSeats}
              className="mt-4 flex flex-wrap items-end gap-3"
            >
              <input type="hidden" name="tableId" value={table.id} />
              <label className="text-label font-medium text-stone-700">
                Add seats
                <input
                  name="seatSpec"
                  required
                  placeholder="A11-A12"
                  className={`mt-1 block w-44 ${inputCls}`}
                />
              </label>
              <button type="submit" className={smallBtnCls}>
                Add
              </button>
            </ActionForm>
          </section>
        ))}
      </div>
    </main>
  );
}
