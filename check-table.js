require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
    connectionString: process.env.DATABASE_URL
});

async function checkTable() {
    const client = await pool.connect();

    try {
        // Get table structure
        const structure = await client.query(`
            SELECT 
                a.attname as column_name,
                pg_catalog.format_type(a.atttypid, a.atttypmod) as data_type,
                a.attnotnull as not_null
            FROM pg_catalog.pg_attribute a
            WHERE a.attrelid = '"User"'::regclass
            AND a.attnum > 0
            AND NOT a.attisdropped
            ORDER BY a.attnum
        `);

        console.log('📋 User Table Structure:');
        console.log('='.repeat(60));
        structure.rows.forEach(col => {
            console.log(`${col.column_name.padEnd(20)} | ${col.data_type.padEnd(20)} | ${col.not_null ? 'NOT NULL' : 'NULL'}`);
        });

        // Get all constraints
        const constraints = await client.query(`
            SELECT 
                conname,
                contype,
                pg_get_constraintdef(oid) as definition
            FROM pg_constraint
            WHERE conrelid = '"User"'::regclass
        `);

        console.log('\n🔒 Constraints:');
        console.log('='.repeat(80));
        constraints.rows.forEach(c => {
            const type = {
                'p': 'PRIMARY KEY',
                'u': 'UNIQUE',
                'f': 'FOREIGN KEY',
                'c': 'CHECK'
            }[c.contype] || c.contype;
            console.log(`${c.conname.padEnd(40)} | ${type}`);
            console.log(`  ${c.definition}`);
        });

        // Get all indexes
        const indexes = await client.query(`
            SELECT indexname, indexdef
            FROM pg_indexes
            WHERE tablename = 'User'
        `);

        console.log('\n📑 Indexes:');
        console.log('='.repeat(80));
        indexes.rows.forEach(idx => {
            console.log(`${idx.indexname}`);
            console.log(`  ${idx.indexdef}`);
        });

    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        client.release();
        await pool.end();
    }
}

checkTable();
