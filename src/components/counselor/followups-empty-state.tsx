
import { Card, CardContent } from "@/components/ui/card"
import { CheckCircle2 } from "lucide-react"

export function EmptyState({ message }: { message: string }) {
    return (
        <Card className="bg-gray-50 border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-10 text-center">
                <CheckCircle2 className="w-12 h-12 text-gray-300 mb-4" />
                <h3 className="text-lg font-medium text-gray-900">{message}</h3>
            </CardContent>
        </Card>
    )
}
