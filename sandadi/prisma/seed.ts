import { PrismaClient } from "@prisma/client";
import { seedDemo } from "./demo-data";

const db = new PrismaClient();
seedDemo(db).finally(() => db.$disconnect());
