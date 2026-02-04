"use client"

import { Card } from "@/components/ui/card"
import * as Icons from "lucide-react"
import { motion } from "framer-motion"

interface StatCardProps {
    title: string
    value: string | number
    iconName: keyof typeof Icons
    trend?: {
        value: number
        isPositive: boolean
    }
    gradientClass: string
    delay?: number
}

export function StatCard({ title, value, iconName, trend, gradientClass, delay = 0 }: StatCardProps) {
    const Icon = Icons[iconName] as any

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay }}
            whileHover={{ scale: 1.02, y: -4 }}
            className="h-full"
        >
            <Card className={`${gradientClass} text-white border-0 shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden relative`}>
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16" />
                <div className="absolute bottom-0 left-0 w-24 h-24 bg-black/10 rounded-full -ml-12 -mb-12" />

                <div className="p-6 relative z-10">
                    <div className="flex items-center justify-between mb-4">
                        <div className="p-3 bg-white/20 backdrop-blur-sm rounded-lg">
                            <Icon className="h-6 w-6" />
                        </div>
                        {trend && (
                            <div className={`text-sm font-medium px-2 py-1 rounded-full ${trend.isPositive ? 'bg-green-500/30' : 'bg-red-500/30'
                                }`}>
                                {trend.isPositive ? '↑' : '↓'} {Math.abs(trend.value)}%
                            </div>
                        )}
                    </div>

                    <div className="space-y-1">
                        <p className="text-white/80 text-sm font-medium">{title}</p>
                        <p className="text-3xl font-bold tracking-tight">{value}</p>
                    </div>
                </div>
            </Card>
        </motion.div>
    )
}
