import { Metadata } from "next"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"
import { redirect } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { SimpleBarChart, SimplePieChart } from "@/components/dashboard/simple-charts"
import { LeadStatus } from "@prisma/client"

export const metadata: Metadata = {
    title: "Marketing Analytics",
    description: "Analyze lead sources and campaign performance",
}

export default async function MarketingPage() {
    const session = await getServerSession(authOptions)
    if (!session?.user || (session.user.role !== 'FEEMARKETING' && session.user.role !== 'ADMIN')) {
        redirect("/dashboard")
    }

    // Fetch Source Data
    const sourceData = await db.lead.groupBy({
        by: ['source'],
        _count: { id: true },
    })

    const sourceConversions = await db.lead.groupBy({
        by: ['source'],
        where: { status: LeadStatus.STUDENT },
        _count: { id: true },
    })

    const leadsBySource = sourceData.map(s => ({
        source: s.source,
        count: s._count.id,
        conversions: sourceConversions.find(sc => sc.source === s.source)?._count.id || 0
    })).sort((a, b) => b.count - a.count)

    return (
        <div className="flex-1 space-y-8 p-8 pt-6">
            <div>
                <h1 className="text-3xl font-bold">Marketing Analytics</h1>
                <p className="text-muted-foreground">Analyze lead sources and performance.</p>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
                <SimpleBarChart
                    data={leadsBySource.map((s) => ({
                        label: s.source,
                        value: s.count
                    }))}
                    title="Total Leads by Source"
                    valueLabel="leads"
                />
                <SimplePieChart
                    data={leadsBySource.map((s) => ({
                        label: s.source,
                        value: s.conversions,
                        color: `hsl(${Math.random() * 360}, 70%, 50%)`
                    }))}
                    title="Conversions by Source"
                />
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Source Performance Details</CardTitle>
                </CardHeader>
                <CardContent>
                    <table className="w-full">
                        <thead className="bg-gray-50 border-b">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Source</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Leads</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Converted</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Conversion Rate</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {leadsBySource.map((source) => (
                                <tr key={source.source} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 whitespace-nowrap font-medium">{source.source}</td>
                                    <td className="px-6 py-4 whitespace-nowrap">{source.count}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-green-600 font-medium">{source.conversions}</td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        {source.count > 0 ? Math.round((source.conversions / source.count) * 100) : 0}%
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </CardContent>
            </Card>
        </div>
    )
}
