"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const db_1 = require("../src/lib/db");
const client_1 = require("@prisma/client");
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
// Load .env manually since we're running a standalone script
const envPath = path_1.default.resolve(__dirname, "../.env");
if (fs_1.default.existsSync(envPath)) {
    const envConfig = fs_1.default.readFileSync(envPath, "utf8");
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
        const courses = await db_1.db.course.findMany({ take: 1 });
        console.log("✅ Basic fetch success:", courses.length > 0 ? "Found courses" : "No courses");
    }
    catch (e) {
        console.error("❌ Basic fetch failed:", e);
        return;
    }
    console.log("\n2. Testing _count students...");
    try {
        const courses = await db_1.db.course.findMany({
            take: 1,
            include: {
                _count: { select: { students: true } }
            }
        });
        console.log("✅ _count students success");
    }
    catch (e) {
        console.error("❌ _count students failed:", e);
    }
    console.log("\n3. Testing leads relation...");
    try {
        const courses = await db_1.db.course.findMany({
            take: 1,
            include: {
                leads: {
                    where: {
                        status: {
                            in: [client_1.LeadStatus.NEW, client_1.LeadStatus.CONTACTED, client_1.LeadStatus.DEMO]
                        }
                    },
                    select: { id: true }
                }
            }
        });
        console.log("✅ leads relation success");
    }
    catch (e) {
        console.error("❌ leads relation failed:", e);
    }
    console.log("\n4. Testing students relation...");
    try {
        const courses = await db_1.db.course.findMany({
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
    }
    catch (e) {
        console.error("❌ students relation failed:", e);
    }
}
main()
    .catch((e) => {
    console.error(e);
    process.exit(1);
})
    .finally(async () => {
    await db_1.db.$disconnect();
});
