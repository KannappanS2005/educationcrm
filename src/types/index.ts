export interface Lead {
    id: string
    name: string
    email: string | null
    phone: string
    source: string
    status: string
    createdAt: Date
    updatedAt: Date
    interestedCourse?: {
        code: string
        id?: string
    } | null
    interestedCourseId?: string | null
}
