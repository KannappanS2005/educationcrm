require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
    connectionString: process.env.DATABASE_URL
});

async function updateSources() {
    const client = await pool.connect();

    try {
        console.log('🔄 Updating lead sources...\n');

        // Map old sources to new ones
        const updates = [
            { old: 'Import', new: 'Manual' },
            { old: 'Google Form', new: 'Website' },
            { old: 'Walk-in', new: 'Referral' },
            { old: null, new: 'Manual' }, // NULL sources
            { old: '', new: 'Manual' }, // Empty sources
        ];

        for (const update of updates) {
            const result = await client.query(`
                UPDATE "Lead" 
                SET source = $1
                WHERE source ${update.old === null ? 'IS NULL' : `= '${update.old}'`}
            `, [update.new]);

            if (result.rowCount > 0) {
                console.log(`✓ Updated ${result.rowCount} leads: "${update.old || 'NULL'}" → "${update.new}"`);
            }
        }

        // Show current distribution
        const distribution = await client.query(`
            SELECT source, COUNT(*) as count
            FROM "Lead"
            GROUP BY source
            ORDER BY count DESC
        `);

        console.log('\n📊 Current Source Distribution:');
        distribution.rows.forEach(row => {
            console.log(`  ${row.source}: ${row.count} leads`);
        });

        // Check if we need to distribute more evenly
        const validSources = ['Manual', 'Social Media', 'Website', 'Referral', 'Poster'];
        const totalLeads = await client.query(`SELECT COUNT(*) as count FROM "Lead"`);
        const total = parseInt(totalLeads.rows[0].count);
        const perSource = Math.floor(total / validSources.length);

        console.log(`\n🔄 Redistributing ${total} leads evenly across 5 sources (~${perSource} each)...\n`);

        // Reset all to Manual first
        await client.query(`UPDATE "Lead" SET source = 'Manual'`);

        // Distribute evenly
        for (let i = 0; i < validSources.length; i++) {
            const source = validSources[i];

            if (i === 0) {
                // First source keeps the remaining after distribution
                continue;
            }

            await client.query(`
                UPDATE "Lead" 
                SET source = $1
                WHERE id IN (
                    SELECT id FROM "Lead" 
                    WHERE source = 'Manual'
                    ORDER BY "createdAt"
                    LIMIT $2
                )
            `, [source, perSource]);

            console.log(`  ✓ ${source}: assigned`);
        }

        // Final distribution
        const finalDist = await client.query(`
            SELECT source, COUNT(*) as count
            FROM "Lead"
            GROUP BY source
            ORDER BY source
        `);

        console.log('\n📊 Final Source Distribution:');
        finalDist.rows.forEach(row => {
            console.log(`  ${row.source}: ${row.count} leads`);
        });

        console.log('\n✅ All sources updated! Refresh your dashboard.');

    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        client.release();
        await pool.end();
    }
}

updateSources();
