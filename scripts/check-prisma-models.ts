
import { db } from "../src/lib/db"

async function main() {
    console.log("Checking Prisma Client models...")

    // Use 'any' cast to bypass TS checks if the type system is also stale locally, 
    // but we are checking runtime existence.
    const testModel = (db as any).test

    if (testModel) {
        console.log("SUCCESS: db.test is defined!")
        // Try a simple count query to be sure
        try {
            const count = await testModel.count()
            console.log(`Successfully counted tests: ${count}`)
        } catch (e) {
            console.error("Error querying tests:", e)
        }
    } else {
        console.error("FAILURE: db.test is UNDEFINED!")
        // Inspect available properties
        const keys = Object.keys(db).filter(k => !k.startsWith('_') && !k.startsWith('$'))
        console.log("Available models on db instance:", keys)
    }
}

main()
