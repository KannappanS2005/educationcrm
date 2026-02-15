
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
    console.log("🔍 Checking activity for Ravikumar...");

    try {
        const lead = await prisma.lead.findFirst({
            where: { name: 'Ravikumar' },
            include: {
                activities: {
                    include: {
                        creator: {
                            select: {
                                name: true,
                                role: true
                            }
                        }
                    }
                }
            }
        });

        if (!lead) {
            console.log("Lead Ravikumar not found.");
            return;
        }

        console.log(`Lead: ${lead.name}, ID: ${lead.id}`);
        lead.activities.forEach((a) => {
            console.log(`Activity: ${a.type}, Content: ${a.content}, Creator: ${a.creator ? a.creator.name : 'Unknown'} (${a.creator ? a.creator.role : 'N/A'})`);
        });

    } catch (e) {
        console.error("❌ Error checking activity:", e);
    } finally {
        await prisma.$disconnect();
        await pool.end();
    }
}

main();
