"use server"

import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"
import nodemailer from "nodemailer"

export async function sendBulkEmail(
    ids: string[],
    subject: string,
    message: string,
    link?: string
) {
    const session = await getServerSession(authOptions)
    if (!session?.user?.email) {
        return { success: false, error: "Unauthorized" }
    }

    // 1. Get recipients details
    // We try to find in students first, then leads
    const students = await db.student.findMany({
        where: { id: { in: ids } },
        include: { lead: true }
    })

    const leads = await db.lead.findMany({
        where: { id: { in: ids } }
    })

    const emails = [
        ...students.map(s => s.lead?.email),
        ...leads.map(l => l.email)
    ].filter(email => !!email && email.includes('@')) as string[]

    // Remove duplicates
    const uniqueEmails = [...new Set(emails)]

    if (uniqueEmails.length === 0) {
        return { success: false, error: "No recipients with email found" }
    }

    const recipients = uniqueEmails;

    if (recipients.length === 0) {
        return { success: false, error: "No recipients with email found" }
    }

    // 2. Setup Nodemailer
    const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
            user: "eduflow.demo@gmail.com", // Keeping demo email for now, user should change this
            pass: process.env.GMAIL_APP_PASSWORD // Expecting this env var
        }
    })

    // 3. Send Emails
    let successCount = 0;
    let failedCount = 0;

    for (const email of recipients) {
        try {
            await transporter.sendMail({
                from: '"EduFlow Faculty" <eduflow.demo@gmail.com>',
                to: email, // Send individually to avoid exposing other emails
                subject: subject,
                html: `
                    <div style="font-family: sans-serif; padding: 20px;">
                        <h2>${subject}</h2>
                        <p>${message.replace(/\n/g, '<br>')}</p>
                        ${link ? `<p><a href="${link}" style="background-color: #2563eb; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Join Meeting</a></p>` : ''}
                        <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;">
                        <p style="font-size: 12px; color: #666;">Sent via EduFlow</p>
                    </div>
                `
            })
            successCount++;
        } catch (error) {
            console.error(`Failed to send email to ${email}:`, error)
            failedCount++;
        }
    }

    return { success: true, count: successCount, failed: failedCount }
}
