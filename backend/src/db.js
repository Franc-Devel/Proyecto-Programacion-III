import { PrismaClient } from "@prisma/client";
import path from "path";
const dbPath = path.resolve("prisma", "dev.db");
export const prisma = new PrismaClient({
  datasources: {
    db: {
      url: `file:${dbPath}`,
    },
  },
});
console.log(`🗄️  Prisma configurado con ruta absoluta: ${dbPath}`);
