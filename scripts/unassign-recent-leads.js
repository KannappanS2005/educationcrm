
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
    console.log("🔍 Finding leads added by script...");

    try {
        // Find activities with type "MANUAL_ADD"
        const activities = await prisma.leadActivity.findMany({
            where: {
                type: "MANUAL_ADD",
                content: "Lead added via script"
            },
            select: {
                leadId: true
            }
        });

        const leadIds = activities.map(a => a.leadId);

        if (leadIds.length === 0) {
            console.log("❌ No leads found to unassign.");
            return;
        }

        console.log(`Found ${leadIds.length} leads. Unassigning...`);

        const result = await prisma.lead.updateMany({
            where: {
                id: {
                    in: leadIds
                }
            },
            data: {
                counselorId: null
            }
        });

        console.log(`✅ Successfully unassigned ${result.count} leads.`);

    } catch (e) {
        console.error("❌ Error unassigning leads:", e);
    } finally {
        await prisma.$disconnect();
        await pool.end();
    }
}

main();
