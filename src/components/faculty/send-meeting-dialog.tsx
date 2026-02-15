"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Loader2, Mail, Video, Send, Copy } from "lucide-react"
import { toast } from "sonner"
import { sendBulkEmail } from "@/actions/bulk-email"

interface SendMeetingDialogProps {
    recipients: { id: string; email: string; name: string }[]
    open: boolean
    onOpenChange: (open: boolean) => void
}

export function SendMeetingDialog({ recipients, open, onOpenChange }: SendMeetingDialogProps) {
    const [loading, setLoading] = useState(false)
    const [date, setDate] = useState("")
    const [time, setTime] = useState("")
    const [link, setLink] = useState("")
    const [description, setDescription] = useState("")

    const handleSend = () => {
        if (!date || !time || !link) {
            toast.error("Please provide date, time and GMeet link")
            return
        }

        const subject = `Meeting Invite: ${description.substring(0, 30)}...`
        const message = `
Hi there,

You are invited to a meeting.

📅 Date: ${date}
⏰ Time: ${time}
🔗 Link: ${link}

${description}

See you there!
        `.trim()

        const mailtoUrl = `mailto:?bcc=${recipients.map(r => r.email).join(',')}&subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`

        // Open default mail client in a new window to avoid hanging the current page
        window.open(mailtoUrl, '_blank')

        toast.success("Opening your email application...")
        onOpenChange(false)
    }

    const copyEmailsOnly = () => {
        const emailList = recipients.map(r => r.email).join(', ')
        navigator.clipboard.writeText(emailList)
        toast.success(`${recipients.length} emails copied to clipboard!`)
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[500px] bg-white dark:bg-gray-950">
                <DialogHeader>
                    <DialogTitle>Send Meeting Invite</DialogTitle>
                    <DialogDescription>
                        For large batches ({recipients.length} students), your mail app might load slowly. If it hangs, use <b>Copy Emails</b> and paste them manually.
                    </DialogDescription>
                </DialogHeader>

                <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="date" className="text-right">Date</Label>
                        <Input id="date" type="date" value={date} onChange={e => setDate(e.target.value)} className="col-span-3" />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="time" className="text-right">Time</Label>
                        <Input id="time" type="time" value={time} onChange={e => setTime(e.target.value)} className="col-span-3" />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="link" className="text-right">GMeet Link</Label>
                        <div className="col-span-3 relative">
                            <Video className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input
                                id="link"
                                placeholder="https://meet.google.com/..."
                                value={link}
                                onChange={e => setLink(e.target.value)}
                                className="pl-9"
                            />
                        </div>
                    </div>
                    <div className="grid grid-cols-4 items-start gap-4">
                        <Label htmlFor="desc" className="text-right pt-2">Description</Label>
                        <Textarea
                            id="desc"
                            className="col-span-3"
                            placeholder="Brief agenda or instructions..."
                            value={description}
                            onChange={(e: { target: { value: string } }) => setDescription(e.target.value)}
                        />
                    </div>
                </div>

                <DialogFooter className="flex flex-wrap items-center justify-end gap-2">
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>

                    <Button variant="outline" onClick={copyEmailsOnly} className="border-indigo-200 text-indigo-700 hover:bg-indigo-50">
                        <Copy className="mr-2 h-4 w-4" /> Copy Emails
                    </Button>

                    <Button variant="secondary" onClick={() => {
                        const subject = `Meeting Invite: ${description.substring(0, 30)}...`
                        const message = `
Hi there,

You are invited to a meeting.

📅 Date: ${date}
⏰ Time: ${time}
🔗 Link: ${link}

${description}

See you there!
                        `.trim()
                        const fullText = `Subject: ${subject}\n\n${message}\n\nRecipients (BCC): ${recipients.map(r => r.email).join(', ')}`
                        navigator.clipboard.writeText(fullText)
                        toast.success("Invite details copied to clipboard!")
                    }}>
                        <Copy className="mr-2 h-4 w-4" /> Copy Info
                    </Button>
                    <Button onClick={handleSend} className="bg-indigo-600 hover:bg-indigo-700 text-white">
                        <Mail className="mr-2 h-4 w-4" />
                        Open in Mail App
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
