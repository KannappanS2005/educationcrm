"use client"

import { useState } from "react"
import { signIn } from "next-auth/react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { GraduationCap, Mail, Lock, ChevronDown, BookOpen, Users, TrendingUp } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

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
            setError("Invalid credentials. Please check username, email, and role.")
            setLoading(false)
        } else {
            router.push("/dashboard")
            router.refresh()
        }
    }

    return (
        <div className="min-h-screen flex">
            {/* Left Side - Login Form */}
            <div className="flex-1 flex items-center justify-center p-8 bg-gradient-to-br from-indigo-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
                <Card className="w-full max-w-md shadow-2xl border-0 glass">
                    <CardHeader className="space-y-3 text-center pb-8">
                        <div className="flex justify-center mb-4">
                            <div className="p-4 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-2xl shadow-lg">
                                <GraduationCap className="w-12 h-12 text-white" />
                            </div>
                        </div>
                        <CardTitle className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                            Welcome to EduFlow
                        </CardTitle>
                        <CardDescription className="text-base">
                            Sign in to manage your institution
                        </CardDescription>
                    </CardHeader>
                    <form onSubmit={handleSubmit}>
                        <CardContent className="space-y-5">
                            {error && (
                                <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg flex items-center gap-2">
                                    <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                                    {error}
                                </div>
                            )}

                            <div className="space-y-2">
                                <Label htmlFor="username" className="text-sm font-medium flex items-center gap-2">
                                    <GraduationCap className="w-4 h-4 text-indigo-600" />
                                    Username
                                </Label>
                                <Input
                                    id="username"
                                    type="text"
                                    placeholder="e.g., bob, alice"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    required
                                    className="h-11 border-gray-300 focus:border-indigo-500 focus:ring-indigo-500"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="email" className="text-sm font-medium flex items-center gap-2">
                                    <Mail className="w-4 h-4 text-indigo-600" />
                                    Email
                                </Label>
                                <Input
                                    id="email"
                                    type="email"
                                    placeholder="name@eduflow.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                    className="h-11 border-gray-300 focus:border-indigo-500 focus:ring-indigo-500"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="password" className="text-sm font-medium flex items-center gap-2">
                                    <Lock className="w-4 h-4 text-indigo-600" />
                                    Password
                                </Label>
                                <Input
                                    id="password"
                                    type="password"
                                    placeholder="Enter your password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    className="h-11 border-gray-300 focus:border-indigo-500 focus:ring-indigo-500"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="role" className="text-sm font-medium flex items-center gap-2">
                                    <ChevronDown className="w-4 h-4 text-indigo-600" />
                                    Select Role
                                </Label>
                                <Select value={role} onValueChange={setRole} required>
                                    <SelectTrigger className="h-11 w-full border-gray-300 focus:border-indigo-500 focus:ring-indigo-500">
                                        <SelectValue placeholder="Choose your role" />
                                    </SelectTrigger>
                                    <SelectContent className="w-full">
                                        <SelectItem value="ADMIN">Admin</SelectItem>
                                        <SelectItem value="COUNSELOR">Counselor</SelectItem>
                                        <SelectItem value="FACULTY">Faculty</SelectItem>
                                        <SelectItem value="FEEMARKETING">Fee Marketing</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <Button
                                className="w-full h-12 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300 mt-6"
                                type="submit"
                                disabled={loading}
                            >
                                {loading ? (
                                    <div className="flex items-center gap-2">
                                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                        Signing in...
                                    </div>
                                ) : (
                                    "Sign In to Dashboard"
                                )}
                            </Button>
                        </CardContent>
                    </form>
                </Card>
            </div>

            {/* Right Side - EduFlow Branding */}
            <div className="hidden lg:flex flex-1 relative overflow-hidden bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500">
                <div className="absolute inset-0 bg-black/20"></div>

                {/* Main Content */}
                <div className="absolute inset-0 flex flex-col items-center justify-center p-12 z-10">
                    <div className="text-center text-white space-y-8 max-w-xl">
                        {/* Logo/Icon */}
                        <div className="flex justify-center mb-8">
                            <div className="p-6 bg-white/10 backdrop-blur-lg rounded-3xl border border-white/20">
                                <GraduationCap className="w-20 h-20 text-white" />
                            </div>
                        </div>

                        {/* Headline */}
                        <h1 className="text-5xl font-bold leading-tight">
                            EduFlow CRM
                        </h1>
                        <p className="text-xl text-white/90 leading-relaxed">
                            Streamline your education institution with powerful lead management, student tracking, and comprehensive analytics
                        </p>

                        {/* Feature Icons */}
                        <div className="grid grid-cols-3 gap-6 pt-8">
                            <div className="text-center space-y-3">
                                <div className="flex justify-center">
                                    <div className="p-4 bg-white/10 backdrop-blur-sm rounded-xl">
                                        <Users className="w-8 h-8 text-white" />
                                    </div>
                                </div>
                                <div className="text-sm font-medium">Lead Management</div>
                            </div>
                            <div className="text-center space-y-3">
                                <div className="flex justify-center">
                                    <div className="p-4 bg-white/10 backdrop-blur-sm rounded-xl">
                                        <BookOpen className="w-8 h-8 text-white" />
                                    </div>
                                </div>
                                <div className="text-sm font-medium">Course Tracking</div>
                            </div>
                            <div className="text-center space-y-3">
                                <div className="flex justify-center">
                                    <div className="p-4 bg-white/10 backdrop-blur-sm rounded-xl">
                                        <TrendingUp className="w-8 h-8 text-white" />
                                    </div>
                                </div>
                                <div className="text-sm font-medium">Analytics</div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Background Pattern */}
                <div className="absolute inset-0 opacity-10">
                    <div className="absolute top-20 left-20 w-64 h-64 bg-white rounded-full blur-3xl"></div>
                    <div className="absolute bottom-20 right-20 w-96 h-96 bg-white rounded-full blur-3xl"></div>
                </div>

                {/* Decorative Grid */}
                <div className="absolute inset-0 opacity-5">
                    <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
                        <defs>
                            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="white" strokeWidth="1" />
                            </pattern>
                        </defs>
                        <rect width="100%" height="100%" fill="url(#grid)" />
                    </svg>
                </div>
            </div>
        </div>
    )
}
