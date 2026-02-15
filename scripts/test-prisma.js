
const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function main() {
    try {
        console.log("Checking for Message model...");
        if (prisma.message) {
            console.log("SUCCESS: prisma.message is defined.");
            const count = await prisma.message.count();
            console.log(`Current message count: ${count}`);
        } else {
            console.error("ERROR: prisma.message is UNDEFINED.");
        }
    } catch (e) {
        console.error("An error occurred:", e);
    } finally {
        await prisma.$disconnect();
    }
}

main();
