"use client"

import { useState } from "react"
import { signIn } from "next-auth/react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { GraduationCap, Mail, Lock, ChevronDown, BookOpen, Users, TrendingUp, Sparkles } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { motion, AnimatePresence } from "framer-motion"

export default function LoginPage() {
    const router = useRouter()
    const [username, setUsername] = useState("")
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [role, setRole] = useState("")
    const [error, setError] = useState("")
    const [loading, setLoading] = useState(false)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setError("")

        if (!role) {
            setError("Please select a role")
            setLoading(false)
            return
        }

        const res = await signIn("credentials", {
            username,
            email,
            password,
            role,
            redirect: false,
        })

        if (res?.error) {
            setError("Invalid credentials. Please check details.")
            setLoading(false)
        } else {
            router.push("/dashboard")
            router.refresh()
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-[#f8fafc] overflow-hidden relative">
            {/* Dynamic Background Blobs */}
            <div className="absolute top-0 left-0 w-full h-full -z-10">
                <motion.div
                    animate={{
                        scale: [1, 1.2, 1],
                        rotate: [0, 90, 0],
                        x: [0, 100, 0],
                        y: [0, 50, 0]
                    }}
                    transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                    className="absolute -top-40 -left-40 w-[600px] h-[600px] bg-blue-100/50 dark:bg-blue-900/10 rounded-full blur-3xl"
                />
                <motion.div
                    animate={{
                        scale: [1, 1.3, 1],
                        rotate: [0, -90, 0],
                        x: [0, -100, 0],
                        y: [0, -50, 0]
                    }}
                    transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
                    className="absolute -bottom-40 -right-40 w-[600px] h-[600px] bg-purple-100/50 dark:bg-purple-900/10 rounded-full blur-3xl"
                />
            </div>

            <div className="w-full max-w-6xl mx-auto flex gap-12 p-6 lg:flex-row flex-col items-center">
                {/* Left Side: Branding & Visuals */}
                <motion.div
                    initial={{ opacity: 0, x: -50 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                    className="flex-1 space-y-8 text-center lg:text-left"
                >
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-white shadow-xl shadow-blue-100 dark:bg-gray-800 dark:shadow-none border border-blue-50 dark:border-gray-700">
                        <Sparkles className="w-5 h-5 text-blue-600 animate-pulse" />
                        <span className="text-sm font-black text-blue-600 dark:text-blue-400 tracking-wider uppercase">Next-Gen Education CRM</span>
                    </div>

                    <div className="space-y-4">
                        <h1 className="text-6xl lg:text-8xl font-black text-gray-900 dark:text-white leading-[1.1] tracking-tighter">
                            Manage your <span className="text-gradient">Academy</span> with ease.
                        </h1>
                        <p className="text-xl text-gray-500 dark:text-gray-400 font-medium max-w-lg mx-auto lg:mx-0">
                            Streamline leads, students, and operations with our beautiful, lightning-fast CRM built for scale.
                        </p>
                    </div>

                    <div className="grid grid-cols-2 lg:grid-cols-3 gap-6 pt-4">
                        {[
                            { icon: Users, label: "Lead Tracking", color: "bg-blue-600" },
                            { icon: BookOpen, label: "Course Management", color: "bg-indigo-600" },
                            { icon: TrendingUp, label: "Analytics", color: "bg-emerald-600" }
                        ].map((feature, i) => (
                            <motion.div
                                key={i}
                                whileHover={{ y: -5 }}
                                className="p-6 bg-white dark:bg-gray-800 rounded-3xl shadow-xl shadow-blue-50 dark:shadow-none border border-gray-50 dark:border-gray-700"
                            >
                                <div className={`w-12 h-12 ${feature.color} rounded-2xl flex items-center justify-center mb-4 shadow-lg`}>
                                    <feature.icon className="w-6 h-6 text-white" />
                                </div>
                                <p className="font-bold text-gray-900 dark:text-white text-sm">{feature.label}</p>
                            </motion.div>
                        ))}
                    </div>
                </motion.div>

                {/* Right Side: Login Form */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                    className="w-full max-w-[480px]"
                >
                    <Card className="border-0 shadow-2xl glass rounded-[40px] overflow-hidden">
                        <CardHeader className="pt-12 pb-6 text-center">
                            <div className="flex justify-center mb-6">
                                <motion.div
                                    whileHover={{ rotate: 15 }}
                                    className="p-5 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-3xl shadow-2xl shadow-blue-200"
                                >
                                    <GraduationCap className="w-10 h-10 text-white" />
                                </motion.div>
                            </div>
                            <CardTitle className="text-3xl font-black text-gray-900 dark:text-white tracking-tight">Welcome Back</CardTitle>
                            <CardDescription className="text-base font-bold text-gray-400">Please enter your details to sign in.</CardDescription>
                        </CardHeader>
                        <form onSubmit={handleSubmit}>
                            <CardContent className="space-y-6 px-10 pb-12">
                                <AnimatePresence mode="wait">
                                    {error && (
                                        <motion.div
                                            initial={{ opacity: 0, y: -10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -10 }}
                                            className="p-4 bg-rose-50 border border-rose-100 text-rose-600 text-[13px] font-bold rounded-2xl flex items-center gap-3 animate-shake"
                                        >
                                            <div className="w-2 h-2 bg-rose-500 rounded-full" />
                                            {error}
                                        </motion.div>
                                    )}
                                </AnimatePresence>

                                <div className="space-y-2">
                                    <Label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-1">Username</Label>
                                    <div className="relative group">
                                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-300 group-focus-within:text-blue-600 transition-colors" />
                                        <Input
                                            type="text"
                                            placeholder="your_username"
                                            value={username}
                                            onChange={(e) => setUsername(e.target.value)}
                                            required
                                            className="h-14 pl-12 bg-gray-50 dark:bg-gray-800 border-0 rounded-2xl focus:ring-2 focus:ring-blue-600/20 font-bold"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-1">Email</Label>
                                    <Input
                                        type="email"
                                        placeholder="name@agency.com"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                        className="h-14 bg-gray-50 dark:bg-gray-800 border-0 rounded-2xl focus:ring-2 focus:ring-blue-600/20 font-bold"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-1">Password</Label>
                                    <div className="relative group">
                                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-300 group-focus-within:text-blue-600 transition-colors" />
                                        <Input
                                            type="password"
                                            placeholder="••••••••"
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            required
                                            className="h-14 pl-12 bg-gray-50 dark:bg-gray-800 border-0 rounded-2xl focus:ring-2 focus:ring-blue-600/20 font-bold"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-1">Your Role</Label>
                                    <Select value={role} onValueChange={setRole} required>
                                        <SelectTrigger className="h-14 bg-gray-50 dark:bg-gray-800 border-0 rounded-2xl focus:ring-2 focus:ring-blue-600/20 font-bold">
                                            <SelectValue placeholder="Select access level" />
                                        </SelectTrigger>
                                        <SelectContent className="rounded-2xl border-0 shadow-2xl">
                                            <SelectItem value="ADMIN" className="font-bold py-3">Administrator</SelectItem>
                                            <SelectItem value="COUNSELOR" className="font-bold py-3">Counselor</SelectItem>
                                            <SelectItem value="FACULTY" className="font-bold py-3">Faculty Member</SelectItem>
                                            <SelectItem value="FEEMARKETING" className="font-bold py-3">Fee Marketing</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <Button
                                    className="w-full h-14 bg-gradient-to-r from-blue-600 to-indigo-600 hover:scale-[1.02] active:scale-[0.98] text-white font-black text-base shadow-2xl shadow-blue-200 dark:shadow-none transition-all duration-300 rounded-2xl mt-4"
                                    type="submit"
                                    disabled={loading}
                                >
                                    {loading ? (
                                        <div className="flex items-center gap-3">
                                            <div className="w-5 h-5 border-[3px] border-white/30 border-t-white rounded-full animate-spin" />
                                            Verifying...
                                        </div>
                                    ) : (
                                        "Sign In to Dashboard"
                                    )}
                                </Button>
                            </CardContent>
                        </form>
                    </Card>
                </motion.div>
            </div>
        </div>
    )
}
