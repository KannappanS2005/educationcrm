"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { ArrowLeft, Download, Printer } from "lucide-react"
import QRCode from "react-qr-code"
import Link from "next/link"
import { useParams } from "next/navigation"
import { toast } from "sonner"
import { useEffect, useState } from "react"

export default function PosterPage() {
    const params = useParams()
    const type = params?.type as string
    const [qrValue] = useState("https://docs.google.com/forms/d/1J6Nqf5kmju1cjH7Mw6A1L_r09wFVwQKR-ttDN33tESU/viewform")

    // Ensure type is valid
    if (type !== 'portrait' && type !== 'landscape') {
        return <div className="p-8 text-center">Invalid poster type.</div>
    }

    const handlePrint = () => {
        window.print()
    }

    return (
        <div className="min-h-screen bg-slate-50 p-8 print:p-0 print:bg-white">
            {/* Header - Hide on print */}
            <div className="max-w-4xl mx-auto mb-8 flex items-center justify-between print:hidden">
                <Button variant="ghost" asChild>
                    <Link href="/dashboard/marketing/tools">
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Back to Tools
                    </Link>
                </Button>
                <div className="flex gap-2">
                    <Button variant="outline" onClick={handlePrint}>
                        <Printer className="w-4 h-4 mr-2" />
                        Print
                    </Button>
                    <Button onClick={() => toast.info("Use the Print button and 'Save as PDF' to download!")}>
                        <Download className="w-4 h-4 mr-2" />
                        Download PDF
                    </Button>
                </div>
            </div>

            {/* Poster Container */}
            <div className="flex justify-center print:block print:w-full print:h-screen">

                {/* Portrait Poster */}
                {type === 'portrait' && (
                    <div id="poster-portrait" className="w-[210mm] h-[297mm] bg-white shadow-2xl print:shadow-none flex flex-col items-center justify-between text-center relative overflow-hidden print:m-0 print:w-full print:h-full">
                        <div className="absolute top-0 left-0 w-full h-4 bg-blue-600"></div>

                        <div className="mt-20 space-y-6">
                            <h1 className="text-6xl font-extrabold text-blue-900 leading-tight tracking-tight">
                                MASTER<br />YOUR<br />FUTURE
                            </h1>
                            <div className="w-20 h-2 bg-blue-500 mx-auto"></div>
                            <p className="text-2xl text-gray-600 font-medium tracking-widest uppercase">
                                With EduFlow Tutor
                            </p>
                        </div>

                        <div className="space-y-4 mb-20">
                            <div className="bg-white p-6 rounded-3xl border-4 border-blue-100 shadow-sm inline-block">
                                <QRCode
                                    value={qrValue}
                                    size={300}
                                />
                            </div>
                            <p className="text-xl font-bold text-blue-900 uppercase tracking-wider">Scan to Register</p>
                        </div>

                        <div className="w-full space-y-6 mb-12">
                            <p className="text-lg text-gray-500 font-medium">
                                Personalized Tutoring • Expert Faculty • Proven Results
                            </p>
                        </div>
                        <div className="absolute bottom-0 left-0 w-full h-6 bg-blue-600"></div>
                    </div>
                )}

                {/* Landscape Poster */}
                {type === 'landscape' && (
                    <div id="poster-landscape" className="w-[297mm] h-[210mm] bg-white shadow-2xl print:shadow-none flex relative overflow-hidden print:m-0 print:w-full print:h-full">
                        {/* Left Side */}
                        <div className="w-[45%] p-16 flex flex-col justify-center bg-slate-900 text-white relative z-10">
                            <h1 className="text-6xl font-extrabold mb-8 text-blue-400 leading-tight">
                                EduFlow<br />Tutor
                            </h1>
                            <ul className="text-2xl space-y-4 text-gray-300 font-medium">
                                <li className="flex items-center gap-4">
                                    <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                                    Expert Tutors
                                </li>
                                <li className="flex items-center gap-4">
                                    <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                                    Customized Learning Plans
                                </li>
                                <li className="flex items-center gap-4">
                                    <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                                    Guaranteed Better Grades
                                </li>
                            </ul>
                        </div>

                        {/* Right Side */}
                        <div className="w-[55%] p-12 flex flex-col items-center justify-center bg-white relative">
                            <div className="absolute -left-12 top-0 bottom-0 w-24 bg-white skew-x-[-10deg]"></div>
                            <div className="relative z-10 flex flex-col items-center gap-6">
                                <div className="bg-white p-6 rounded-3xl border-2 border-gray-100 shadow-lg">
                                    <QRCode
                                        value={qrValue}
                                        size={250}
                                    />
                                </div>
                                <span className="text-xl font-bold text-gray-600 uppercase tracking-[0.2em] mt-4">
                                    Scan to Register
                                </span>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}
