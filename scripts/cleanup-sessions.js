const { Pool } = require('pg')
require('dotenv').config()

const pool = new Pool({
    connectionString: process.env.DATABASE_URL
})

async function main() {
    try {
        console.log("Cleaning up duplicate sessions...")

        // Find duplicates: same batchId, same day
        const query = `
            SELECT "batchId", date_trunc('day', date) as day, count(*) as count, array_agg(id) as ids
            FROM "BatchSession"
            GROUP BY "batchId", date_trunc('day', date)
            HAVING count(*) > 1
        `

        const res = await pool.query(query)
        console.log(`Found ${res.rows.length} duplicate groups.`)

        for (const row of res.rows) {
            console.log(`Processing dupes for Batch ${row.batchId} on ${row.day}`)
            // Keep the first one, delete the rest
            const ids = row.ids
            const keepId = ids[0]
            const deleteIds = ids.slice(1)

            console.log(`Keeping ${keepId}, deleting ${deleteIds.length} records...`)

            await pool.query('DELETE FROM "BatchSession" WHERE id = ANY($1)', [deleteIds])
        }

        console.log("Cleanup complete.")
    } catch (err) {
        console.error(err)
    } finally {
        await pool.end()
    }
}

main()
