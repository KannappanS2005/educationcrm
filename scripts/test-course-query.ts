
import { db } from "../src/lib/db";
import { LeadStatus } from "@prisma/client";
import fs from "fs";
import path from "path";

// Load .env manually since we're running a standalone script
const envPath = path.resolve(__dirname, "../.env");
if (fs.existsSync(envPath)) {
    const envConfig = fs.readFileSync(envPath, "utf8");
    envConfig.split("\n").forEach((line) => {
        const [key, value] = line.split("=");
        if (key && value) {
            process.env[key.trim()] = value.trim();
        }
    });
}


async function main() {
    console.log("1. Testing basic fetch...");
    try {
        const courses = await db.course.findMany({ take: 1 });
        console.log("✅ Basic fetch success:", courses.length > 0 ? "Found courses" : "No courses");
    } catch (e) {
        console.error("❌ Basic fetch failed:", e);
        return;
    }

    console.log("\n2. Testing _count students...");
    try {
        const courses = await db.course.findMany({
            take: 1,
            include: {
                _count: { select: { students: true } }
            }
        });
        console.log("✅ _count students success");
    } catch (e) {
        console.error("❌ _count students failed:", e);
    }

    console.log("\n3. Testing leads relation...");
    try {
        const courses = await db.course.findMany({
            take: 1,
            include: {
                leads: {
                    where: {
                        status: {
                            in: [LeadStatus.NEW, LeadStatus.CONTACTED, LeadStatus.DEMO]
                        }
                    },
                    select: { id: true }
                }
            }
        });
        console.log("✅ leads relation success");
    } catch (e) {
        console.error("❌ leads relation failed:", e);
    }

    console.log("\n4. Testing students relation...");
    try {
        const courses = await db.course.findMany({
            take: 1,
            include: {
                students: {
                    include: {
                        payments: {
                            select: { amount: true }
                        }
                    }
                }
            }
        });
        console.log("✅ students relation success");
    } catch (e) {
        console.error("❌ students relation failed:", e);
    }
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await db.$disconnect();
    });
