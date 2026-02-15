
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
    console.log('Verifying Prisma Client...');

    // 1. Check if we can write to the field (Type check)
    // This will fail at compile time if types aren't updated, 
    // but since we are running via tsx/node, we want to see runtime behavior.

    try {
        // Just try to access the property definition if possible or run a dummy query
        // We'll try to find a lead and see if selecting nextFollowUp acts up?
        // actually, findMany with the new field is the direct test.

        const result = await prisma.lead.findFirst({
            where: {
                nextFollowUp: {
                    gte: new Date()
                }
            }
        });

        console.log('SUCCESS: Prisma Client accepted `nextFollowUp` in where clause.');
    } catch (e) {
        console.error('FAILURE: Prisma Client rejected `nextFollowUp`');
        console.error(e);
    } finally {
        await prisma.$disconnect();
    }
}

main();
