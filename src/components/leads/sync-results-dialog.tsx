"use client"

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { CheckCircle2 } from "lucide-react"

interface SyncResultsDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    results: {
        added: number
        duplicates: number
        total: number
    } | null
}

export function SyncResultsDialog({ open, onOpenChange, results }: SyncResultsDialogProps) {
    if (!results) return null

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-green-600">
                        <CheckCircle2 className="w-6 h-6" />
                        Sync Completed Successfully
                    </DialogTitle>
                </DialogHeader>

                <div className="space-y-4 py-4">
                    <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                        <h3 className="font-semibold text-sm text-gray-700">📊 Results:</h3>
                        <div className="space-y-1 text-sm">
                            <p className="flex items-center gap-2">
                                <span className="text-green-600 font-semibold">✓</span>
                                <span><strong>{results.added}</strong> new leads added</span>
                            </p>
                            {results.duplicates > 0 && (
                                <p className="flex items-center gap-2">
                                    <span className="text-gray-500">•</span>
                                    <span className="text-gray-600">{results.duplicates} duplicates ignored</span>
                                </p>
                            )}
                        </div>
                    </div>

                    <button
                        onClick={() => onOpenChange(false)}
                        className="w-full px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
                    >
                        Close
                    </button>
                </div>
            </DialogContent>
        </Dialog>
    )
}
