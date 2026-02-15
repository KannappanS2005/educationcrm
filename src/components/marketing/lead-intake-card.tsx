"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ExternalLink, FileText, Copy } from "lucide-react"
import { toast } from "sonner"

export function LeadIntakeCard() {
    const links = {
        edit: "https://docs.google.com/forms/d/1J6Nqf5kmju1cjH7Mw6A1L_r09wFVwQKR-ttDN33tESU/edit",
        view: "https://docs.google.com/forms/d/1J6Nqf5kmju1cjH7Mw6A1L_r09wFVwQKR-ttDN33tESU/viewform"
    }

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text)
        toast.success("Link copied to clipboard!")
    }

    return (
        <Card className="col-span-1 border-t-4 border-t-purple-500 shadow-sm hover:shadow-md transition-shadow">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-purple-600" />
                    Lead Intake Form
                </CardTitle>
                <CardDescription>Manage your student registration form.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="bg-purple-50 p-4 rounded-lg flex items-center justify-between border border-purple-100">
                    <div className="flex items-center gap-3">
                        <div className="bg-white p-2 rounded-full shadow-sm">
                            <img src="https://www.gstatic.com/images/branding/product/1x/forms_2020q4_48dp.png" alt="Forms" className="w-6 h-6" />
                        </div>
                        <div className="space-y-0.5">
                            <h3 className="font-semibold text-sm">Google Form</h3>
                            <p className="text-xs text-purple-700">Accepting responses</p>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                    <Button className="w-full" variant="secondary" onClick={() => window.open(links.edit, '_blank')}>
                        <ExternalLink className="w-4 h-4 mr-2" />
                        Edit Form
                    </Button>
                    <Button className="w-full bg-purple-600 hover:bg-purple-700 text-white" onClick={() => copyToClipboard(links.view)}>
                        <Copy className="w-4 h-4 mr-2" />
                        Copy Link
                    </Button>
                </div>
            </CardContent>
        </Card>
    )
}
