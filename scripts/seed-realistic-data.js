const { PrismaClient } = require('@prisma/client');
const { Pool } = require('pg');
const { PrismaPg } = require('@prisma/adapter-pg');

const connectionString = process.env.DATABASE_URL || 'postgresql://postgres:2005@localhost:5432/eduflowcrm?schema=public';
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

// South Indian Actors and Actresses
const southIndianNames = [
    // Tamil Actors/Actresses
    "Rajinikanth", "Kamal Haasan", "Vijay", "Ajith Kumar", "Suriya",
    "Dhanush", "Sivakarthikeyan", "Karthi", "Vikram", "Vishal",
    "Nayanthara", "Trisha Krishnan", "Samantha Ruth Prabhu", "Anushka Shetty", "Kajal Aggarwal",
    "Tamannaah Bhatia", "Shruti Haasan", "Keerthy Suresh", "Rashmika Mandanna", "Sai Pallavi",

    // Telugu Actors/Actresses
    "Mahesh Babu", "Prabhas", "Allu Arjun", "Jr NTR", "Ram Charan",
    "Chiranjeevi", "Nagarjuna", "Venkatesh", "Ravi Teja", "Nani",
    "Pooja Hegde", "Rakul Preet Singh", "Ileana D'Cruz", "Shriya Saran", "Genelia D'Souza",
    "Nitya Menen", "Priyamani", "Lavanya Tripathi", "Regina Cassandra", "Mehreen Pirzada",

    // Malayalam Actors/Actresses
    "Mohanlal", "Mammootty", "Dulquer Salmaan", "Prithviraj Sukumaran", "Fahadh Faasil",
    "Nivin Pauly", "Tovino Thomas", "Jayasurya", "Asif Ali", "Unni Mukundan",
    "Manju Warrier", "Parvathy Thiruvothu", "Nazriya Nazim", "Aishwarya Lekshmi", "Anna Ben",
    "Rima Kallingal", "Bhavana", "Kavya Madhavan", "Nayanthara", "Anupama Parameswaran",

    // Kannada Actors/Actresses
    "Yash", "Sudeep", "Puneeth Rajkumar", "Darshan", "Upendra",
    "Shiva Rajkumar", "Ganesh", "Rakshit Shetty", "Rishab Shetty", "Dhruva Sarja",
    "Radhika Pandit", "Ramya", "Rachita Ram", "Shanvi Srivastava", "Hariprriya",
    "Srinidhi Shetty", "Rukmini Vasanth", "Aditi Prabhudeva", "Sapthami Gowda", "Ashika Ranganath",

    // More Popular Names
    "Vijay Sethupathi", "Jayam Ravi", "Arya", "Jiiva", "Simbu",
    "Pawan Kalyan", "Sai Dharam Tej", "Varun Tej", "Sharwanand", "Naga Shaurya",
    "Prithviraj", "Kunchacko Boban", "Dileep", "Jayaram", "Suresh Gopi",
    "Rakshit", "Prajwal Devaraj", "Diganth", "Sriimurali", "Vijay Raghavendra",

    // Actresses
    "Aishwarya Rajesh", "Amala Paul", "Andrea Jeremiah", "Anjali", "Hansika Motwani",
    "Varalaxmi Sarathkumar", "Priya Anand", "Nivetha Thomas", "Nivetha Pethuraj", "Aathmika",
    "Sree Leela", "Krithi Shetty", "Shalini Pandey", "Malavika Mohanan", "Aditi Rao Hydari",
    "Sobhita Dhulipala", "Raashi Khanna", "Catherine Tresa", "Pranitha Subhash", "Nikki Galrani",
    "Poonam Bajwa", "Sridevi", "Jyothika", "Soundarya", "Simran",

    // Character Artists (also popular)
    "Prakash Raj", "Nassar", "Sathyaraj", "Raghuvaran", "Vivek",
    "Vadivelu", "Santhanam", "Brahmanandam", "Ali", "Vennela Kishore",
    "Ramya Krishnan", "Kushboo", "Meena", "Radha", "Suhasini Maniratnam",
    "Revathi", "Saranya Ponvannan", "Urvashi", "Kovai Sarala", "Rohini"
];

const sources = ["Direct", "Referral", "Social Media", "Poster", "Website"];
const statuses = ["NEW", "CONTACTED", "DEMO", "STUDENT", "LOST"];
const paymentMethods = ["CASH", "UPI", "BANK_TRANSFER", "CHEQUE"];

// Generate random date in January 2026
function randomDateInJanuary() {
    const day = Math.floor(Math.random() * 31) + 1;
    return new Date(2026, 0, day); // Month 0 = January
}

// Generate random phone number
function randomPhone() {
    return `+91${Math.floor(Math.random() * 9000000000) + 1000000000}`;
}

// Generate email from name
function generateEmail(name) {
    const cleanName = name.toLowerCase().replace(/\s+/g, '.');
    const domains = ['gmail.com', 'yahoo.com', 'outlook.com', 'hotmail.com'];
    const domain = domains[Math.floor(Math.random() * domains.length)];
    return `${cleanName}${Math.floor(Math.random() * 999)}@${domain}`;
}

