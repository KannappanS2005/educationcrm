// Test Google Sheets sync without running the full app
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

async function testGoogleSheetsSync() {
    try {
        console.log('🔍 Testing Google Sheets Sync...\n');
        console.log(`📄 Sheet ID: ${SHEET_ID}\n`);

        // 1. Test Google Sheets API
        console.log('Step 1: Testing Google Sheets API connection...');
        const auth = new google.auth.GoogleAuth({
            keyFile: path.join(process.cwd(), "service-account.json"),
            scopes: ["https://www.googleapis.com/auth/spreadsheets.readonly"],
        });

        const sheets = google.sheets({ version: "v4", auth });

        // Get sheet metadata
        const metadata = await sheets.spreadsheets.get({ spreadsheetId: SHEET_ID });
        const firstSheetName = metadata.data.sheets?.[0]?.properties?.title || "Sheet1";
        console.log(`✅ Connected to sheet: "${firstSheetName}"\n`);

        // 2. Fetch data
        console.log('Step 2: Fetching data from Google Sheets...');
        const response = await sheets.spreadsheets.values.get({
            spreadsheetId: SHEET_ID,
            range: `${firstSheetName}!A:Z`,
        });

        const rows = response.data.values;
        if (!rows || rows.length === 0) {
            console.log('❌ No data found in sheet!\n');
            return;
        }

        const headers = rows[0];
        const data = rows.slice(1);

        console.log(`✅ Found ${data.length} rows\n`);
        console.log(`📋 Headers: ${headers.join(' | ')}\n`);

        // 3. Show sample data
        console.log('Step 3: Sample data (first 3 rows):\n');
        data.slice(0, 3).forEach((row, idx) => {
            console.log(`Row ${idx + 1}:`);
            headers.forEach((header, i) => {
                console.log(`  ${header}: ${row[i] || '(empty)'}`);
            });
            console.log('');
        });

        // 4. Validate required columns
        console.log('Step 4: Validating required columns...');
        const requiredColumns = ['Name', 'Phone Number'];
        const missingColumns = requiredColumns.filter(col => !headers.includes(col));

        if (missingColumns.length > 0) {
            console.log(`❌ Missing required columns: ${missingColumns.join(', ')}\n`);
            return;
        }
        console.log('✅ All required columns present\n');

        // 5. Check for data issues
        console.log('Step 5: Checking for data issues...');
        let issuesFound = 0;
        data.forEach((row, idx) => {
            const rowData = {};
            headers.forEach((header, i) => {
                rowData[header] = row[i] || '';
            });

            if (!rowData['Phone Number']) {
                console.log(`  ⚠️  Row ${idx + 2}: Missing phone number`);
                issuesFound++;
            }
            if (!rowData['Name']) {
                console.log(`  ⚠️  Row ${idx + 2}: Missing name`);
                issuesFound++;
            }
        });

        if (issuesFound === 0) {
            console.log('✅ No data issues found\n');
        } else {
            console.log(`\n⚠️  Found ${issuesFound} data issues\n`);
        }

        // 6. Check database courses
        console.log('Step 6: Checking database courses...');
        const courses = await prisma.course.findMany();
        console.log(`✅ Found ${courses.length} courses in database:`);
        courses.forEach(c => {
            console.log(`  - ${c.name} (${c.code})`);
        });
        console.log('');

        // 7. Summary
        console.log('📊 Summary:');
        console.log('='.repeat(60));
        console.log(`✅ Google Sheets API: Working`);
        console.log(`✅ Sheet accessible: Yes`);
        console.log(`✅ Rows found: ${data.length}`);
        console.log(`✅ Required columns: Present`);
        console.log(`✅ Database courses: ${courses.length}`);
        console.log('');
        console.log('💡 Next step: Run sync from the application UI');
        console.log('   or call POST /api/sync endpoint');

    } catch (error) {
        console.error('\n❌ Error:', error.message);
        console.error('\n🔧 Full error:', error);
    } finally {
        await prisma.$disconnect();
        await pool.end();
    }
}

testGoogleSheetsSync();
