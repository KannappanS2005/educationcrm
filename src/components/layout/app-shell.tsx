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
    LogOut
} from "lucide-react"
import { signOut, useSession } from "next-auth/react"

const roleMenus = {
    ADMIN: [
        { name: "Overview", href: "/dashboard", icon: BarChart },
        { name: "Leads", href: "/dashboard/leads", icon: Users },
        { name: "Students", href: "/dashboard/students", icon: GraduationCap },
        { name: "Courses", href: "/dashboard/courses", icon: BookOpen },
        { name: "Users", href: "/dashboard/users", icon: UserCog },
        { name: "Calendar", href: "/dashboard/calendar", icon: Calendar },
        { name: "Notes", href: "/dashboard/notes", icon: StickyNote },
    ],
    COUNSELOR: [
        { name: "My Pipeline", href: "/dashboard", icon: BarChart },
        { name: "Leads", href: "/dashboard/leads", icon: Users },
        { name: "My Students", href: "/dashboard/students", icon: GraduationCap },
        { name: "Calendar", href: "/dashboard/calendar", icon: Calendar },
        { name: "Notes", href: "/dashboard/notes", icon: StickyNote },
    ],
    FACULTY: [
        { name: "My Courses", href: "/dashboard", icon: GraduationCap },
        { name: "Students", href: "/dashboard/students", icon: Users },
        { name: "Calendar", href: "/dashboard/calendar", icon: Calendar },
    ],
    FEEMARKETING: [
        { name: "Overview", href: "/dashboard", icon: BarChart },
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
        <div className="flex min-h-screen bg-gray-50">
            {/* Sidebar */}
            <aside className="w-64 bg-white border-r border-gray-200 hidden md:flex flex-col">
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
