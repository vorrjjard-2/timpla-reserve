import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const username = (process.env.ADMIN_USERNAME ?? "admin").toLowerCase();
  const password = process.env.ADMIN_PASSWORD ?? "admin123";
  const name = process.env.ADMIN_NAME ?? "Admin";

  const hashedPassword = await bcrypt.hash(password, 12);
  await prisma.user.upsert({
    where: { username },
    create: { username, name, hashedPassword, role: "admin" },
    update: {}, // never overwrite an existing user's password on reseed
  });
  console.log(`Admin user ready: ${username}`);
  if (!process.env.ADMIN_PASSWORD) {
    console.log(
      "  (using default password 'admin123' — set ADMIN_USERNAME/ADMIN_PASSWORD env vars for production)"
    );
  }

  const tableCount = await prisma.table.count();
  if (tableCount === 0) {
    // The main communal table seats 12; the smaller one seats 6.
    await prisma.table.create({
      data: {
        label: "Table 1",
        sortOrder: 1,
        seats: {
          create: Array.from({ length: 12 }, (_, i) => ({
            label: `A${i + 1}`,
            sortOrder: i,
          })),
        },
      },
    });
    await prisma.table.create({
      data: {
        label: "Table 2",
        sortOrder: 2,
        seats: {
          create: Array.from({ length: 6 }, (_, i) => ({
            label: `B${i + 1}`,
            sortOrder: i,
          })),
        },
      },
    });
    console.log("Seeded Table 1 (A1–A12) and Table 2 (B1–B6).");
  } else {
    console.log("Tables already exist — skipping table seed.");
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
