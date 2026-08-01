import { CheckIcon, XIcon } from "@/components/icons";
import { focusRing } from "@/lib/ui";

/**
 * The terms copy itself, with no page chrome — rendered both by /terms and by
 * the booking dialog, so the wording can never drift between the two.
 */

export const INSTAGRAM = "https://www.instagram.com/timpla.mnl/";

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="border-t border-stone-200 pt-8">
      <h3 className="font-serif text-title text-stone-900">{title}</h3>
      <div className="mt-3 space-y-3 text-pretty text-body text-stone-700">
        {children}
      </div>
    </section>
  );
}

function ExternalLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`rounded break-words text-emerald-700 underline underline-offset-2 hover:text-emerald-800 ${focusRing}`}
    >
      {children}
    </a>
  );
}

const NOT_PERMITTED = [
  "Sleeveless shirts (for men)",
  "Rubber flip-flops",
  "Crocs",
  "Casual sandals",
  "Slides",
];

export default function TermsContent() {
  return (
    <div className="space-y-8">
      <Section title="Location">
        <p>6 Poseidon Street, Acropolis Greens, Bagumbayan, Quezon City.</p>
      </Section>

      <Section title="Dinner Service">
        <p>Available dates: Only from July 13 to July 22</p>
        <p>Available daily from 7:00 PM to 11:00 PM</p>
      </Section>

      <Section title="Menu">
        <p>
          The current tasting menu is priced at{" "}
          <span className="font-medium tabular-nums text-stone-900">₱3,500</span>{" "}
          per person.
        </p>
        <p>
          View our latest menu on Instagram:{" "}
          <ExternalLink href={INSTAGRAM}>{INSTAGRAM}</ExternalLink>
        </p>
      </Section>

      <Section title="Contact Information">
        <p>For reservations and inquiries, you may reach us through:</p>
        <p>
          Phone / Viber / WhatsApp:{" "}
          <a
            href="tel:+639154984349"
            className={`rounded font-medium tabular-nums text-emerald-700 underline underline-offset-2 hover:text-emerald-800 ${focusRing}`}
          >
            0915 498 4349
          </a>
        </p>
        <p>
          Instagram: <ExternalLink href={INSTAGRAM}>{INSTAGRAM}</ExternalLink>{" "}
          (Direct Messages are welcome.)
        </p>
      </Section>

      <Section title="Dress Code">
        <p>
          To maintain the dining experience, we kindly request guests to observe
          a smart casual, elegant casual, or business attire dress code.
        </p>

        <div className="grid gap-5 pt-2 sm:grid-cols-2">
          <div>
            {/* Each list is labelled in words, so the icons reinforce rather
                than being the only signal. */}
            <h4 className="text-label font-semibold text-stone-900">
              Permitted
            </h4>
            <ul className="mt-2 space-y-1.5">
              <li className="flex items-start gap-2 text-body-sm text-stone-700">
                <CheckIcon className="mt-0.5 size-4 shrink-0 text-emerald-700" />
                Leather sandals
              </li>
            </ul>
          </div>
          <div>
            <h4 className="text-label font-semibold text-stone-900">
              Not permitted
            </h4>
            <ul className="mt-2 space-y-1.5">
              {NOT_PERMITTED.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2 text-body-sm text-stone-700"
                >
                  <XIcon className="mt-0.5 size-4 shrink-0 text-red-700" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <p className="pt-2">
          Guests who do not comply with the dress code may be respectfully
          declined entry.
        </p>
      </Section>

      <Section title="Parking">
        <p>
          Limited parking is available within and around the village. We
          recommend arriving early to secure a parking space.
        </p>
      </Section>

      <Section title="Seating Arrangement Disclaimer">
        <p>
          Please note that our dining area features one large communal round
          table.
        </p>
        <p>
          Depending on the number of reservations for the evening, you may be
          seated alongside other guests. We appreciate your understanding and
          cooperation, as this shared dining experience is an integral part of
          the Timpla experience.
        </p>
      </Section>

      <Section title="Reservations &amp; Payment">
        <p>
          A{" "}
          <span className="font-medium text-stone-900">
            50% non-refundable down payment
          </span>{" "}
          is required to confirm your reservation. Payment may be made via BDO
          Bank Transfer or GCash.
        </p>
        <p>
          The remaining balance may be settled on the day of your reservation
          using cash, credit/debit card, or GCash.
        </p>
      </Section>
    </div>
  );
}
