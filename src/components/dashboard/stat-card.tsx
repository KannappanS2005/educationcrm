"use client"

import { Card } from "@/components/ui/card"
import * as Icons from "lucide-react"
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion"

interface StatCardProps {
    title: string
    value: string | number
    iconName: keyof typeof Icons
    trend?: {
        value: number
        isPositive: boolean
    }
    description?: string
    gradientClass: string
    delay?: number
}

export function StatCard({ title, value, iconName, trend, description, gradientClass, delay = 0 }: StatCardProps) {
    const Icon = Icons[iconName] as any

    // Interactive mouse move effect
    const mouseX = useMotionValue(0)
    const mouseY = useMotionValue(0)

    function handleMouseMove({ currentTarget, clientX, clientY }: React.MouseEvent) {
        const { left, top } = currentTarget.getBoundingClientRect()
        mouseX.set(clientX - left)
        mouseY.set(clientY - top)
    }

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{
                duration: 0.6,
                delay,
                type: "spring",
                stiffness: 100,
                damping: 20
            }}
            whileHover={{ y: -8 }}
            onMouseMove={handleMouseMove}
            className="h-full group"
        >
            <Card className={`${gradientClass} text-white border-0 shadow-2xl transition-all duration-500 overflow-hidden relative group-hover:shadow-[0_20px_50px_rgba(8,_112,_184,_0.3)]`}>
                {/* Dynamic Shine Effect */}
                <motion.div
                    className="absolute -inset-px bg-gradient-to-r from-white/0 via-white/20 to-white/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-10"
                    style={{
                        background: useTransform(
                            [mouseX, mouseY],
                            ([x, y]) => `radial-gradient(600px circle at ${x}px ${y}px, rgba(255,255,255,0.15), transparent 40%)`
                        )
                    }}
                />

                <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full -mr-20 -mt-20 blur-2xl group-hover:scale-150 transition-transform duration-700" />
                <div className="absolute bottom-0 left-0 w-32 h-32 bg-black/10 rounded-full -ml-16 -mb-16 blur-xl group-hover:scale-125 transition-transform duration-700" />

                <div className="p-7 relative z-10">
                    <div className="flex items-center justify-between mb-6">
                        <div className="p-3.5 bg-white/20 backdrop-blur-md rounded-2xl shadow-inner group-hover:rotate-12 transition-transform duration-300">
                            <Icon className="h-6 w-6 stroke-[2.5px]" />
                        </div>
                        {trend && (
                            <motion.div
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: delay + 0.3 }}
                                className={`text-xs font-black px-2.5 py-1.5 rounded-xl backdrop-blur-md ${trend.isPositive ? 'bg-green-400/30 text-green-100' : 'bg-red-400/30 text-red-100'
                                    }`}>
                                {trend.isPositive ? '↑' : '↓'} {Math.abs(trend.value)}%
                            </motion.div>
                        )}
                    </div>

                    <div className="space-y-1.5">
                        <p className="text-white/70 text-sm font-bold uppercase tracking-widest">{title}</p>
                        <div className="flex items-baseline gap-1">
                            <motion.p
                                initial={{ scale: 0.5, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                transition={{ delay: delay + 0.2, type: "spring" }}
                                className="text-4xl font-black tracking-tighter"
                            >
                                {value}
                            </motion.p>
                        </div>
                        {description && (
                            <p className="text-white/50 text-[10px] font-black uppercase tracking-[0.2em] mt-1">
                                {description}
                            </p>
                        )}
                    </div>
                </div>
            </Card>
        </motion.div>
    )
}
