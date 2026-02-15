const { Pool } = require('pg')
require('dotenv').config()

const pool = new Pool({
    connectionString: process.env.DATABASE_URL
})

async function main() {
    try {
        console.log("Querying BatchSessions...")
        const res = await pool.query(`
            SELECT bs.id, bs.date, bs."batchId", b.name as batch_name, b."facultyId" as batch_faculty, b."courseId", c."facultyId" as course_faculty
            FROM "BatchSession" bs
            JOIN "Batch" b ON bs."batchId" = b.id
            JOIN "Course" c ON b."courseId" = c.id
            ORDER BY bs.date DESC
            LIMIT 5
        `)

        console.log("Sessions found:", res.rows.length)
        res.rows.forEach(r => {
            console.log('---')
            console.log(`Session: ${r.id}`)
            console.log(`Date: ${r.date}`)
            console.log(`Batch: ${r.batch_name} (ID: ${r.batchId})`)
            console.log(`Batch Faculty: ${r.batch_faculty}`)
            console.log(`Course Faculty: ${r.course_faculty}`)
        })
    } catch (err) {
        console.error(err)
    } finally {
        await pool.end()
    }
}

main()
