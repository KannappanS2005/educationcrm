"use client"

import { Button } from "@/components/ui/button"
import { ArrowLeft, Printer, Download, Trash2 } from "lucide-react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { toast } from "sonner"
import { useEffect, useState } from "react"
import { deletePoster, getPoster } from "@/actions/marketing"
import QRCode from "react-qr-code"

export default function CustomPosterPage() {
    const params = useParams()
    const router = useRouter()
    const id = params?.id as string
    const [poster, setPoster] = useState<any>(null)
    const [loading, setLoading] = useState(true)
    const [qrValue] = useState("https://docs.google.com/forms/d/1J6Nqf5kmju1cjH7Mw6A1L_r09wFVwQKR-ttDN33tESU/viewform")

    useEffect(() => {
        if (id) {
            getPoster(id).then(res => {
                if (res.success && res.data) {
                    setPoster(res.data)
                } else {
                    toast.error("Poster not found")
                }
                setLoading(false)
            })
        }
    }, [id])

    const handlePrint = () => {
        window.print()
    }

    const handleDelete = async () => {
        if (confirm("Are you sure you want to delete this poster?")) {
            const res = await deletePoster(id)
            if (res.success) {
                toast.success("Poster deleted")
                router.push("/dashboard/marketing/tools")
            } else {
                toast.error("Failed to delete poster")
            }
        }
    }

    if (loading) return <div className="p-8 text-center">Loading poster...</div>
    if (!poster) return <div className="p-8 text-center">Poster not found.</div>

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
                    <Button variant="destructive" onClick={handleDelete}>
                        <Trash2 className="w-4 h-4 mr-2" />
                        Delete
                    </Button>
                </div>
            </div>

            {/* Poster Container */}
            <div className="flex justify-center print:block print:w-full print:h-screen">
                <div
                    id="poster-custom"
                    className={`bg-white shadow-2xl print:shadow-none relative overflow-hidden print:m-0 print:w-full print:h-full flex flex-col`}
                    style={{
                        width: poster.type === 'portrait' ? '210mm' : '297mm',
                        height: poster.type === 'portrait' ? '297mm' : '210mm',
                    }}
                >
                    {/* Background Image */}
                    {poster.imageData && (
                        <img
                            src={poster.imageData}
                            alt="Poster Background"
                            className="absolute inset-0 w-full h-full object-cover z-0"
                        />
                    )}

                    {/* Content Overlay */}
                    {/* We can provide some default overlay if they want, but for "Upload Custom", mostly they upload the full design. 
                        However, they might want the QR code overlaid.
                        Let's put the QR code in a corner.
                    */}
                    <div className="absolute bottom-8 right-8 z-10 bg-white p-2 rounded-lg shadow-lg">
                        <QRCode
                            value={qrValue}
                            size={120}
                        />
                        <p className="text-[10px] text-center mt-1 font-bold">SCAN ME</p>
                    </div>

                    {/* Optional Name Overlay if they didn't put it in the image? 
                        The user said "ask names and all". Maybe they want to type the name on the poster?
                        For now, let's assume they uploaded the design. We just overlay the QR.
                    */}
                </div>
            </div>
        </div>
    )
}
