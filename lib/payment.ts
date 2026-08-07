// Where the money goes, and how a guest tells us it arrived.
//
// Two ways to pay, one number to text: GCash or a BDO transfer, then an SMS or
// Viber message to the same mobile we use for everything else, quoting the
// booking code. That message is the only thing tying a payment to a reservation
// — there is no payment gateway and no webhook — so every surface that mentions
// money reads from this file, and a changed account number is a one-line edit
// rather than a hunt through the terms, the receipt and the booking form.

export const GCASH = {
  /** As a guest reads it. */
  number: "0915 498 4349",
  /** E.164, for tel: and sms: links. */
  tel: "+639154984349",
} as const;

export const BANK = {
  bank: "BDO",
  /**
   * The name the account is registered under — what an InstaPay transfer from
   * another bank asks the sender to match. Not the in-app nickname.
   */
  accountName: "Nathan Cuazon",
  accountNumber: "0015 1021 4486",
} as const;

/** The tasting menu, per person, in pesos. */
export const MENU_PRICE_PHP = 4000;

/**
 * What holds a seat: half the menu, per person. Not a minimum — this is the
 * whole of what we take up front, and the balance is settled at the table.
 */
export const DOWN_PAYMENT_PER_PERSON_PHP = 2000;

const pesos = new Intl.NumberFormat("en-PH");

export function formatPeso(amount: number): string {
  return `₱${pesos.format(amount)}`;
}
