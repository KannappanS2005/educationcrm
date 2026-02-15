"use client"

import { useState, useMemo } from "react"
import { Role } from "@prisma/client"
import { deleteUser } from "@/actions/user"
import { AddUserDialog } from "./add-user-dialog"
import { EditUserDialog } from "./edit-user-dialog"
import { UserWorkDialog } from "./user-work-dialog"
import { Card } from "@/components/ui/card"
import { UserPlus, Edit, Trash2, Users, Search, Filter, TrendingUp, GraduationCap, DollarSign, Clock, ShieldCheck, UserCog } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"

interface UsersClientProps {
    users: any[]
    courses: { id: string; name: string; code: string }[]
}

export function UsersClient({ users, courses }: UsersClientProps) {
    const [addDialogOpen, setAddDialogOpen] = useState(false)
    const [editDialogOpen, setEditDialogOpen] = useState(false)
    const [selectedUser, setSelectedUser] = useState<any>(null)
    const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false)
    const [userToDelete, setUserToDelete] = useState<any>(null)
    const [deleting, setDeleting] = useState(false)
    const [workDialogOpen, setWorkDialogOpen] = useState(false)
    const [selectedWorkUser, setSelectedWorkUser] = useState<any>(null)
    const [searchQuery, setSearchQuery] = useState("")
    const [roleFilter, setRoleFilter] = useState<string>("ALL")

    // Statistics
    const stats = useMemo(() => {
        const total = users.length
        const byRole = {
            admin: users.filter(u => u.role === Role.ADMIN).length,
            counselor: users.filter(u => u.role === Role.COUNSELOR).length,
            faculty: users.filter(u => u.role === Role.FACULTY).length,
            feeMarketing: users.filter(u => u.role === Role.FEEMARKETING).length,
        }

        return { total, byRole }
    }, [users])

    // Filtered users
    const filteredUsers = useMemo(() => {
        return users.filter(user => {
            const matchesSearch = searchQuery === "" ||
                user.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                user.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                user.username?.toLowerCase().includes(searchQuery.toLowerCase())

            const matchesRole = roleFilter === "ALL" || user.role === roleFilter

            return matchesSearch && matchesRole
        })
    }, [users, searchQuery, roleFilter])

    const handleEdit = (user: any) => {
        setSelectedUser(user)
        setEditDialogOpen(true)
    }

    const handleDeleteClick = (user: any) => {
        setUserToDelete(user)
        setDeleteConfirmOpen(true)
    }

    const confirmDelete = async () => {
        if (!userToDelete) return
        setDeleting(true)

        try {
            const result = await deleteUser(userToDelete.id)
            if (result.success) {
                setDeleteConfirmOpen(false)
                setUserToDelete(null)
                window.location.reload()
            } else {
                alert(result.error || "Failed to delete user")
            }
        } catch (error) {
            console.error("Delete error:", error)
            alert("Failed to delete user")
        } finally {
            setDeleting(false)
        }
    }

    const getRoleBadgeColor = (role: Role) => {
        switch (role) {
            case Role.ADMIN:
                return "bg-purple-100/50 text-purple-700 border-purple-200 dark:bg-purple-900/30 dark:text-purple-300 dark:border-purple-800"
            case Role.COUNSELOR:
                return "bg-blue-100/50 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800"
            case Role.FACULTY:
                return "bg-green-100/50 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-300 dark:border-green-800"
            case Role.FEEMARKETING:
                return "bg-orange-100/50 text-orange-700 border-orange-200 dark:bg-orange-900/30 dark:text-orange-300 dark:border-orange-800"
            default:
                return "bg-gray-100/50 text-gray-700 border-gray-200 dark:bg-gray-800/30 dark:text-gray-300 dark:border-gray-700"
        }
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8 p-1"
        >
            {/* Header Area */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl p-8 rounded-[2.5rem] border border-white/20 dark:border-slate-800/50 shadow-2xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 -mt-4 -mr-4 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-700" />

                <div>
                    <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-3">
                        <div className="p-2 bg-indigo-600 rounded-xl shadow-lg shadow-indigo-200 dark:shadow-none">
                            <UserCog className="w-6 h-6 text-white" />
                        </div>
                        User Management
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400 mt-2 font-medium flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
                        Control access levels and manage team members
                    </p>
                </div>

                <div className="flex items-center gap-4 relative z-10 w-full md:w-auto">
                    <button
                        onClick={() => setAddDialogOpen(true)}
                        className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-3.5 bg-indigo-600 text-white rounded-2xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200 dark:shadow-none font-bold active:scale-95"
                    >
                        <UserPlus className="w-5 h-5" />
                        Add Member
                    </button>
                    <div className="px-5 py-2 rounded-xl bg-white/50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-xs font-black uppercase tracking-widest text-slate-500">
                        {users.length} Total
                    </div>
                </div>
            </div>

            {/* Statistics Area */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                    { label: 'Admin', count: stats.byRole.admin, color: 'purple', icon: ShieldCheck },
                    { label: 'Counselor', count: stats.byRole.counselor, color: 'blue', icon: TrendingUp },
                    { label: 'Faculty', count: stats.byRole.faculty, color: 'green', icon: GraduationCap },
                    { label: 'Fee Mkt.', count: stats.byRole.feeMarketing, color: 'orange', icon: DollarSign }
                ].map((item, i) => (
                    <motion.div
                        key={item.label}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="p-6 bg-white/40 dark:bg-slate-900/40 backdrop-blur-lg rounded-[2rem] border border-white/20 dark:border-slate-800/50 shadow-lg"
                    >
                        <div className="flex items-center justify-between mb-2">
                            <div className="p-2 bg-indigo-500/10 rounded-lg">
                                <item.icon className="w-4 h-4 text-indigo-600" />
                            </div>
                            <span className="text-2xl font-black text-slate-900 dark:text-white">{item.count}</span>
                        </div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">{item.label}</p>
                    </motion.div>
                ))}
            </div>

            {/* Filters Section */}
            <div className="flex flex-col md:flex-row gap-4 bg-white/30 dark:bg-slate-900/30 backdrop-blur-md p-6 rounded-[2rem] border border-white/20 dark:border-slate-800/50 shadow-xl">
                <div className="flex-1 relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Search users..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-11 pr-4 py-3 bg-white/50 dark:bg-slate-800/50 border-white/20 dark:border-slate-700/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all font-medium text-sm"
                    />
                </div>

                <select
                    value={roleFilter}
                    onChange={(e) => setRoleFilter(e.target.value)}
                    className="md:w-64 px-4 py-3 bg-white/50 dark:bg-slate-800/50 border-white/20 dark:border-slate-700/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all font-medium text-sm appearance-none"
                >
                    <option value="ALL">All Roles</option>
                    <option value={Role.ADMIN}>Administrators</option>
                    <option value={Role.COUNSELOR}>Counselors</option>
                    <option value={Role.FACULTY}>Faculties</option>
                    <option value={Role.FEEMARKETING}>Fee Marketers</option>
                </select>
            </div>

            {/* Main Table Content */}
            <div className="bg-white/50 dark:bg-slate-900/50 backdrop-blur-xl rounded-[2.5rem] border border-white/20 dark:border-slate-800/50 shadow-2xl overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="bg-slate-50/50 dark:bg-slate-800/50 border-b border-white/20 dark:border-slate-800/50">
                                <th className="px-8 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Profile</th>
                                <th className="px-6 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Role</th>
                                <th className="px-6 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Username</th>
                                <th className="px-6 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Created</th>
                                <th className="px-8 py-5 text-right text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10 dark:divide-slate-800/50">
                            {filteredUsers.map((user) => (
                                <tr key={user.id} className="group hover:bg-white/40 dark:hover:bg-slate-800/40 transition-all duration-300">
                                    <td className="px-8 py-5">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-black shadow-lg">
                                                {user.name?.[0]?.toUpperCase() || 'U'}
                                            </div>
                                            <div>
                                                <div className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 transition-colors">{user.name}</div>
                                                <div className="text-[10px] font-black text-slate-400 tracking-tighter">{user.email}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-5">
                                        <div className={`inline-flex px-3 py-1 rounded-lg border text-[10px] font-black uppercase tracking-widest ${getRoleBadgeColor(user.role)}`}>
                                            {user.role}
                                        </div>
                                    </td>
                                    <td className="px-6 py-5">
                                        <div className="text-xs font-bold text-slate-600 dark:text-slate-300">@{user.username}</div>
                                    </td>
                                    <td className="px-6 py-5">
                                        <div className="flex items-center gap-2 text-slate-500 font-bold text-xs">
                                            <Clock className="w-3 h-3 text-slate-400" />
                                            {new Date(user.createdAt).toLocaleDateString()}
                                        </div>
                                    </td>
                                    <td className="px-8 py-5 text-right">
                                        <div className="flex items-center justify-end gap-2 text-indigo-600">
                                            <button
                                                onClick={() => { setSelectedWorkUser(user); setWorkDialogOpen(true); }}
                                                className="p-2.5 hover:bg-indigo-600 hover:text-white rounded-xl transition-all active:scale-95 shadow-sm"
                                                title="Work logs"
                                            >
                                                <TrendingUp className="h-4 w-4" />
                                            </button>
                                            <button
                                                onClick={() => handleEdit(user)}
                                                className="p-2.5 hover:bg-blue-600 hover:text-white rounded-xl transition-all active:scale-95 shadow-sm"
                                                title="Edit member"
                                            >
                                                <Edit className="h-4 w-4" />
                                            </button>
                                            <button
                                                onClick={() => handleDeleteClick(user)}
                                                className="p-2.5 hover:bg-rose-600 hover:text-white rounded-xl transition-all active:scale-95 shadow-sm"
                                                title="Remove member"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {filteredUsers.length === 0 && (
                    <div className="text-center py-24 bg-white/10 dark:bg-slate-900/10">
                        <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-[2rem] flex items-center justify-center mx-auto mb-6">
                            <Users className="w-8 h-8 text-slate-300" />
                        </div>
                        <h3 className="text-xl font-bold text-slate-900 dark:text-white">No Users Found</h3>
                        <p className="text-slate-500 dark:text-slate-400 mt-2 font-medium">Try adjusting your search or filters.</p>
                    </div>
                )}
            </div>

            <AddUserDialog open={addDialogOpen} onOpenChange={setAddDialogOpen} courses={courses} />
            <EditUserDialog
                open={editDialogOpen}
                onOpenChange={setEditDialogOpen}
                user={selectedUser}
                courses={courses}
            />
            <UserWorkDialog
                open={workDialogOpen}
                onOpenChange={setWorkDialogOpen}
                user={selectedWorkUser}
            />

            {/* Custom Delete Modal */}
            <AnimatePresence>
                {deleteConfirmOpen && (
                    <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center z-[100] p-6">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 20 }}
                            className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-10 max-w-md w-full shadow-2xl border border-white/20"
                        >
                            <div className="w-16 h-16 bg-rose-100 dark:bg-rose-900/30 rounded-2xl flex items-center justify-center mb-6">
                                <Trash2 className="w-8 h-8 text-rose-600" />
                            </div>
                            <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-2">Delete User?</h3>
                            <p className="text-slate-500 dark:text-slate-400 font-medium mb-8 leading-relaxed">
                                Are you sure you want to remove <span className="text-rose-600 font-bold">@{userToDelete?.username}</span>? This action is permanent and cannot be undone.
                            </p>
                            <div className="flex gap-4">
                                <button
                                    onClick={() => setDeleteConfirmOpen(false)}
                                    className="flex-1 px-6 py-3.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-2xl font-bold hover:bg-slate-200 dark:hover:bg-slate-700 transition-all"
                                >
                                    Keep User
                                </button>
                                <button
                                    onClick={confirmDelete}
                                    disabled={deleting}
                                    className="flex-1 px-6 py-3.5 bg-rose-600 text-white rounded-2xl font-bold hover:bg-rose-700 transition-all shadow-lg shadow-rose-200 dark:shadow-none disabled:opacity-50"
                                >
                                    {deleting ? 'Removing...' : 'Yes, Delete'}
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </motion.div>
    )
}
