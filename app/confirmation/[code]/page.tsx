import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatDateLong, formatTime, formatInstant } from "@/lib/time";
import GuestFooter from "@/components/GuestFooter";
import PaymentPrompt from "@/components/PaymentPrompt";
import { ChevronLeftIcon } from "@/components/icons";
import { focusRing } from "@/lib/ui";

export const dynamic = "force-dynamic";

/** A label/value line with dot leaders, the way a till roll sets them. */
function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="receipt-row">
      <dt className="text-badge uppercase text-stone-500">{label}</dt>
      <dd className="text-right text-body-sm tabular-nums text-stone-900">
        {children}
      </dd>
    </div>
  );
}

function Rule() {
  return <div className="my-4 border-t border-dashed border-stone-300" />;
}

export default async function ConfirmationPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const reservation = await prisma.reservation.findUnique({
    where: { code: code.toUpperCase() },
    include: { slot: { include: { openDate: true } } },
  });
  if (!reservation) notFound();

  const cancelled = reservation.status === "cancelled";
  const seatList = reservation.seatLabels.split(", ");

  return (
    <main className="animate-fade-up mx-auto w-full max-w-sm px-4 py-12">
      {/* Kept out of the receipt on purpose: the receipt is a finished record
          the guest presents at the door, and folding an outstanding to-do into
          it made a settled document argue with itself. */}
      {!cancelled && <PaymentPrompt code={reservation.code} />}

      <article className="receipt-paper bg-white px-7 py-8 shadow-sm">
        {/* Masthead */}
        <header className="text-center">
          <p className="font-serif text-title italic text-stone-900">timpla</p>
          <p className="mt-1.5 text-balance text-meta leading-relaxed text-stone-500">
            6 Poseidon Street, Acropolis Greens
            <br />
            Bagumbayan, Quezon City
          </p>
        </header>

        <Rule />

        {/* Not "confirmed": nothing is confirmed until the down payment lands.
            Amber is the palette's "worth noticing, not a problem". */}
        <p
          className={`text-center text-badge font-semibold uppercase ${
            cancelled ? "text-stone-500" : "text-amber-700"
          }`}
        >
          {cancelled ? "Reservation cancelled" : "Awaiting down payment"}
        </p>

        <Rule />

        <dl className="space-y-2.5">
          <Row label="Guest">{reservation.guestName}</Row>
          <Row label="Contact">{reservation.contact}</Row>
          <Row label="Evening">
            {formatDateLong(reservation.slot.openDate.date)}
          </Row>
          <Row label="Seating">
            {formatTime(reservation.slot.time)} PHT
          </Row>
        </dl>

        <Rule />

        {/* Seats as line items */}
        <p className="text-badge uppercase text-stone-500">
          {seatList.length === 1 ? "Seat" : `Seats × ${seatList.length}`}
        </p>
        <ul className="mt-2 space-y-1">
          {seatList.map((s) => (
            <li
              key={s}
              className={`flex items-baseline justify-between gap-3 text-body-sm tabular-nums ${
                cancelled ? "text-stone-400 line-through" : "text-stone-900"
              }`}
            >
              <span>{s}</span>
              <span className="text-meta text-stone-400">
                {cancelled ? "released" : "reserved"}
              </span>
            </li>
          ))}
        </ul>

        {reservation.allergens && (
          <>
            <Rule />
            <p className="text-badge uppercase text-stone-500">Allergies</p>
            <p className="mt-1.5 whitespace-pre-line text-body-sm text-stone-900">
              {reservation.allergens}
            </p>
          </>
        )}

        <Rule />

        {/* The reference staff actually read at the door */}
        <p className="text-center text-badge uppercase text-stone-500">
          Confirmation code
        </p>
        <p
          className={`mt-2 border py-2.5 text-center text-code font-semibold tabular-nums ${
            cancelled
              ? "border-stone-200 text-stone-400 line-through"
              : "border-stone-900 text-stone-900"
          }`}
        >
          {reservation.code}
        </p>

        <Rule />

        <footer className="text-center text-meta leading-relaxed text-stone-500">
          {cancelled ? (
            <p>This reservation was cancelled and its seats released.</p>
          ) : (
            <>
              <p className="font-medium text-stone-700">
                Please present this on arrival.
              </p>
              <p className="mt-1">
                Down payments are non-refundable &mdash; see the{" "}
                <Link
                  href="/terms"
                  className={`rounded text-emerald-700 underline underline-offset-2 ${focusRing}`}
                >
                  terms
                </Link>
                .
              </p>
            </>
          )}
          <p className="mt-3 tabular-nums text-stone-400">
            Issued {formatInstant(reservation.createdAt)}
          </p>
        </footer>
      </article>

      <p className="mt-8 text-center">
        <Link
          href="/"
          className={`inline-flex items-center gap-1 rounded text-body-sm text-emerald-700 transition-colors hover:underline ${focusRing}`}
        >
          <ChevronLeftIcon className="size-3.5" />
          All evenings
        </Link>
      </p>

      <GuestFooter className="mt-10" />
    </main>
  );
}
