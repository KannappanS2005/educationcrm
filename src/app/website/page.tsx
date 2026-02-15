"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { BookOpen, CheckCircle, ArrowRight } from "lucide-react"

export default function PublicWebsitePage() {
    return (
        <div className="min-h-screen bg-slate-50 flex flex-col">
            {/* Header */}
            <header className="bg-white border-b sticky top-0 z-50">
                <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-2 font-bold text-xl text-blue-600">
                        <BookOpen className="w-6 h-6" />
                        EduFlow Tutor
                    </div>
                    <nav className="hidden md:flex gap-6 text-sm font-medium text-gray-600">
                        <Link href="#features" className="hover:text-blue-600">Features</Link>
                        <Link href="#about" className="hover:text-blue-600">About</Link>
                        <Link href="#contact" className="hover:text-blue-600">Contact</Link>
                    </nav>
                    <Button asChild>
                        <Link href="https://docs.google.com/forms/d/1J6Nqf5kmju1cjH7Mw6A1L_r09wFVwQKR-ttDN33tESU/viewform" target="_blank">
                            Enroll Now
                        </Link>
                    </Button>
                </div>
            </header>

            <main className="flex-1">
                {/* Hero Section */}
                <section className="py-20 bg-gradient-to-b from-blue-50 to-white">
                    <div className="container mx-auto px-4 text-center space-y-6">
                        <h1 className="text-4xl md:text-6xl font-extrabold text-slate-900 tracking-tight">
                            Master Your Future with <span className="text-blue-600">EduFlow</span>
                        </h1>
                        <p className="text-lg md:text-xl text-slate-600 max-w-2xl mx-auto">
                            Personalized tutoring that adapts to your learning style. clear concepts, better grades, and a brighter future start here.
                        </p>
                        <div className="pt-4 flex justify-center gap-4">
                            <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-white" asChild>
                                <Link href="https://docs.google.com/forms/d/1J6Nqf5kmju1cjH7Mw6A1L_r09wFVwQKR-ttDN33tESU/viewform" target="_blank">
                                    Start Learning Today <ArrowRight className="ml-2 w-4 h-4" />
                                </Link>
                            </Button>
                            <Button size="lg" variant="outline" asChild>
                                <Link href="#features">Learn More</Link>
                            </Button>
                        </div>
                    </div>
                </section>

                {/* Features Grid */}
                <section id="features" className="py-20 bg-white">
                    <div className="container mx-auto px-4">
                        <h2 className="text-3xl font-bold text-center mb-12">Why Choose Us?</h2>
                        <div className="grid md:grid-cols-3 gap-8">
                            {[
                                { title: "Expert Tutors", desc: "Learn from the best in the field with years of experience." },
                                { title: "Customized Plans", desc: "Study plans tailored specifically to your goals and pace." },
                                { title: "Proven Results", desc: "90% of our students see grade improvements in 3 months." }
                            ].map((f, i) => (
                                <div key={i} className="p-6 rounded-xl border bg-slate-50 hover:shadow-lg transition-all">
                                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                                        <CheckCircle className="w-6 h-6 text-blue-600" />
                                    </div>
                                    <h3 className="text-xl font-bold mb-2">{f.title}</h3>
                                    <p className="text-slate-600">{f.desc}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Call to Action */}
                <section className="py-20 bg-blue-600 text-white text-center">
                    <div className="container mx-auto px-4 space-y-6">
                        <h2 className="text-3xl font-bold">Ready to Excel?</h2>
                        <p className="text-blue-100 max-w-xl mx-auto">
                            Join hundreds of successful students who transformed their academic journey with EduFlow Tutor.
                        </p>
                        <Button size="lg" variant="secondary" className="bg-white text-blue-600 hover:bg-blue-50" asChild>
                            <Link href="https://docs.google.com/forms/d/1J6Nqf5kmju1cjH7Mw6A1L_r09wFVwQKR-ttDN33tESU/viewform" target="_blank">
                                Register Now
                            </Link>
                        </Button>
                    </div>
                </section>
            </main>

            <footer className="bg-slate-900 text-slate-400 py-8 text-center text-sm">
                <p>&copy; 2024 EduFlow Tutor. All rights reserved.</p>
            </footer>
        </div>
    )
}
