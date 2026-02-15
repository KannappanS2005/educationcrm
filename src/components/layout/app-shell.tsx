"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import {
    Users,
    GraduationCap,
    BarChart,
    Calendar,
    StickyNote,
    BookOpen,
    UserCog,
    LogOut,
    AlertCircle,
    MonitorPlay,
    ClipboardCheck,
    FileText,
    DollarSign,
    TrendingUp,
    MessageSquare,
    Settings,
    Share2,
    ChevronRight
} from "lucide-react"
import { signOut, useSession } from "next-auth/react"
import { useEffect, useState } from "react"
import { getTotalUnreadCount } from "@/actions/chat"
import { motion, AnimatePresence } from "framer-motion"

const roleMenus = {
    // ... roles remain same
    ADMIN: [
        { name: "Overview", href: "/dashboard", icon: BarChart },
        { name: "Leads", href: "/dashboard/leads", icon: Users },
        { name: "Students", href: "/dashboard/students", icon: GraduationCap },
        { name: "Courses", href: "/dashboard/courses", icon: BookOpen },
        { name: "Users", href: "/dashboard/users", icon: UserCog },
        { name: "Calendar", href: "/dashboard/calendar", icon: Calendar },
        { name: "Notes", href: "/dashboard/notes", icon: StickyNote },
        { name: "Communication", href: "/dashboard/chat", icon: MessageSquare },
    ],
    COUNSELOR: [
        { name: "Overview", href: "/dashboard", icon: BarChart },
        { name: "My Leads", href: "/dashboard/counselor/leads", icon: Users },
        { name: "Demo Sessions", href: "/dashboard/counselor/demos", icon: MonitorPlay },
        { name: "Follow-ups", href: "/dashboard/counselor/followups", icon: AlertCircle },
        { name: "My Students", href: "/dashboard/students", icon: GraduationCap },
        { name: "Calendar", href: "/dashboard/calendar", icon: Calendar },
        { name: "Notes", href: "/dashboard/notes", icon: StickyNote },
        { name: "Communication", href: "/dashboard/chat", icon: MessageSquare },
    ],
    FACULTY: [
        { name: "Overview", href: "/dashboard", icon: BarChart },
        { name: "My Batches", href: "/dashboard/faculty/batches", icon: BookOpen },
        { name: "My Students", href: "/dashboard/faculty/students", icon: Users },
        { name: "Attendance", href: "/dashboard/faculty/attendance", icon: ClipboardCheck },
        { name: "Tests", href: "/dashboard/faculty/tests", icon: FileText },
        { name: "Calendar", href: "/dashboard/calendar", icon: Calendar },
        { name: "Notes", href: "/dashboard/notes", icon: StickyNote },
        { name: "Communication", href: "/dashboard/chat", icon: MessageSquare },
    ],
    FEEMARKETING: [
        { name: "Overview", href: "/dashboard", icon: BarChart },
        { name: "Students", href: "/dashboard/students", icon: GraduationCap },
        { name: "Payments", href: "/dashboard/fees/payments", icon: DollarSign },
        { name: "Follow-ups", href: "/dashboard/fees/followups", icon: AlertCircle },
        { name: "Marketing Tools", href: "/dashboard/marketing/tools", icon: Share2 },
        { name: "Reports", href: "/dashboard/fees/reports", icon: FileText },
        { name: "Calendar", href: "/dashboard/calendar", icon: Calendar },
        { name: "Notes", href: "/dashboard/notes", icon: StickyNote },
        { name: "Communication", href: "/dashboard/chat", icon: MessageSquare },
    ],
}

