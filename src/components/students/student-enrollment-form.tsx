"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { convertLeadToStudent } from "@/actions/student"
import { Loader2, ArrowLeft, Check } from "lucide-react"
import { toast } from "sonner"

interface StudentEnrollmentFormProps {
    lead: {
        id: string
        name: string
        phone: string
        email: string | null
        interestedCourseId: string | null
    }
    courses: {
        id: string
        name: string
        fees: number
    }[]
}

export function StudentEnrollmentForm({ lead, courses }: StudentEnrollmentFormProps) {
    const router = useRouter()
    const [loading, setLoading] = useState(false)
    const [selectedCourseId, setSelectedCourseId] = useState(lead.interestedCourseId || "")
    const [totalFee, setTotalFee] = useState<number | "">(() => {
        if (lead.interestedCourseId) {
            const course = courses.find(c => c.id === lead.interestedCourseId)
            return course?.fees || ""
        }
        return ""
    })

    const handleCourseChange = (courseId: string) => {
        setSelectedCourseId(courseId)
        const course = courses.find(c => c.id === courseId)
        if (course) {
            setTotalFee(course.fees)
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!selectedCourseId || !totalFee) {
            toast.error("Please fill in all required fields")
            return
        }

        setLoading(true)
        try {
            const result = await convertLeadToStudent(lead.id, Number(totalFee), selectedCourseId)

            if (result.success) {
                toast.success("Student enrolled successfully!")
                // Force a refresh to update server components
                router.refresh()
                // Redirect to students list
                router.push("/dashboard/students")
            } else {
                toast.error(result.error || "Failed to enroll student")
            }
        } catch (error) {
            toast.error("Something went wrong")
            console.error(error)
        } finally {
            setLoading(false)
        }
    }

    return (
        <Card className="w-full max-w-2xl mx-auto">
            <CardHeader>
                <div className="flex items-center gap-4 mb-2">
                    <Button variant="ghost" size="icon" onClick={() => router.back()}>
                        <ArrowLeft className="w-4 h-4" />
                    </Button>
                    <div>
                        <CardTitle>Enroll Student</CardTitle>
                        <CardDescription>Convert lead to student and set up fee structure</CardDescription>
                    </div>
                </div>
            </CardHeader>
            <form onSubmit={handleSubmit}>
                <CardContent className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Read-only Lead Info */}
                        <div className="space-y-2">
                            <Label>Full Name</Label>
                            <Input value={lead.name} disabled className="bg-gray-50" />
                        </div>
                        <div className="space-y-2">
                            <Label>Phone Number</Label>
                            <Input value={lead.phone} disabled className="bg-gray-50" />
                        </div>
                        <div className="space-y-2 md:col-span-2">
                            <Label>Email Address</Label>
                            <Input value={lead.email || "-"} disabled className="bg-gray-50" />
                        </div>

                        {/* Enrollment Details */}
                        <div className="space-y-2">
                            <Label>Select Course</Label>
                            <Select
                                value={selectedCourseId}
                                onValueChange={handleCourseChange}
                                disabled={!!lead.interestedCourseId}
                                required
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Choose a course..." />
                                </SelectTrigger>
                                <SelectContent>
                                    {courses.map((course) => (
                                        <SelectItem key={course.id} value={course.id}>
                                            {course.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label>Agreed Total Fee (₹)</Label>
                            <Input
                                type="number"
                                placeholder="Enter total fee amount"
                                value={totalFee}
                                onChange={(e) => setTotalFee(Number(e.target.value))}
                                required
                                min="0"
                            />
                            <p className="text-xs text-muted-foreground">
                                Edit this if you offered a discount on the standard fee.
                            </p>
                        </div>
                    </div>
                </CardContent>
                <CardFooter className="flex justify-between border-t pt-6">
                    <Button type="button" variant="outline" onClick={() => router.back()}>
                        Cancel
                    </Button>
                    <Button type="submit" disabled={loading} className="bg-green-600 hover:bg-green-700 text-white">
                        {loading ? (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        ) : (
                            <Check className="mr-2 h-4 w-4" />
                        )}
                        Confirm Enrollment
                    </Button>
                </CardFooter>
            </form>
        </Card>
    )
}
