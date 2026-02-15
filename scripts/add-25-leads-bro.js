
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

const names = [
    "Vijay", "Ajith Kumar", "Suriya", "Dhanush", "Sivakarthikeyan",
    "Nayanthara", "Trisha Krishnan", "Samantha", "Anushka Shetty", "Kajal Aggarwal",
    "Mahesh Babu", "Prabhas", "Allu Arjun", "Jr NTR", "Ram Charan",
    "Pooja Hegde", "Rakul Preet", "Shriya Saran", "Rashmika Mandanna", "Sai Pallavi",
    "Mohanlal", "Mammootty", "Dulquer Salmaan", "Fahadh Faasil", "Yash"
];
const sources = ["Referral", "Poster", "Social Media", "Website", "Direct"];

function getRandomItem(array) {
    return array[Math.floor(Math.random() * array.length)];
}

function getRandomPhone() {
    return `+91${Math.floor(7000000000 + Math.random() * 2999999999)}`;
}

function getRandomEmail(name) {
    const cleanName = name.toLowerCase().replace(/\s+/g, '.');
    const domains = ["gmail.com", "yahoo.com", "outlook.com"];
    return `${cleanName}${Math.floor(Math.random() * 999)}@${getRandomItem(domains)}`;
}

async function main() {
    console.log("🚀 Adding 25 new leads...");

    try {
        const courses = await prisma.course.findMany();
        const counselors = await prisma.user.findMany({ where: { role: 'COUNSELOR' } });
        const admin = await prisma.user.findFirst({ where: { role: 'ADMIN' } });

        console.log(`Found ${courses.length} courses and ${counselors.length} counselors.`);

        for (let i = 0; i < 25; i++) {
            const name = names[i % names.length];
            const email = getRandomEmail(name);
            const phone = getRandomPhone();
            const source = getRandomItem(sources);
            const course = getRandomItem(courses);
            const counselor = getRandomItem(counselors);

            try {
                const lead = await prisma.lead.create({
                    data: {
                        name,
                        email,
                        phone,
                        source,
                        status: 'NEW',
                        interestedCourseId: course ? course.id : null,
                        counselorId: null, // Set to null as requested for manual assignment
                    }
                });

                await prisma.leadActivity.create({
                    data: {
                        leadId: lead.id,
                        type: "MANUAL_ADD",
                        content: "Lead added via script",
                        creatorId: admin ? admin.id : (counselor ? counselor.id : null),
                    }
                });

                console.log(`[${i + 1}/25] Added Lead: ${name} (${phone})`);
            } catch (innerError) {
                if (innerError.code === 'P2002') {
                    console.log(`Duplicate phone for ${name}, retrying...`);
                    i--;
                    continue;
                }
                throw innerError;
            }
        }

        const count = await prisma.lead.count();
        console.log(`\n✅ Success! Total Lead Count is now: ${count}`);

    } catch (e) {
        console.error("❌ Error adding leads:", e);
    } finally {
        await prisma.$disconnect();
        await pool.end();
    }
}

main();
