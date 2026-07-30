-- Admins sign in with a username, not an email address.
-- Written as a rename (not drop + add) so existing admin accounts survive.
ALTER TABLE "User" RENAME COLUMN "email" TO "username";
ALTER INDEX "User_email_key" RENAME TO "User_username_key";
