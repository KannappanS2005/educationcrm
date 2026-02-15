import { Metadata } from "next"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Download, FileText } from "lucide-react"
import { getReportLogs } from "@/actions/marketing"
import { SavedReportsList } from "@/components/fees/saved-reports-list"


export const metadata: Metadata = {
    title: "Reports",
    description: "Financial and operational reports",
}

export default async function ReportsPage() {
    const session = await getServerSession(authOptions)
    if (!session?.user || (session.user.role !== 'FEEMARKETING' && session.user.role !== 'ADMIN')) {
        redirect("/dashboard")
    }

    return (
        <div className="flex-1 space-y-8 p-8 pt-6">
            <div>
                <h1 className="text-3xl font-bold">Reports</h1>
                <p className="text-muted-foreground">Download financial and operational reports.</p>
            </div>



            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {/* Saved Reports Section */}
                <Card className="hover:shadow-lg transition-shadow col-span-full border-l-4 border-l-orange-500">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <FileText className="w-5 h-5 text-orange-500" />
                            Saved Reports History
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            <SavedReportsList logs={(await getReportLogs()).data || []} />
                        </div>
                    </CardContent>
                </Card>


            </div>
        </div>
    )
}
