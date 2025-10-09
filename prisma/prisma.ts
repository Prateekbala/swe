import { PrismaClient } from "@prisma/client";

// Declare global type
declare global {
  var prisma: PrismaClient | undefined;
}

// Create a new PrismaClient if one doesn't exist
const prisma =
  global.prisma ||
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
  });

// Save prisma client in global object during development to prevent multiple instances
if (process.env.NODE_ENV !== "production") {
  global.prisma = prisma;
}

export default prisma;
