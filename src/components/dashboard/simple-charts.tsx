import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface BarChartProps {
    data: Array<{ label: string; value: number; max?: number; formattedValue?: string }>
    title: string
    description?: string
    valueLabel?: string
}

export function SimpleBarChart({ data, title, description, valueLabel = "" }: BarChartProps) {
    const maxValue = Math.max(...data.map(d => d.value), 1)

    return (
        <Card className="shadow-lg">
            <CardHeader className="pb-2">
                <CardTitle className="text-lg">{title}</CardTitle>
                {description && (
                    <p className="text-xs text-muted-foreground font-medium">{description}</p>
                )}
            </CardHeader>
            <CardContent className="space-y-4">
                {data.map((item, index) => (
                    <div key={index} className="space-y-1">
                        <div className="flex justify-between text-sm">
                            <span className="font-medium">{item.label}</span>
                            <span className="text-muted-foreground">
                                {item.formattedValue || item.value} {valueLabel}
                            </span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2.5">
                            <div
                                className="bg-gradient-to-r from-indigo-500 to-purple-600 h-2.5 rounded-full transition-all duration-500"
                                style={{ width: `${(item.value / maxValue) * 100}%` }}
                            />
                        </div>
                    </div>
                ))}
            </CardContent>
        </Card>
    )
}

interface PieChartProps {
    data: Array<{ label: string; value: number; color: string }>
    title: string
}

export function SimplePieChart({ data, title }: PieChartProps) {
    const total = data.reduce((sum, item) => sum + item.value, 0)

    return (
        <Card className="shadow-lg">
            <CardHeader>
                <CardTitle className="text-lg">{title}</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="space-y-3">
                    {data.map((item, index) => {
                        const percentage = total > 0 ? ((item.value / total) * 100).toFixed(1) : 0
                        return (
                            <div key={index} className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <div
                                        className="w-3 h-3 rounded-full"
                                        style={{ backgroundColor: item.color }}
                                    />
                                    <span className="text-sm font-medium">{item.label}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="text-sm text-muted-foreground">
                                        {item.value}
                                    </span>
                                    <span className="text-xs text-muted-foreground w-12 text-right">
                                        ({percentage}%)
                                    </span>
                                </div>
                            </div>
                        )
                    })}
                </div>
            </CardContent>
        </Card>
    )
}

interface LineChartProps {
    data: Array<{ label: string; value1: number; value2: number }>
    title: string
    label1: string
    label2: string
}

export function SimpleLineChart({ data, title, label1, label2 }: LineChartProps) {
    const maxValue = Math.max(...data.flatMap(d => [d.value1, d.value2]), 1)

    return (
        <Card className="shadow-lg">
            <CardHeader>
                <CardTitle className="text-lg">{title}</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                    {/* Legend */}
                    <div className="flex gap-4 text-sm">
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-indigo-500" />
                            <span>{label1}</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-purple-500" />
                            <span>{label2}</span>
                        </div>
                    </div>

                    {/* Chart */}
                    <div className="space-y-3">
                        {data.map((item, index) => (
                            <div key={index} className="space-y-1">
                                <div className="text-xs font-medium text-muted-foreground">
                                    {item.label}
                                </div>
                                <div className="flex gap-2">
                                    <div className="flex-1">
                                        <div className="w-full bg-gray-200 rounded-full h-2">
                                            <div
                                                className="bg-indigo-500 h-2 rounded-full transition-all duration-500"
                                                style={{ width: `${(item.value1 / maxValue) * 100}%` }}
                                            />
                                        </div>
                                    </div>
                                    <span className="text-xs text-muted-foreground w-8 text-right">
                                        {item.value1}
                                    </span>
                                </div>
                                <div className="flex gap-2">
                                    <div className="flex-1">
                                        <div className="w-full bg-gray-200 rounded-full h-2">
                                            <div
                                                className="bg-purple-500 h-2 rounded-full transition-all duration-500"
                                                style={{ width: `${(item.value2 / maxValue) * 100}%` }}
                                            />
                                        </div>
                                    </div>
                                    <span className="text-xs text-muted-foreground w-8 text-right">
                                        {item.value2}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}
