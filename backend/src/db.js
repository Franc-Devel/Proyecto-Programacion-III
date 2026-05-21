import pkg from "@prisma/client";
import path from "path";

const { PrismaClient } = pkg;
const dbPath = path.resolve("prisma", "dev.db");

export const prisma = new PrismaClient({
  datasources: {
    db: {
      url: `file:${dbPath}`,
    },
  },
});

console.log("🗄️ Conexión con SQLite (Prisma 7) establecida con éxito.");
