import { db } from "@/lib/db";
import { normalizeEmail, normalizePhone } from "@/lib/normalization";
import { LeadStatus } from "@prisma/client";

export type SheetRow = {
    Timestamp?: string;
    Name: string;
    Email?: string;
    "Phone Number": string;
    "Course Interest"?: string;
    Source?: string;
    [key: string]: any;
};

export type SyncResult = {
    total: number;
    added: number;
    duplicates: number;
    errors: number;
};

export async function syncLeads(rows: SheetRow[], performedByUserId?: string): Promise<SyncResult> {
    const result: SyncResult = { total: 0, added: 0, duplicates: 0, errors: 0 };

    console.log(`🔄 Starting sync with ${rows.length} rows...`);

    // Cache courses for quick lookup by name/code
    const courses = await db.course.findMany();
    console.log(`📚 Found ${courses.length} courses in database`);

    for (const row of rows) {
        result.total++;
        try {
            // 1. Normalize
            if (!row["Phone Number"]) {
                console.warn(`⚠️  Row ${result.total}: Skipping - missing phone number`, row);
                result.errors++;
                continue;
            }

            const phone = normalizePhone(row["Phone Number"]);
            const email = row.Email ? normalizeEmail(row.Email) : undefined;
            const name = row.Name || "Unknown";

            // Map source - if null or empty, default to "Poster"
            let source = row.Source?.trim() || "Poster";
            // Normalize source names to match approved list: Referral, Poster, Social Media, Website, Direct
            const sourceMap: Record<string, string> = {
                "social media": "Social Media",
                "socialmedia": "Social Media",
                "facebook": "Social Media",
                "instagram": "Social Media",
                "website": "Website",
                "google ads": "Website",
                "googleads": "Website",
                "poster": "Poster",
                "referral": "Referral",
                "direct": "Direct",
                "manual": "Direct"
            };
            const normalizedSource = sourceMap[source.toLowerCase()];
            if (normalizedSource) {
                source = normalizedSource;
            }

            console.log(`📝 Row ${result.total}: ${name} | ${phone} | ${source}`);

            // Match Course - map Google Sheets course names to database courses
            let courseId = undefined;
            if (row["Course Interest"]) {
                const courseInterest = row["Course Interest"].trim();

                // Course name mapping for common variations
                const courseMap: Record<string, string[]> = {
                    "Full Stack": ["full stack", "fullstack", "full-stack", "full stack development"],
                    "Data Science": ["data science", "datascience", "data-science", "ds"],
                    "Java": ["java", "java programming", "core java"],
                    "Graphical Design": ["graphical design", "graphic design", "graphics", "design"]
                };

                // Try exact match first (case-insensitive)
                let match = courses.find(c =>
                    c.name.toLowerCase() === courseInterest.toLowerCase() ||
                    c.code.toLowerCase() === courseInterest.toLowerCase()
                );

                // Try mapped variations
                if (!match) {
                    for (const [courseName, variations] of Object.entries(courseMap)) {
                        if (variations.some(v => courseInterest.toLowerCase().includes(v))) {
                            match = courses.find(c => c.name === courseName);
                            if (match) break;
                        }
                    }
                }

                // If still no match, try partial match
                if (!match) {
                    match = courses.find(c =>
                        c.name.toLowerCase().includes(courseInterest.toLowerCase()) ||
                        courseInterest.toLowerCase().includes(c.name.toLowerCase())
                    );
                }

                if (match) {
                    courseId = match.id;
                    console.log(`  ✓ Course matched: "${courseInterest}" → ${match.name}`);
                } else {
                    console.log(`  ⚠️  Course not matched: "${courseInterest}"`);
                }
            }

            // 2. Check Existence
            const existingLead = await db.lead.findUnique({
                where: { phone },
                include: { activities: true }
            });

            if (existingLead) {
                // DUPLICATE: Log activity
                result.duplicates++;
                console.log(`  ⏭️  Duplicate: Lead already exists`);

                await db.leadActivity.create({
                    data: {
                        leadId: existingLead.id,
                        type: "SYNC_LOG",
                        content: `Duplicate sync attempt from ${source}. Data: ${JSON.stringify(row)}`,
                        creatorId: performedByUserId
                    }
                });

            } else {
                // NEW: Insert
                await db.lead.create({
                    data: {
                        name,
                        email,
                        phone,
                        source,
                        status: LeadStatus.NEW, // Always NEW for inserts
                        interestedCourseId: courseId,
                        // joinedAt should NOT be set for NEW leads - only when they become STUDENT
                        activities: {
                            create: {
                                type: "STATUS_CHANGE",
                                content: "Lead created via Sync Service",
                                creatorId: performedByUserId
                            }
                        }
                    }
                });
                result.added++;
                console.log(`  ✅ Added new lead`);
            }

        } catch (error) {
            console.error(`❌ Error syncing row ${result.total}:`, row, error);
            result.errors++;
        }
    }

    console.log(`\n📊 Sync complete:`);
    console.log(`   Total: ${result.total}`);
    console.log(`   Added: ${result.added}`);
    console.log(`   Duplicates: ${result.duplicates}`);
    console.log(`   Errors: ${result.errors}`);

    return result;
}
