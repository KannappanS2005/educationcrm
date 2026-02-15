// Actually perform the sync to test if it works now
const { PrismaClient } = require('@prisma/client');
const { Pool } = require('pg');
const { PrismaPg } = require('@prisma/adapter-pg');
const { google } = require('googleapis');
const path = require('path');

const connectionString = process.env.DATABASE_URL || 'postgresql://postgres:2005@localhost:5432/eduflowcrm?schema=public';
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

const SHEET_ID = '1KfkBdcpLPMDxNiJegtQtQH5KK2Ebfq_iOHW36VDDjmE';

// Import sync logic
async function fetchSheetRows(spreadsheetId) {
    const auth = new google.auth.GoogleAuth({
        keyFile: path.join(process.cwd(), "service-account.json"),
        scopes: ["https://www.googleapis.com/auth/spreadsheets.readonly"],
    });

    const sheets = google.sheets({ version: "v4", auth });
    const metadata = await sheets.spreadsheets.get({ spreadsheetId });
    const firstSheetName = metadata.data.sheets?.[0]?.properties?.title || "Sheet1";

    const response = await sheets.spreadsheets.values.get({
        spreadsheetId,
        range: `${firstSheetName}!A:Z`,
    });

    const rows = response.data.values;
    if (!rows || rows.length === 0) return [];

    // IMPORTANT: Trim header names
    const headers = rows[0].map(h => h.trim());
    const data = rows.slice(1);

    return data.map((row) => {
        const rowObject = {};
        headers.forEach((header, index) => {
            rowObject[header] = row[index] || "";
        });
        return rowObject;
    });
}

async function performSync() {
    try {
        console.log('🔄 Performing actual sync...\n');

        // Fetch rows
        const rows = await fetchSheetRows(SHEET_ID);
        console.log(`✅ Fetched ${rows.length} rows from Google Sheets\n`);

        // Show first row to verify headers are trimmed
        if (rows.length > 0) {
            console.log('📋 First row data:');
            console.log(JSON.stringify(rows[0], null, 2));
            console.log('');
        }

        // Count existing leads
        const beforeCount = await prisma.lead.count();
        console.log(`📊 Leads in database before sync: ${beforeCount}\n`);

        // Perform sync (simplified version)
        let added = 0;
        let duplicates = 0;
        let errors = 0;

        for (let i = 0; i < rows.length; i++) {
            const row = rows[i];
            try {
                if (!row["Phone Number"]) {
                    console.log(`⚠️  Row ${i + 1}: Missing phone number - SKIPPED`);
                    errors++;
                    continue;
                }

                const phone = row["Phone Number"].replace(/\D/g, '');
                const name = row.Name || "Unknown";
                const email = row.Email || undefined;
                const source = row.Source?.trim() || "Poster";

                // Check if exists
                const existing = await prisma.lead.findUnique({
                    where: { phone }
                });

                if (existing) {
                    console.log(`  ⏭️  Row ${i + 1}: ${name} - DUPLICATE`);
                    duplicates++;
                } else {
                    await prisma.lead.create({
                        data: {
                            name,
                            email,
                            phone,
                            source,
                            status: 'NEW'
                        }
                    });
                    console.log(`  ✅ Row ${i + 1}: ${name} - ADDED`);
                    added++;
                }
            } catch (error) {
                console.error(`  ❌ Row ${i + 1}: ERROR -`, error.message);
                errors++;
            }
        }

        const afterCount = await prisma.lead.count();

        console.log('\n📊 Sync Results:');
        console.log('='.repeat(60));
        console.log(`Total rows: ${rows.length}`);
        console.log(`Added: ${added}`);
        console.log(`Duplicates: ${duplicates}`);
        console.log(`Errors: ${errors}`);
        console.log(`\nLeads before: ${beforeCount}`);
        console.log(`Leads after: ${afterCount}`);
        console.log(`Difference: +${afterCount - beforeCount}`);

    } catch (error) {
        console.error('\n❌ Sync failed:', error.message);
        console.error(error);
    } finally {
        await prisma.$disconnect();
        await pool.end();
    }
}

performSync();