async function seed() {
    try {
        console.log('🌱 Starting seed process...\n');

        // Get courses and users
        const courses = await prisma.course.findMany();
        const users = await prisma.user.findMany({ where: { role: { in: ['ADMIN', 'COUNSELOR', 'FEEMARKETING'] } } });

        if (courses.length === 0) {
            console.log('❌ No courses found. Please create courses first.');
            return;
        }

        if (users.length === 0) {
            console.log('❌ No users found. Please create users first.');
            return;
        }

        console.log(`✅ Found ${courses.length} courses and ${users.length} users\n`);

        // Shuffle names to get random selection
        const shuffledNames = [...southIndianNames].sort(() => Math.random() - 0.5);
        const selectedNames = shuffledNames.slice(0, 150);

        let stats = {
            NEW: 0,
            CONTACTED: 0,
            DEMO: 0,
            STUDENT: 0,
            LOST: 0,
            fullyPaid: 0,
            partialPaid: 0,
            pending: 0
        };

        for (let i = 0; i < selectedNames.length; i++) {
            const name = selectedNames[i];
            const phone = randomPhone();
            const email = generateEmail(name);
            const source = sources[Math.floor(Math.random() * sources.length)];
            const status = statuses[Math.floor(Math.random() * statuses.length)];
            const createdAt = randomDateInJanuary();
            const course = courses[Math.floor(Math.random() * courses.length)];
            const counselor = users[Math.floor(Math.random() * users.length)];

            stats[status]++;

            // Create lead
            const lead = await prisma.lead.create({
                data: {
                    name,
                    phone,
                    email,
                    source,
                    status,
                    createdAt,
                    counselorId: counselor.id,
                    interestedCourseId: course.id,
                }
            });

            // If status is STUDENT, create student record with payments
            if (status === 'STUDENT') {
                const totalFee = course.fees;
                const enrollmentDate = new Date(createdAt.getTime() + Math.random() * 10 * 24 * 60 * 60 * 1000); // 0-10 days after lead created

                const student = await prisma.student.create({
                    data: {
                        leadId: lead.id,
                        courseId: course.id,
                        totalFee,
                        enrollmentDate
                    }
                });

                // Determine payment scenario: 33% fully paid, 33% partial, 33% pending
                const scenario = Math.random();

                if (scenario < 0.33) {
                    // Fully Paid - pay in 2-3 installments
                    const numPayments = Math.floor(Math.random() * 2) + 2; // 2 or 3 payments
                    let remaining = totalFee;

                    for (let p = 0; p < numPayments; p++) {
                        const isLast = p === numPayments - 1;
                        const amount = isLast ? remaining : Math.floor(remaining / (numPayments - p));
                        remaining -= amount;

                        const paymentDate = new Date(enrollmentDate.getTime() + p * 15 * 24 * 60 * 60 * 1000); // Every 15 days
                        const feeUser = users.find(u => u.role === 'FEEMARKETING' || u.role === 'ADMIN') || users[0];

                        await prisma.payment.create({
                            data: {
                                studentId: student.id,
                                amount,
                                method: paymentMethods[Math.floor(Math.random() * paymentMethods.length)],
                                remarks: `Payment ${p + 1}/${numPayments}`,
                                receivedById: feeUser.id,
                                date: paymentDate
                            }
                        });
                    }
                    stats.fullyPaid++;
                } else if (scenario < 0.66) {
                    // Partial Payment - 30-70% paid
                    const percentPaid = 0.3 + Math.random() * 0.4; // 30-70%
                    const amountPaid = Math.floor(totalFee * percentPaid);
                    const numPayments = Math.floor(Math.random() * 2) + 1; // 1 or 2 payments
                    let remaining = amountPaid;

                    for (let p = 0; p < numPayments; p++) {
                        const isLast = p === numPayments - 1;
                        const amount = isLast ? remaining : Math.floor(remaining / (numPayments - p));
                        remaining -= amount;

                        const paymentDate = new Date(enrollmentDate.getTime() + p * 10 * 24 * 60 * 60 * 1000);
                        const feeUser = users.find(u => u.role === 'FEEMARKETING' || u.role === 'ADMIN') || users[0];

                        await prisma.payment.create({
                            data: {
                                studentId: student.id,
                                amount,
                                method: paymentMethods[Math.floor(Math.random() * paymentMethods.length)],
                                remarks: `Installment ${p + 1}`,
                                receivedById: feeUser.id,
                                date: paymentDate
                            }
                        });
                    }
                    stats.partialPaid++;
                } else {
                    // Pending - no payments yet
                    stats.pending++;
                }
            }

            if ((i + 1) % 30 === 0) {
                console.log(`✅ Created ${i + 1}/150 leads...`);
            }
        }

        console.log('\n✨ Seed completed successfully!\n');
        console.log('📊 Statistics:');
        console.log('================');
        console.log(`Total Leads: 150`);
        console.log(`\nBy Status:`);
        console.log(`  NEW: ${stats.NEW}`);
        console.log(`  CONTACTED: ${stats.CONTACTED}`);
        console.log(`  DEMO: ${stats.DEMO}`);
        console.log(`  STUDENT: ${stats.STUDENT}`);
        console.log(`  LOST: ${stats.LOST}`);
        console.log(`\nPayment Status (Students only):`);
        console.log(`  Fully Paid: ${stats.fullyPaid}`);
        console.log(`  Partial Payment: ${stats.partialPaid}`);
        console.log(`  Pending: ${stats.pending}`);

    } catch (error) {
        console.error('❌ Error during seed:', error);
    } finally {
        await prisma.$disconnect();
        await pool.end();
    }
}

seed();
