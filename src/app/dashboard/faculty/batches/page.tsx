import { Suspense } from "react"
import Link from "next/link"
import { getFacultyBatches } from "@/actions/batch"
import { AddBatchDialog } from "@/components/faculty/add-batch-dialog"
import { Users, BookOpen } from "lucide-react"
import { BatchCard } from "@/components/faculty/batch-card"

export default async function BatchesPage() {
    const batches = await getFacultyBatches()

    return (
        <div className="flex-1 space-y-8 p-8 pt-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl p-8 rounded-[2.5rem] border border-white/20 dark:border-slate-800/50 shadow-2xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 -mt-4 -mr-4 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-700" />

                <div>
                    <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-3">
                        <div className="p-2 bg-indigo-600 rounded-xl shadow-lg shadow-indigo-200 dark:shadow-none animate-bounce-slow">
                            <BookOpen className="w-6 h-6 text-white" />
                        </div>
                        My Batches
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400 mt-2 font-medium flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
                        Manage your active and completed training groups
                    </p>
                </div>

                <div className="flex items-center gap-4 relative z-10 w-full md:w-auto">
                    <AddBatchDialog />
                </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {batches.map((batch) => (
                    <BatchCard key={batch.id} batch={batch} />
                ))}

                {batches.length === 0 && (
                    <div className="col-span-full flex flex-col items-center justify-center p-20 border-2 border-dashed rounded-[3rem] bg-white/20 dark:bg-slate-900/20 border-slate-200 dark:border-slate-800 text-slate-400">
                        <Users className="h-16 w-16 mb-4 opacity-20" />
                        <p className="text-lg font-black uppercase tracking-widest italic opacity-50">No batches found</p>
                        <p className="text-xs font-bold mt-1">Create your first batch to get started.</p>
                    </div>
                )}
            </div>
        </div>
    )
}
