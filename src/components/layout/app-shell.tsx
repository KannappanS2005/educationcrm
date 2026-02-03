"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import {
    Briefcase,
    Users,
    GraduationCap,
    Settings,
    CreditCard,
    BarChart,
    FileSpreadsheet,
    LogOut
} from "lucide-react"
import { signOut, useSession } from "next-auth/react"

const roleMenus = {
    OWNER: [
        { name: "Overview", href: "/dashboard", icon: BarChart },
        { name: "Leads", href: "/dashboard/leads", icon: Users },
        { name: "Students", href: "/dashboard/students", icon: GraduationCap },
        { name: "Payments", href: "/dashboard/payments", icon: CreditCard },
        { name: "Sync", href: "/dashboard/sync", icon: FileSpreadsheet },
        { name: "Staff", href: "/dashboard/users", icon: Briefcase },
    ],
    ADMIN: [
        { name: "Overview", href: "/dashboard", icon: BarChart },
        { name: "Leads", href: "/dashboard/leads", icon: Users },
        { name: "Students", href: "/dashboard/students", icon: GraduationCap },
        { name: "Payments", href: "/dashboard/payments", icon: CreditCard },
        { name: "Sync", href: "/dashboard/sync", icon: FileSpreadsheet },
        { name: "Staff", href: "/dashboard/users", icon: Briefcase },
    ],
    COUNSELOR: [
        { name: "My Pipeline", href: "/dashboard", icon: BarChart },
        { name: "Leads", href: "/dashboard/leads", icon: Users },
        { name: "My Students", href: "/dashboard/students", icon: GraduationCap },
    ],
    FACULTY: [
        { name: "My Courses", href: "/dashboard", icon: GraduationCap },
        { name: "Students", href: "/dashboard/students", icon: Users },
    ],
    FEEMARKETING: [
        { name: "Fee Overview", href: "/dashboard", icon: CreditCard },
        { name: "Students", href: "/dashboard/students", icon: GraduationCap },
        { name: "Leads", href: "/dashboard/leads", icon: Users },
    ],
}

export function AppShell({ children }: { children: React.ReactNode }) {
    const pathname = usePathname()
    const { data: session } = useSession()

    if (!session) return null // Or loading spinner

    const userRole = session.user.role as keyof typeof roleMenus
    const menu = roleMenus[userRole] || []

    return (
        <div className="flex min-h-screen bg-gray-50 dark:bg-gray-900">
            {/* Sidebar */}
            <aside className="w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 hidden md:flex flex-col">
                <div className="p-6">
                    <h1 className="text-xl font-bold text-primary tracking-tight">EduFlow CRM</h1>
                    <p className="text-xs text-muted-foreground mt-1">Role: {userRole}</p>
                </div>

                <nav className="flex-1 px-4 space-y-1">
                    {menu.map((item) => {
                        const isActive = pathname === item.href
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={cn(
                                    "flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors",
                                    isActive
                                        ? "bg-primary/10 text-primary"
                                        : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                                )}
                            >
                                <item.icon className="w-5 h-5 mr-3" />
                                {item.name}
                            </Link>
                        )
                    })}
                </nav>

                <div className="p-4 border-t border-gray-200 dark:border-gray-700">
                    <div className="flex items-center mb-4 px-4">
                        <div className="ml-0">
                            <p className="text-sm font-medium">{session.user.name}</p>
                            <p className="text-xs text-muted-foreground truncate w-48">{session.user.email}</p>
                        </div>
                    </div>
                    <button
                        onClick={() => signOut()}
                        className="flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg"
                    >
                        <LogOut className="w-4 h-4 mr-2" />
                        Sign Out
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-y-auto max-h-screen">
                <div className="p-8">
                    {children}
                </div>
            </main>
        </div>
    )
}
