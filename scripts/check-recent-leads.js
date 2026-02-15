
const { PrismaClient } = require('@prisma/client');
const { Pool } = require('pg');
const { PrismaPg } = require('@prisma/adapter-pg');
const fs = require('fs');
const path = require('path');

// Load .env manually
const envPath = path.resolve(__dirname, "../.env");
if (fs.existsSync(envPath)) {
    const envConfig = fs.readFileSync(envPath, "utf8");
    envConfig.split("\n").forEach((line) => {
        const [key, ...valueParts] = line.split("=");
        if (key && valueParts.length > 0) {
            process.env[key.trim()] = valueParts.join("=").trim().replace(/^["']|["']$/g, "");
        }
    });
}

const connectionString = process.env.DATABASE_URL;
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
    console.log("🔍 Checking last 10 leads...");

    try {
        const leads = await prisma.lead.findMany({
            take: 10,
            orderBy: {
                createdAt: 'desc'
            },
            include: {
                counselor: {
                    select: {
                        name: true,
                        role: true
                    }
                }
            }
        });

        console.log("Last 10 Leads:");
        leads.forEach((l, i) => {
            console.log(`${i + 1}. Name: ${l.name}, Status: ${l.status}, Counselor: ${l.counselor ? l.counselor.name : 'UNASSIGNED'}, CreatedAt: ${l.createdAt}`);
        });

        // Also check unassigned NEW leads
        const unassignedNew = await prisma.lead.count({
            where: {
                status: 'NEW',
                counselorId: null
            }
        });
        console.log(`\nUnassigned NEW leads count: ${unassignedNew}`);

    } catch (e) {
        console.error("❌ Error checking leads:", e);
    } finally {
        await prisma.$disconnect();
        await pool.end();
    }
}

main();
