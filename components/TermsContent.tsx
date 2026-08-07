import PaymentInstructions from "@/components/PaymentInstructions";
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

export default function TermsContent() {
  return (
    <div className="space-y-8">
      <Section title="Location">
        <p>6 Poseidon Street, Acropolis Greens, Bagumbayan, Quezon City.</p>
      </Section>

      <Section title="Dinner Service">
        <p>
          Available dates: Only from Aug 12, Aug 14, Aug 16, Aug 18, Aug 20, Aug
          22, Aug 24
        </p>
        <p>Available daily from 5:00 PM to 12:00 AM</p>
        <p>Two seatings 5:00pm to 8:30pm, 8:30pm to 12:00am</p>
      </Section>

      <Section title="Menu">
        <p>
          The current tasting menu is priced at{" "}
          <span className="font-medium tabular-nums text-stone-900">₱4000</span>{" "}
          per person.
        </p>
        <p>
          View our latest menu on Instagram:{" "}
          <ExternalLink href={INSTAGRAM}>{INSTAGRAM}</ExternalLink>
        </p>
      </Section>

      <Section title="Reservations &amp; Payment">
        <p>
          A seat is reserved, not yet confirmed, until we have both your down
          payment and your text confirmation. Down payments are non-refundable.
        </p>
        <PaymentInstructions />
      </Section>

      <Section title="Contact Information">
        <p>For reservations and inquiries, you may reach us through:</p>
        <p>
          Phone / SMS / Viber:{" "}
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
    </div>
  );
}
