import CopyField from "@/components/CopyField";
import {
  BANK,
  GCASH,
  DOWN_PAYMENT_PER_PERSON_PHP,
  MENU_PRICE_PHP,
  formatPeso,
} from "@/lib/payment";
import { focusRing } from "@/lib/ui";

/**
 * How to pay, as three numbered steps — the same block in the terms, in the
 * booking dialog and on the confirmation receipt, so a guest meets it at least
 * twice before the evening arrives.
 *
 * Pass `code` on the receipt: the booking code then appears inside step 3, next
 * to the number it has to be sent to — an untraceable transfer is the failure
 * this component exists to prevent.
 *
 * The step numerals are stone, not emerald. Emerald means action here, and it
 * only keeps that meaning by never decorating a surface (see lib/ui.ts).
 */

function Step({
  n,
  title,
  children,
}: {
  n: number;
  title: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <li className="flex gap-3">
      <span
        aria-hidden="true"
        className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-stone-900 text-badge font-semibold tabular-nums text-white"
      >
        {n}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-body-sm font-medium text-stone-900">{title}</p>
        {children && (
          <div className="mt-2 space-y-2 text-body-sm text-stone-600">
            {children}
          </div>
        )}
      </div>
    </li>
  );
}

export default function PaymentInstructions({ code }: { code?: string }) {
  return (
    <div className="space-y-5 text-left">
      <ol className="space-y-5">
        <Step
          n={1}
          title={`Send ${formatPeso(DOWN_PAYMENT_PER_PERSON_PHP)} per person`}
        >
          <p>
            A 50% down payment — half of the {formatPeso(MENU_PRICE_PHP)}{" "}
            tasting menu. Please send exactly this: we take the down payment
            only, and the balance is settled at the table on the night.
          </p>
        </Step>

        <Step n={2} title="Pay by GCash or bank transfer">
          <CopyField label="GCash" value={GCASH.number} />
          <CopyField
            label={`${BANK.bank} account`}
            value={BANK.accountNumber}
            note={`Account name: ${BANK.accountName}`}
          />
        </Step>

        <Step
          n={3}
          title={
            <>
              Text your proof of payment by SMS or Viber to{" "}
              <a
                href={`tel:${GCASH.tel}`}
                className={`rounded tabular-nums text-emerald-700 underline underline-offset-2 hover:text-emerald-800 ${focusRing}`}
              >
                {GCASH.number}
              </a>
            </>
          }
        >
          <p>
            {code ? (
              <>
                Quote your booking code{" "}
                <span className="font-semibold tabular-nums text-stone-900">
                  {code}
                </span>{" "}
                and send a screenshot of the GCash or {BANK.bank} receipt.
              </>
            ) : (
              <>
                Quote the booking code from your confirmation and send a
                screenshot of the GCash or {BANK.bank} receipt.
              </>
            )}{" "}
            SMS and Viber both reach this number.
          </p>
          <p>
            Without that message we have no way to match your payment to your
            booking.
          </p>
        </Step>
      </ol>

      <p className="text-meta text-stone-500">
        Seats are confirmed with the down payment.
      </p>
    </div>
  );
}
