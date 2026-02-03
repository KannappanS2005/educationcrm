import { PrismaClient } from "@prisma/client"
import { Pool } from "pg"
import { PrismaPg } from "@prisma/adapter-pg"

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient }

const connectionString = process.env.DATABASE_URL

const pool = new Pool({ connectionString })
const adapter = new PrismaPg(pool)

export const db =
    globalForPrisma.prisma ||
    new PrismaClient({
        adapter,
        log: ["query"],
    })

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db
