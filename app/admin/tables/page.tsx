import { prisma } from "@/lib/prisma";
import ActionForm from "@/components/ActionForm";
import {
  createTable,
  renameTable,
  addSeats,
  deleteSeat,
  deleteTable,
} from "@/app/admin/tables/actions";

export const dynamic = "force-dynamic";

const inputCls =
  "rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none";
const buttonCls =
  "rounded-lg bg-stone-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-stone-700 disabled:opacity-40";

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
      <h1 className="text-2xl font-bold text-stone-900">Tables &amp; Seats</h1>
      <p className="mt-1 text-sm text-stone-500">
        Configure the tables and their labeled seats. These are the seats guests
        pick from on the booking page.
      </p>

      <section className="mt-6 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
        <h2 className="text-base font-semibold text-stone-900">Add a table</h2>
        <ActionForm
          action={createTable}
          className="mt-3 flex flex-wrap items-end gap-3"
        >
          <label className="text-sm font-medium text-stone-700">
            Table label
            <input
              name="label"
              required
              placeholder="Table 1"
              className={`mt-1 block ${inputCls}`}
            />
          </label>
          <label className="text-sm font-medium text-stone-700">
            Seats (e.g. A1-A10 or A1, A2, A3)
            <input
              name="seatSpec"
              placeholder="A1-A10"
              className={`mt-1 block w-56 ${inputCls}`}
            />
          </label>
          <button type="submit" className={buttonCls}>
            Add table
          </button>
        </ActionForm>
      </section>

      <div className="mt-6 space-y-5">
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
                <button
                  type="submit"
                  className="rounded-lg border border-stone-300 px-3 py-2 text-xs font-medium text-stone-600 hover:bg-stone-100"
                >
                  Rename
                </button>
              </ActionForm>
              <ActionForm
                action={deleteTable}
                confirmMessage={`Delete ${table.label} and all its seats?`}
              >
                <input type="hidden" name="tableId" value={table.id} />
                <button
                  type="submit"
                  className="rounded-lg border border-red-200 px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50"
                >
                  Delete table
                </button>
              </ActionForm>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {table.seats.length === 0 && (
                <span className="text-sm text-stone-400">No seats yet.</span>
              )}
              {table.seats.map((seat) => (
                <ActionForm
                  key={seat.id}
                  action={deleteSeat}
                  confirmMessage={`Delete seat ${seat.label}?`}
                  className="group"
                >
                  <input type="hidden" name="seatId" value={seat.id} />
                  <span className="inline-flex items-center gap-1 rounded-lg border border-stone-300 bg-stone-50 px-2.5 py-1.5 text-sm font-medium text-stone-700">
                    {seat.label}
                    {seat._count.reservationSeats > 0 && (
                      <span
                        className="text-[10px] text-emerald-600"
                        title="Has reservations"
                      >
                        ●
                      </span>
                    )}
                    <button
                      type="submit"
                      className="ml-1 text-stone-400 hover:text-red-600"
                      aria-label={`Delete seat ${seat.label}`}
                    >
                      ×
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
              <label className="text-sm font-medium text-stone-700">
                Add seats
                <input
                  name="seatSpec"
                  required
                  placeholder="A11-A12"
                  className={`mt-1 block w-44 ${inputCls}`}
                />
              </label>
              <button
                type="submit"
                className="rounded-lg border border-stone-300 px-3 py-2 text-xs font-medium text-stone-600 hover:bg-stone-100"
              >
                Add
              </button>
            </ActionForm>
          </section>
        ))}
      </div>
    </main>
  );
}
