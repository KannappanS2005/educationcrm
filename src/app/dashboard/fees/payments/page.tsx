import { Metadata } from "next"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"
import { redirect } from "next/navigation"
import { PaymentsClient } from "@/components/fees/payments-client"

export const metadata: Metadata = {
    title: "Payments",
    description: "Manage student payments",
}

export default async function PaymentsPage() {
    const session = await getServerSession(authOptions)
    if (!session?.user || (session.user.role !== 'FEEMARKETING' && session.user.role !== 'ADMIN')) {
        redirect("/dashboard")
    }

    const payments = await db.payment.findMany({
        orderBy: { date: 'desc' },
        include: {
            student: {
                include: {
                    lead: {
                        select: {
                            name: true,
                            email: true
                        }
                    },
                    course: {
                        select: {
                            code: true
                        }
                    },
                    payments: {
                        select: {
                            amount: true
                        }
                    }
                }
            }
        }
    })

    return (
        <div className="flex-1 space-y-4 p-8 pt-6">
            <PaymentsClient payments={payments as any} />
        </div>
    )
}
