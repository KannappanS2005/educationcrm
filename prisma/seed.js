"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const pg_1 = require("pg");
const adapter_pg_1 = require("@prisma/adapter-pg");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
// Load .env manually
const envPath = path_1.default.resolve(__dirname, "../.env");
if (fs_1.default.existsSync(envPath)) {
    const envConfig = fs_1.default.readFileSync(envPath, "utf8");
    envConfig.split("\n").forEach((line) => {
        const [key, ...valueParts] = line.split("=");
        if (key && valueParts.length > 0) {
            process.env[key.trim()] = valueParts.join("=").trim().replace(/^["']|["']$/g, "");
        }
    });
}
const connectionString = process.env.DATABASE_URL;
const pool = new pg_1.Pool({ connectionString });
const adapter = new adapter_pg_1.PrismaPg(pool);
const prisma = new client_1.PrismaClient({ adapter });
const courseNames = [
    { name: "Full Stack Web Development", code: "FSWD101", fees: 50000 },
    { name: "Data Science & Machine Learning", code: "DSML201", fees: 60000 },
    { name: "Digital Marketing Mastery", code: "DMM301", fees: 35000 },
    { name: "UI/UX Design Bootcamp", code: "UIUX401", fees: 40000 },
    { name: "Python Programming", code: "PY501", fees: 30000 },
];
const firstNames = ["Rahul", "Priya", "Amit", "Sneha", "Vikram", "Anjali", "Rohan", "Pooja", "Arjun", "Kavya", "Sanjay", "Neha", "Karan", "Riya", "Aditya", "Meera", "Rajesh", "Divya", "Nikhil", "Shreya"];
const lastNames = ["Sharma", "Patel", "Kumar", "Singh", "Reddy", "Nair", "Gupta", "Verma", "Iyer", "Joshi", "Mehta", "Shah", "Desai", "Rao", "Pillai"];
// User's 4 specific sources
const sources = ["Direct", "Referral", "Social Media Poster", "Website"];
function getRandomItem(array) {
    return array[Math.floor(Math.random() * array.length)];
}
function getRandomPhone() {
    return `+91${Math.floor(7000000000 + Math.random() * 2999999999)}`;
}
function getRandomEmail(firstName, lastName) {
    const domains = ["gmail.com", "yahoo.com", "outlook.com", "hotmail.com"];
    return `${firstName.toLowerCase()}.${lastName.toLowerCase()}${Math.floor(Math.random() * 999)}@${getRandomItem(domains)}`;
}
// Generate dates from January 2026 (this year)
function getRandomDateFromJanuary() {
    const jan1 = new Date(2026, 0, 1); // January 1, 2026
    const today = new Date();
    const daysSinceJan1 = Math.floor((today.getTime() - jan1.getTime()) / (1000 * 60 * 60 * 24));
    const randomDays = Math.floor(Math.random() * daysSinceJan1);
    const date = new Date(jan1);
    date.setDate(date.getDate() + randomDays);
    return date;
}
async function main() {
    console.log("🌱 Starting fresh database seed...");
    // Get existing users first
    const existingUsers = await prisma.user.findMany();
    // Clear only leads, students, payments, courses - KEEP USERS
    console.log("🗑️  Clearing leads, students, payments, and courses...");
    await prisma.payment.deleteMany();
    await prisma.student.deleteMany();
    await prisma.leadActivity.deleteMany();
    await prisma.lead.deleteMany();
    await prisma.course.deleteMany();
    let admin, counselor, faculty, feeMarketing;
    // If no users exist, create them
    if (existingUsers.length === 0) {
        console.log("👤 Creating 4 users (1 per role)...");
        admin = await prisma.user.create({
            data: {
                username: "admin",
                name: "Admin User",
                email: "admin@eduflow.com",
                passwordHash: await bcryptjs_1.default.hash("admin123", 10),
                role: client_1.Role.ADMIN,
            },
        });
        counselor = await prisma.user.create({
            data: {
                username: "counselor",
                name: "Main Counselor",
                email: "counselor@eduflow.com",
                passwordHash: await bcryptjs_1.default.hash("counselor123", 10),
                role: client_1.Role.COUNSELOR,
            },
        });
        faculty = await prisma.user.create({
            data: {
                username: "faculty",
                name: "Main Faculty",
                email: "faculty@eduflow.com",
                passwordHash: await bcryptjs_1.default.hash("faculty123", 10),
                role: client_1.Role.FACULTY,
            },
        });
        feeMarketing = await prisma.user.create({
            data: {
                username: "feemarketing",
                name: "Fee Marketing Manager",
                email: "feemarketing@eduflow.com",
                passwordHash: await bcryptjs_1.default.hash("feemarketing123", 10),
                role: client_1.Role.FEEMARKETING,
            },
        });
    }
    else {
        console.log(`✅ Using existing ${existingUsers.length} users`);
        admin = existingUsers.find(u => u.role === client_1.Role.ADMIN) || existingUsers[0];
        counselor = existingUsers.find(u => u.role === client_1.Role.COUNSELOR);
        faculty = existingUsers.find(u => u.role === client_1.Role.FACULTY);
        feeMarketing = existingUsers.find(u => u.role === client_1.Role.FEEMARKETING);
    }
    // Create Courses
    console.log("📚 Creating 5 courses...");
    const courses = [];
    for (const courseData of courseNames) {
        const course = await prisma.course.create({
            data: {
                ...courseData,
                description: `Comprehensive ${courseData.name} course with hands-on projects`,
                facultyId: (faculty === null || faculty === void 0 ? void 0 : faculty.id) || null,
            },
        });
        courses.push(course);
    }
    // Create Leads with different statuses - FROM JANUARY 2026
    console.log("📋 Creating 125 leads from January 2026...");
    const statuses = [client_1.LeadStatus.NEW, client_1.LeadStatus.CONTACTED, client_1.LeadStatus.DEMO, client_1.LeadStatus.STUDENT, client_1.LeadStatus.LOST];
    const allLeads = [];
    for (const status of statuses) {
        console.log(`  Creating 25 ${status} leads...`);
        for (let i = 0; i < 25; i++) {
            const firstName = getRandomItem(firstNames);
            const lastName = getRandomItem(lastNames);
            const createdAt = getRandomDateFromJanuary();
            const lead = await prisma.lead.create({
                data: {
                    name: `${firstName} ${lastName}`,
                    email: getRandomEmail(firstName, lastName),
                    phone: getRandomPhone(),
                    source: getRandomItem(sources), // Only 4 sources now
                    status: status,
                    // NEW leads are NOT assigned to counselor
                    counselorId: status === client_1.LeadStatus.NEW ? null : (counselor === null || counselor === void 0 ? void 0 : counselor.id) || null,
                    interestedCourseId: getRandomItem(courses).id,
                    createdAt: createdAt,
                    // Only STUDENT status gets joinedAt
                    joinedAt: status === client_1.LeadStatus.STUDENT ? createdAt : null,
                },
            });
            allLeads.push(lead);
            // Add activity for each lead
            await prisma.leadActivity.create({
                data: {
                    leadId: lead.id,
                    type: "STATUS_CHANGE",
                    content: `Lead created with status: ${status}`,
                    creatorId: (counselor === null || counselor === void 0 ? void 0 : counselor.id) || (admin === null || admin === void 0 ? void 0 : admin.id),
                    timestamp: createdAt,
                },
            });
        }
    }
    // Create Students from STUDENT status leads
    console.log("🎓 Creating 25 students...");
    const studentLeads = allLeads.filter((l) => l.status === client_1.LeadStatus.STUDENT);
    for (const lead of studentLeads) {
        const course = courses.find((c) => c.id === lead.interestedCourseId) || courses[0];
        const student = await prisma.student.create({
            data: {
                leadId: lead.id,
                courseId: course.id,
                totalFee: course.fees,
                enrollmentDate: lead.joinedAt || new Date(),
            },
        });
        // Add some payments for students
        const numPayments = Math.floor(Math.random() * 3) + 1;
        const paymentAmount = course.fees / numPayments;
        for (let i = 0; i < numPayments; i++) {
            await prisma.payment.create({
                data: {
                    studentId: student.id,
                    amount: paymentAmount,
                    method: getRandomItem([client_1.PaymentMethod.CASH, client_1.PaymentMethod.UPI, client_1.PaymentMethod.BANK_TRANSFER]),
                    date: getRandomDateFromJanuary(),
                    receivedById: (feeMarketing === null || feeMarketing === void 0 ? void 0 : feeMarketing.id) || (admin === null || admin === void 0 ? void 0 : admin.id),
                    remarks: `Payment ${i + 1} of ${numPayments}`,
                },
            });
        }
    }
    const finalUsers = await prisma.user.findMany();
    console.log("✅ Seed completed successfully!");
    console.log(`
📊 Summary:
  - Users: ${finalUsers.length}
    • ADMIN: ${finalUsers.filter(u => u.role === client_1.Role.ADMIN).length}
    • COUNSELOR: ${finalUsers.filter(u => u.role === client_1.Role.COUNSELOR).length}
    • FACULTY: ${finalUsers.filter(u => u.role === client_1.Role.FACULTY).length}
    • FEEMARKETING: ${finalUsers.filter(u => u.role === client_1.Role.FEEMARKETING).length}
  - Courses: 5
  - Leads: 125 (from January 2026)
    • NEW: 25 (UNASSIGNED)
    • CONTACTED: 25 (assigned to counselor)
    • DEMO: 25 (assigned to counselor)
    • STUDENT: 25 (assigned to counselor)
    • LOST: 25 (assigned to counselor)
  - Students: 25
  - Payments: ~${studentLeads.length * 2}
  - Lead Sources: Google Ads, Facebook, Instagram, Referral (4 only)
  `);
}
main()
    .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
});
