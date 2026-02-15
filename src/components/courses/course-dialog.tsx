"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { updateCourse, createCourse } from "@/actions/course"
import { Loader2 } from "lucide-react"

interface Course {
    id: string
    name: string
    code: string
    fees: number
    duration: string | null
    description: string | null
}

interface CourseDialogProps {
    course: Course | null // null means adding new course
    open: boolean
    onOpenChange: (open: boolean) => void
    onSaved?: () => void
}

export function CourseDialog({ course, open, onOpenChange, onSaved }: CourseDialogProps) {
    const [loading, setLoading] = useState(false)
    const [formData, setFormData] = useState({
        name: '',
        code: '',
        fees: 0,
        duration: '',
        description: ''
    })

    // Reset form when opening for new course or switching courses
    // In a real app we'd use useEffect, but simple logic here:
    if (open && !loading) {
        if (course && (formData.name !== course.name || formData.code !== course.code)) {
            // Only if switching TO an existing course
            // This is a bit hacky for "render loop", let's fix it properly with a key on the parent
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        try {
            if (course) {
                // Edit mode
                await updateCourse(course.id, formData)
            } else {
                // Create mode
                await createCourse(formData)
            }
            onOpenChange(false)
            onSaved?.()
        } finally {
            setLoading(false)
        }
    }

    // Effect to sync prop to state only when dialog opens
    // We'll rely on the parent safely resetting us via `key` prop or we check if `course` changed
    // For simplicity, let's just use the prop on mount if we assume Key changes
    useState(() => {
        if (course) {
            setFormData({
                name: course.name,
                code: course.code,
                fees: course.fees,
                duration: course.duration || '',
                description: course.description || ''
            })
        } else {
            setFormData({
                name: '',
                code: '',
                fees: 0,
                duration: '',
                description: ''
            })
        }
    })

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px] bg-white text-gray-900">
                <DialogHeader>
                    <DialogTitle>{course ? 'Edit Course' : 'Add New Course'}</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="name">Course Name</Label>
                        <Input
                            id="name"
                            value={formData.name}
                            onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                            placeholder="e.g. Full Stack Development"
                            required
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="code">Course Code</Label>
                            <Input
                                id="code"
                                value={formData.code}
                                onChange={(e) => setFormData(prev => ({ ...prev, code: e.target.value }))}
                                placeholder="e.g. FSD-101"
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="fees">Fees (₹)</Label>
                            <Input
                                id="fees"
                                type="number"
                                value={formData.fees}
                                onChange={(e) => setFormData(prev => ({ ...prev, fees: Number(e.target.value) }))}
                                required
                            />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="duration">Duration</Label>
                        <Input
                            id="duration"
                            value={formData.duration}
                            onChange={(e) => setFormData(prev => ({ ...prev, duration: e.target.value }))}
                            placeholder="e.g. 6 months"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="description">Description</Label>
                        <Textarea
                            id="description"
                            value={formData.description}
                            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                            placeholder="Brief description of the course..."
                        />
                    </div>
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={loading} className="bg-blue-600 hover:bg-blue-700 text-white">
                            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Save Changes
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
