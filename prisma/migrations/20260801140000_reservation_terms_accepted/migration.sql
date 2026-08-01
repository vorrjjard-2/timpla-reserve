-- Records that the guest confirmed the terms at booking time.
-- Nullable: reservations taken before this existed have no timestamp.
ALTER TABLE "Reservation" ADD COLUMN "termsAcceptedAt" TIMESTAMP(3);
