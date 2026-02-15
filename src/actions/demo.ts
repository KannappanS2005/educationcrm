"use server"

import { db } from "@/lib/db"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { revalidatePath } from "next/cache"
import { sendEmail } from "@/lib/email"

export async function assignLeadsToDemo(
    leadIds: string[],
    facultyId: string | undefined,
    demoDate: Date,
    demoTime: string
) {
    const session = await getServerSession(authOptions)
    if (!session?.user?.email) return { success: false, error: "Unauthorized" }

    try {
        if (leadIds.length === 0) return { success: false, error: "No leads selected" }

        // Find existing demo batch for this faculty and date/time or create new one
        // Constraint: One demo batch per faculty per timeslot? Or just group them?
        // Let's create a naming convention: "Demo - [Date] [Time]"

        const leads = await db.lead.findMany({
            where: { id: { in: leadIds } },
            include: { interestedCourse: true }
        })

        if (leads.length === 0) return { success: false, error: "No leads found for the given IDs" }

        // Group leads by (CourseId + FacultyId) to create minimal batches
        // If facultyId is provided, use it. If not, use lead.interestedCourse.facultyId
        // If neither, we can't assign (error?).

        const batchesToCreate: Record<string, {
            courseId: string,
            facultyId: string,
            leadIds: string[]
        }> = {}

        for (const lead of leads) {
            if (!lead.interestedCourseId) {
                console.warn(`Lead ${lead.name} (ID: ${lead.id}) does not have an interested course. Skipping.`)
                continue // Skip if no course
            }

            const targetFacultyId = facultyId || lead.interestedCourse?.facultyId

            if (!targetFacultyId) {
                console.warn(`No faculty found for lead ${lead.name} (Course: ${lead.interestedCourse?.name}). Skipping.`)
                continue // Skip or error? For now skip.
            }

            const key = `${lead.interestedCourseId}-${targetFacultyId}`

            if (!batchesToCreate[key]) {
                batchesToCreate[key] = {
                    courseId: lead.interestedCourseId,
                    facultyId: targetFacultyId,
                    leadIds: []
                }
            }
            batchesToCreate[key].leadIds.push(lead.id)
        }

        // If no batches could be created (e.g., all leads skipped), return early.
        if (Object.keys(batchesToCreate).length === 0) {
            return { success: false, error: "No valid leads found to create demo batches." }
        }

        const dateStr = demoDate.toLocaleDateString('en-GB') // DD/MM/YYYY format or similar
        const time = demoTime // e.g. "10:00 AM"

        const results = []

        // Process each group
        for (const key in batchesToCreate) {
            const group = batchesToCreate[key]

            // 1. Find or Create Batch
            const batchName = `Demo - ${dateStr} - ${time}`

            let batch = await db.batch.findFirst({
                where: {
                    name: batchName,
                    courseId: group.courseId,
                    type: "DEMO",
                    facultyId: group.facultyId
                }
            })

            if (!batch) {
                batch = await db.batch.create({
                    data: {
                        name: batchName,
                        type: "DEMO",
                        courseId: group.courseId,
                        startDate: demoDate,
                        facultyId: group.facultyId
                    }
                })
            }

            // 2. Assign Leads to this Batch
            await db.lead.updateMany({
                where: { id: { in: group.leadIds } },
                data: {
                    demoBatchId: batch.id,
                    status: "DEMO" // Ensure status is updated
                }
            })

            // 3. Create Activity Log
            if (session?.user?.id) {
                await db.leadActivity.createMany({
                    data: group.leadIds.map(leadId => ({
                        leadId,
                        type: "DEMO_SCHEDULED",
                        content: `Scheduled for demo on ${dateStr} at ${time}`,
                        creatorId: session.user.id
                    }))
                })
            }

            // 4. Send Email Implementation
            const groupLeads = leads.filter(l => group.leadIds.includes(l.id))
            const groupFaculty = await db.user.findUnique({ where: { id: group.facultyId }, select: { name: true, email: true } })

            // Get course name from one of the leads in the group
            const firstLeadInGroup = groupLeads[0]
            const courseName = firstLeadInGroup?.interestedCourse?.name || "Course"

            const emailPromises = groupLeads.map(lead => {
                if (lead.email) {
                    const subject = `Demo Session Scheduled: ${courseName}`
                    const content = `
                        <div style="font-family: sans-serif; padding: 20px;">
                            <h2>Demo Session Invitation</h2>
                            <p>Hi ${lead.name},</p>
                            <p>A demo session for <strong>${courseName}</strong> has been scheduled.</p>
                            <p><strong>Date:</strong> ${dateStr}</p>
                            <p><strong>Time:</strong> ${time}</p>
                            <p><strong>Faculty:</strong> ${groupFaculty?.name || 'Assigned Faculty'}</p>
                            <br/>
                            <p>Please make sure to join on time!</p>
                            <p>Best regards,<br/>EduFlow Team</p>
                        </div>
                    `
                    return sendEmail(lead.email, subject, content)
                }
                return Promise.resolve()
            })

            await Promise.all(emailPromises)

            results.push(batch.id)
        }

        revalidatePath("/dashboard/counselor/demos")
        revalidatePath("/dashboard/faculty/attendance")

        return { success: true, count: results.length }

    } catch (error) {
        console.error("Assign Demo Error:", error)
        return { success: false, error: "Failed to assign demo" }
    }
}
