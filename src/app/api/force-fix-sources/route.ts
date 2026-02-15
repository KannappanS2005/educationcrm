
import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
    try {
        // Fix WEBSITE -> Website
        const website = await db.lead.updateMany({
            where: { source: 'WEBSITE' },
            data: { source: 'Website' }
        })

        // Fix SOCIAL_MEDIA -> Social Media
        const social = await db.lead.updateMany({
            where: { source: 'SOCIAL_MEDIA' },
            data: { source: 'Social Media' }
        })

        // Fix REFERRAL -> Referral
        const referral = await db.lead.updateMany({
            where: { source: 'REFERRAL' },
            data: { source: 'Referral' }
        })

        // Fix EDUCATION_FAIR -> Poster (Just in case)
        const poster = await db.lead.updateMany({
            where: { source: 'EDUCATION_FAIR' },
            data: { source: 'Poster' }
        })

        // Get final stats
        const sources = await db.lead.groupBy({
            by: ['source'],
            _count: { source: true }
        })

        return NextResponse.json({
            success: true,
            updates: {
                website: website.count,
                social: social.count,
                referral: referral.count,
                poster: poster.count
            },
            finalSources: sources
        })
    } catch (error) {
        return NextResponse.json({ success: false, error: String(error) }, { status: 500 })
    }
}
