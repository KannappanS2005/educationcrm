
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
    console.log("🚀 Starting Lead Source Remapping Cleanup...");

    try {
        // Remapping map
        const remap = {
            "Facebook": "Social Media",
            "Instagram": "Social Media",
            "Google Ads": "Website",
            "Manual": "Direct"
        };

        for (const [oldSource, newSource] of Object.entries(remap)) {
            const count = await prisma.lead.count({ where: { source: oldSource } });
            if (count > 0) {
                console.log(`Remapping ${count} leads from "${oldSource}" to "${newSource}"...`);
                await prisma.lead.updateMany({
                    where: { source: oldSource },
                    data: { source: newSource }
                });
            }
        }

        console.log("✅ Remapping complete.");

        // Verification
        const result = await prisma.lead.groupBy({
            by: ['source'],
            _count: { id: true }
        });

        console.log("\nFinal distinct sources in DB:");
        result.forEach((r) => {
            console.log(`- ${r.source}: ${r._count.id} leads`);
        });

    } catch (e) {
        console.error("❌ Error during cleanup:", e);
    } finally {
        await prisma.$disconnect();
        await pool.end();
    }
}

main();
