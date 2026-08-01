import { focusRing } from "@/lib/ui";

export type TableOption = {
  id: string;
  label: string;
  _count: { seats: number };
};

/**
 * The table picker, shared by "change tables" and "add a seating" so both read
 * identically. Checked state is driven by the caller.
 */
export default function TablePicker({
  tables,
  isChecked,
}: {
  tables: TableOption[];
  isChecked: (id: string) => boolean;
}) {
  return (
    <fieldset>
      <legend className="text-label font-medium text-stone-700">
        Tables open for this seating
      </legend>
      <div className="mt-2 flex flex-wrap gap-x-5 gap-y-2">
        {tables.map((t) => (
          // Padding on the label, not the box: tapping a label toggles its
          // control, so this is what actually has to clear 44px on a phone.
          <label
            key={t.id}
            className="flex min-h-11 cursor-pointer items-center gap-2 py-1 text-body-sm text-stone-700"
          >
            <input
              type="checkbox"
              name="tableIds"
              value={t.id}
              defaultChecked={isChecked(t.id)}
              className={`size-5 accent-emerald-700 ${focusRing}`}
            />
            {t.label}
            <span className="text-meta tabular-nums text-stone-500">
              {t._count.seats} seats
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
