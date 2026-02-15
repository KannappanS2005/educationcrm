"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, Cell } from "recharts"

interface SourceAnalyticsChartProps {
    data: Array<{
        source: string
        count: number
    }>
}

const COLORS = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444', '#06b6d4', '#ec4899']

export function SourceAnalyticsChart({ data }: SourceAnalyticsChartProps) {
    return (
        <Card className="col-span-4 lg:col-span-2 shadow-2xl border-0 glass overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-gray-50/50 to-white/50 dark:from-gray-800/50 dark:to-gray-900/50 border-b border-gray-100 dark:border-gray-800">
                <CardTitle className="text-xl font-black">Lead Sources</CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
                <div className="h-[350px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                            data={data}
                            layout="vertical"
                            margin={{ top: 5, right: 30, left: 10, bottom: 5 }}
                        >
                            <XAxis type="number" hide />
                            <YAxis
                                dataKey="source"
                                type="category"
                                tickLine={false}
                                axisLine={false}
                                fontSize={10}
                                fontWeight="black"
                                tickFormatter={(value) => value.toUpperCase()}
                                width={80}
                            />
                            <Tooltip
                                contentStyle={{
                                    borderRadius: '12px',
                                    border: 'none',
                                    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                                    backgroundColor: 'rgba(255, 255, 255, 0.9)',
                                    fontWeight: 'bold'
                                }}
                                cursor={{ fill: 'rgba(0,0,0,0.05)', radius: 4 }}
                            />
                            <Bar
                                dataKey="count"
                                radius={[0, 10, 10, 0]}
                                barSize={24}
                                animationDuration={1500}
                                animationBegin={300}
                            >
                                {data.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </CardContent>
        </Card>
    )
}
