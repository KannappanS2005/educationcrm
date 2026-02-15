import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { getUserWorkDetails } from "@/actions/user"
import { Loader2, Users, GraduationCap, Phone, Clock, DollarSign } from "lucide-react"
import { Role } from "@prisma/client"
import { Badge } from "@/components/ui/badge"

interface UserWorkDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    user: any
}

export function UserWorkDialog({ open, onOpenChange, user }: UserWorkDialogProps) {
    const [loading, setLoading] = useState(false)
    const [data, setData] = useState<any>(null)

    useEffect(() => {
        if (open && user) {
            const fetchData = async () => {
                setLoading(true)
                try {
                    const result = await getUserWorkDetails(user.id, user.role)
                    if (result.success) {
                        setData(result)
                    }
                } catch (error) {
                    console.error("Failed to fetch work details:", error)
                } finally {
                    setLoading(false)
                }
            }
            fetchData()
        }
    }, [open, user])

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'NEW': return 'bg-blue-100 text-blue-800'
            case 'CONTACTED': return 'bg-yellow-100 text-yellow-800'
            case 'DEMO': return 'bg-purple-100 text-purple-800'
            case 'STUDENT': return 'bg-green-100 text-green-800'
            case 'LOST': return 'bg-red-100 text-red-800'
            default: return 'bg-gray-100 text-gray-800'
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto bg-white">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        {user?.role === Role.COUNSELOR && <Users className="h-5 w-5 text-blue-500" />}
                        {user?.role === Role.FACULTY && <GraduationCap className="h-5 w-5 text-purple-500" />}
                        {user?.role === Role.FEEMARKETING && <DollarSign className="h-5 w-5 text-green-500" />}
                        Work Details: {user?.name}
                    </DialogTitle>
                </DialogHeader>

                {loading ? (
                    <div className="flex justify-center py-8">
                        <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
                    </div>
                ) : (
                    <div className="grid grid-cols-2 gap-4">
                        {user?.role === Role.COUNSELOR && data?.stats && (
                            <>
                                <div className="p-4 bg-blue-50 rounded-lg border border-blue-100">
                                    <div className="text-sm text-blue-600 font-medium">Total Leads</div>
                                    <div className="text-2xl font-bold text-blue-900 mt-1">{data.stats.totalLeads}</div>
                                </div>
                                <div className="p-4 bg-green-50 rounded-lg border border-green-100">
                                    <div className="text-sm text-green-600 font-medium">Converted</div>
                                    <div className="text-2xl font-bold text-green-900 mt-1">{data.stats.convertedStudents}</div>
                                    <div className="text-xs text-green-600 mt-1">{data.stats.conversionRate}% Rate</div>
                                </div>
                                <div className="p-4 bg-purple-50 rounded-lg border border-purple-100">
                                    <div className="text-sm text-purple-600 font-medium">New This Month</div>
                                    <div className="text-2xl font-bold text-purple-900 mt-1">{data.stats.joinedThisMonth}</div>
                                </div>
                                <div className="p-4 bg-orange-50 rounded-lg border border-orange-100">
                                    <div className="text-sm text-orange-600 font-medium">Top Source</div>
                                    <div className="text-2xl font-bold text-orange-900 mt-1 truncate" title={data.stats.topSource}>
                                        {data.stats.topSource}
                                    </div>
                                </div>
                            </>
                        )}

                        {user?.role === Role.FACULTY && data?.stats && (
                            <>
                                <div className="p-4 bg-indigo-50 rounded-lg border border-indigo-100">
                                    <div className="text-sm text-indigo-600 font-medium">Total Students</div>
                                    <div className="text-2xl font-bold text-indigo-900 mt-1">{data.stats.totalStudents}</div>
                                </div>
                                <div className="p-4 bg-cyan-50 rounded-lg border border-cyan-100">
                                    <div className="text-sm text-cyan-600 font-medium">Active Courses</div>
                                    <div className="text-2xl font-bold text-cyan-900 mt-1">{data.stats.activeCourses}</div>
                                </div>
                                <div className="p-4 bg-pink-50 rounded-lg border border-pink-100 col-span-2">
                                    <div className="text-sm text-pink-600 font-medium">Demos Conducted</div>
                                    <div className="text-2xl font-bold text-pink-900 mt-1">{data.stats.demosConducted}</div>
                                </div>
                            </>
                        )}

                        {user?.role === Role.FEEMARKETING && data?.stats && (
                            <>
                                <div className="p-4 bg-emerald-50 rounded-lg border border-emerald-100 col-span-2">
                                    <div className="text-sm text-emerald-600 font-medium">Revenue (This Month)</div>
                                    <div className="text-3xl font-bold text-emerald-900 mt-1">₹{(data.stats.revenueThisMonth || 0).toLocaleString()}</div>
                                </div>
                                <div className="p-4 bg-teal-50 rounded-lg border border-teal-100">
                                    <div className="text-sm text-teal-600 font-medium">Transactions</div>
                                    <div className="text-2xl font-bold text-teal-900 mt-1">{data.stats.transactionsThisMonth}</div>
                                    <div className="text-xs text-teal-600 mt-1">This Month</div>
                                </div>
                                <div className="p-4 bg-amber-50 rounded-lg border border-amber-100">
                                    <div className="text-sm text-amber-600 font-medium">Total Paid Students</div>
                                    <div className="text-2xl font-bold text-amber-900 mt-1">{data.stats.totalPaidStudents}</div>
                                </div>
                            </>
                        )}

                        {data?.stats === undefined && !loading && (
                            <div className="col-span-2 text-center py-8 text-gray-500">
                                No detailed work metrics available.
                            </div>
                        )}
                    </div>
                )}
            </DialogContent>
        </Dialog>
    )
}
