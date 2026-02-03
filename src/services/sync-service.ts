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

    // Cache courses for quick lookup by name/code
    const courses = await db.course.findMany();

    for (const row of rows) {
        result.total++;
        try {
            // 1. Normalize
            if (!row["Phone Number"]) {
                console.warn("Skipping row without phone:", row);
                result.errors++;
                continue;
            }

            const phone = normalizePhone(row["Phone Number"]);
            const email = row.Email ? normalizeEmail(row.Email) : undefined;
            const name = row.Name || "Unknown";
            const source = row.Source || "Import";

            // Match Course
            let courseId = undefined;
            if (row["Course Interest"]) {
                const match = courses.find(c =>
                    c.name.toLowerCase().includes(row["Course Interest"]!.toLowerCase()) ||
                    c.code.toLowerCase() === row["Course Interest"]!.toLowerCase()
                );
                if (match) courseId = match.id;
            }

            // 2. Check Existence
            const existingLead = await db.lead.findUnique({
                where: { phone },
                include: { activities: true }
            });

            if (existingLead) {
                // DUPLICATE: Log activity
                result.duplicates++;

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
                        joinedAt: new Date(), // Now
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
            }

        } catch (error) {
            console.error("Error syncing row:", row, error);
            result.errors++;
        }
    }

    return result;
}
