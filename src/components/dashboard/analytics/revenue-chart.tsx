"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts"

interface RevenueChartProps {
    data: Array<{
        month: string
        revenue: number
    }>
}

export function RevenueChart({ data }: RevenueChartProps) {
    return (
        <Card className="col-span-4 lg:col-span-3 shadow-2xl border-0 glass overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-gray-50/50 to-white/50 dark:from-gray-800/50 dark:to-gray-900/50 border-b border-gray-100 dark:border-gray-800">
                <CardTitle className="text-xl font-black">Revenue Overview</CardTitle>
            </CardHeader>
            <CardContent className="pt-6 pl-2">
                <div className="h-[350px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={data}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                            <XAxis
                                dataKey="month"
                                stroke="#94a3b8"
                                fontSize={10}
                                fontWeight="bold"
                                tickLine={false}
                                axisLine={false}
                                tickFormatter={(value) => value.toUpperCase()}
                            />
                            <YAxis
                                stroke="#94a3b8"
                                fontSize={10}
                                fontWeight="bold"
                                tickLine={false}
                                axisLine={false}
                                tickFormatter={(value) => {
                                    if (value >= 10000000) return `₹${(value / 10000000).toFixed(1)}Cr`
                                    if (value >= 100000) return `₹${(value / 100000).toFixed(1)}L`
                                    return `₹${value}`
                                }}
                            />
                            <Tooltip
                                formatter={(value: any) => {
                                    const num = Number(value)
                                    let formatted = `₹${num}`
                                    if (num >= 10000000) formatted = `₹${(num / 10000000).toFixed(2)}Cr`
                                    else if (num >= 100000) formatted = `₹${(num / 100000).toFixed(2)}L`
                                    return [formatted, 'Revenue']
                                }}
                                contentStyle={{
                                    borderRadius: '12px',
                                    border: 'none',
                                    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                                    backgroundColor: 'rgba(255, 255, 255, 0.9)',
                                    fontWeight: 'bold'
                                }}
                            />
                            <Bar
                                dataKey="revenue"
                                fill="#facc15"
                                radius={[8, 8, 0, 0]}
                                barSize={40}
                                animationDuration={2000}
                                animationBegin={100}
                            />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </CardContent>
        </Card>
    )
}
