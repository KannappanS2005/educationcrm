"use strict";
"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Search, BookOpen, Users, Clock, GraduationCap } from "lucide-react";

interface Course {
    id: string;
    name: string;
    code: string;
    fees: number;
    duration: string | null;
    description: string | null;
    _count: {
        students: number;
    };
}

interface FacultyCoursesClientProps {
    courses: Course[];
}

export function FacultyCoursesClient({ courses }: FacultyCoursesClientProps) {
    const [searchQuery, setSearchQuery] = useState("");

    const filteredCourses = courses.filter((course) =>
        course.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        course.code.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="space-y-6 fade-in">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-gray-900">My Courses</h1>
                    <p className="text-muted-foreground mt-1">
                        View and manage the courses you are assigned to.
                    </p>
                </div>
                <div className="relative w-full md:w-64">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
                    <Input
                        placeholder="Search courses..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-9 bg-white"
                    />
                </div>
            </div>

            {/* Courses Grid */}
            <div className="grid gap-6">
                {filteredCourses.length === 0 ? (
                    <Card className="bg-gray-50 border-dashed">
                        <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                            <BookOpen className="h-12 w-12 text-gray-300 mb-4" />
                            <h3 className="text-lg font-medium text-gray-900">No courses found</h3>
                            <p className="text-sm text-gray-500 max-w-sm mt-2">
                                You haven't been assigned to any courses matching your search.
                            </p>
                        </CardContent>
                    </Card>
                ) : (
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {filteredCourses.map((course) => (
                            <Card key={course.id} className="hover:shadow-lg transition-all border-none shadow-md overflow-hidden group">
                                <div className="h-2 bg-gradient-to-r from-blue-500 to-indigo-600" />
                                <CardHeader className="pb-4">
                                    <div className="flex justify-between items-start">
                                        <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                                            {course.code}
                                        </Badge>
                                        <Badge variant="secondary" className="bg-green-100 text-green-800 hover:bg-green-100">
                                            Active
                                        </Badge>
                                    </div>
                                    <CardTitle className="text-xl mt-2 line-clamp-1" title={course.name}>
                                        {course.name}
                                    </CardTitle>
                                    <CardDescription className="line-clamp-2 min-h-[2.5rem]">
                                        {course.description || "No description provided."}
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                                        <div className="flex items-center text-gray-600">
                                            <Users className="h-4 w-4 mr-1.5 text-gray-400" />
                                            <span className="text-sm font-medium">{course._count.students} Students</span>
                                        </div>
                                        <div className="text-sm font-semibold text-gray-900">
                                            {course.duration ? (
                                                <span className="flex items-center text-xs font-normal text-gray-500 mr-2">
                                                    <Clock className="w-3 h-3 mr-1" />
                                                    {course.duration}
                                                </span>
                                            ) : null}
                                            ₹{course.fees.toLocaleString()}
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
