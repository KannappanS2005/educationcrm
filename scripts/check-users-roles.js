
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
    console.log("🔍 Checking Users...");

    try {
        const users = await prisma.user.findMany({
            select: {
                id: true,
                username: true,
                name: true,
                role: true
            }
        });

        console.log("Users Table:");
        users.forEach((u) => {
            console.log(`ID: ${u.id}, Username: ${u.username}, Name: ${u.name}, Role: ${u.role}`);
        });

    } catch (e) {
        console.error("❌ Error checking users:", e);
    } finally {
        await prisma.$disconnect();
        await pool.end();
    }
}

main();
