import { PrismaClient } from "@prisma/client";
import { seedDemo } from "./demo-data";

// Used on deploy: load demo data only on a fresh database, never wipe live demo activity.
const db = new PrismaClient({ datasourceUrl: process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL });
(async () => {
  const n = await db.user.count();
  if (n === 0) await seedDemo(db);
  else console.log(`Database already has ${n} users — skipping seed.`);
})().finally(() => db.$disconnect());