export function AppShell({ children }: { children: React.ReactNode }) {
    const pathname = usePathname()
    const { data: session } = useSession()
    const [totalUnread, setTotalUnread] = useState(0)

    useEffect(() => {
        let isMounted = true
        const fetchUnread = () => {
            getTotalUnreadCount().then(count => {
                if (isMounted && typeof count === 'number') {
                    setTotalUnread(count)
                }
            })
        }

        fetchUnread()
        const interval = setInterval(fetchUnread, 30000)

        return () => {
            isMounted = false
            clearInterval(interval)
        }
    }, [])

    if (!session) return null

    const userRole = session.user.role as keyof typeof roleMenus
    const menu = roleMenus[userRole] || []

    return (
        <div className="flex min-h-screen bg-[#f8fafc] dark:bg-gray-950">
            {/* Sidebar */}
            <motion.aside
                initial={{ x: -280 }}
                animate={{ x: 0 }}
                transition={{ type: "spring", damping: 25, stiffness: 120 }}
                className="w-72 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 hidden md:flex flex-col shadow-xl z-20"
            >
                <div className="p-8">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2.5 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl shadow-lg shadow-blue-200 dark:shadow-none">
                            <GraduationCap className="w-6 h-6 text-white" />
                        </div>
                        <h1 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight">EduFlow</h1>
                    </div>
                    <div className="inline-flex px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 text-xs font-bold uppercase tracking-wider">
                        {userRole}
                    </div>
                </div>

                <nav className="flex-1 px-4 space-y-1.5 overflow-y-auto custom-scrollbar">
                    {menu.map((item, idx) => {
                        const isActive = pathname === item.href
                        const isChat = item.href === "/dashboard/chat"

                        return (
                            <motion.div
                                key={item.href}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.1 + idx * 0.05 }}
                            >
                                <Link
                                    href={item.href}
                                    className={cn(
                                        "flex items-center justify-between px-4 py-3 text-[15px] font-semibold rounded-2xl transition-all duration-300 group",
                                        isActive
                                            ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-200 dark:shadow-blue-900/40"
                                            : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white"
                                    )}
                                >
                                    <div className="flex items-center">
                                        <item.icon className={cn(
                                            "w-5 h-5 mr-3.5 transition-transform duration-300 group-hover:scale-110",
                                            isActive ? "text-white" : "text-gray-400 group-hover:text-blue-600"
                                        )} />
                                        {item.name}
                                    </div>
                                    {isChat && totalUnread > 0 ? (
                                        <div className="bg-red-500 text-white text-[10px] w-5 h-5 flex items-center justify-center rounded-full font-bold animate-pulse">
                                            {totalUnread > 99 ? '99+' : totalUnread}
                                        </div>
                                    ) : (
                                        <ChevronRight className={cn(
                                            "w-4 h-4 opacity-0 -translate-x-2 transition-all duration-300",
                                            !isActive && "group-hover:opacity-100 group-hover:translate-x-0"
                                        )} />
                                    )}
                                </Link>
                            </motion.div>
                        )
                    })}
                </nav>

                <div className="p-6 mt-auto border-t border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900/50">
                    <Link
                        href="/dashboard/settings"
                        className={cn(
                            "flex items-center w-full px-4 py-3 mb-6 text-sm font-bold rounded-xl transition-all duration-300",
                            pathname === "/dashboard/settings"
                                ? "bg-blue-600 text-white shadow-lg shadow-blue-200"
                                : "text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-800"
                        )}
                    >
                        <Settings className="w-5 h-5 mr-3" />
                        Settings
                    </Link>

                    <div className="flex items-center gap-4 mb-6 px-2">
                        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-100 to-indigo-100 dark:from-blue-900 dark:to-indigo-900 flex items-center justify-center text-blue-600 dark:text-blue-400 font-bold text-lg shadow-inner">
                            {session.user.name?.[0].toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-[15px] font-black text-gray-900 dark:text-white truncate">{session.user.name}</p>
                            <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 truncate">{session.user.email}</p>
                        </div>
                    </div>
                    <button
                        onClick={() => signOut()}
                        className="flex items-center justify-center w-full px-4 py-3 text-sm font-bold text-red-600 bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-2xl transition-all duration-300 group"
                    >
                        <LogOut className="w-4 h-4 mr-2 transition-transform group-hover:-translate-x-1" />
                        Sign Out
                    </button>
                </div>
            </motion.aside>

            {/* Main Content */}
            <main className="flex-1 overflow-y-auto max-h-screen relative">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={pathname}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.3 }}
                        className="p-8 pb-20"
                    >
                        {children}
                    </motion.div>
                </AnimatePresence>
            </main>
        </div>
    )
}
