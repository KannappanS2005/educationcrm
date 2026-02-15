import { StatCard } from "../stat-card"

interface FacultyOverviewCardsProps {
    data: {
        totalStudents: number
        totalCourses: number
        totalBatches: number
        batchesTaken: number
        courseNames?: string[]
    }
}

export function FacultyOverviewCards({ data }: FacultyOverviewCardsProps) {
    const coursesList = data.courseNames?.join(", ") || "Active subjects"

    return (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <StatCard
                title="My Students"
                value={data.totalStudents.toString()}
                iconName="Users"
                description="Enrolled in your courses"
                gradientClass="bg-gradient-to-br from-blue-600 to-indigo-700"
                delay={0}
            />

            <StatCard
                title="My Courses"
                value={data.totalCourses.toString()}
                iconName="BookOpen"
                description={coursesList}
                gradientClass="bg-gradient-to-br from-purple-600 to-violet-800"
                delay={0.1}
            />

            <StatCard
                title="Active Batches"
                value={data.totalBatches.toString()}
                iconName="Layers"
                description="Ongoing classes"
                gradientClass="bg-gradient-to-br from-orange-500 to-amber-700"
                delay={0.2}
            />

            <StatCard
                title="Batches Taken"
                value={data.batchesTaken.toString()}
                iconName="History"
                description="Total batches handled"
                gradientClass="bg-gradient-to-br from-green-500 to-teal-700"
                delay={0.3}
            />
        </div>
    )
}
