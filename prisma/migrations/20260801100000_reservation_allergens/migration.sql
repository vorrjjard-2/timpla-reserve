-- Guests may declare allergies or dietary requirements when booking.
-- Nullable: most reservations will not have any.
ALTER TABLE "Reservation" ADD COLUMN "allergens" TEXT;
