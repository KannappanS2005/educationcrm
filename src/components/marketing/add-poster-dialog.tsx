"use client"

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
import { PlusCircle, Upload, Loader2, FileImage } from "lucide-react"
import { useState, useRef } from "react"
import { toast } from "sonner"
import { addPoster } from "@/actions/marketing"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export function AddPosterDialog() {
    const [open, setOpen] = useState(false)
    const [loading, setLoading] = useState(false)
    const [name, setName] = useState("")
    const [type, setType] = useState("portrait")
    const [preview, setPreview] = useState<string | null>(null)
    const fileInputRef = useRef<HTMLInputElement>(null)

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

        if (file.size > 1024 * 1024) { // 1MB limit
            toast.error("File size must be less than 1MB")
            return
        }

        const reader = new FileReader()
        reader.onloadend = () => {
            setPreview(reader.result as string)
        }
        reader.readAsDataURL(file)
    }

    const handleSubmit = async () => {
        if (!name || !preview) {
            toast.error("Please provide a name and upload an image.")
            return
        }

        setLoading(true)
        try {
            const res = await addPoster({ name, type, imageData: preview })
            if (res.success) {
                toast.success("Poster added successfully!")
                setOpen(false)
                setName("")
                setPreview(null)
            } else {
                toast.error(res.error || "Failed to add poster")
            }
        } catch (error) {
            toast.error("Something went wrong")
        } finally {
            setLoading(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="ghost" className="w-full border-dashed border-2 text-muted-foreground hover:text-orange-600 hover:border-orange-300">
                    <PlusCircle className="w-4 h-4 mr-2" />
                    Add New Poster
                </Button>
            </DialogTrigger>
            <DialogContent className="bg-white dark:bg-slate-900 sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Add New Poster</DialogTitle>
                    <DialogDescription>
                        Upload your custom poster design. It will be saved for printing.
                    </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                    <div className="space-y-2">
                        <Label>Poster Name</Label>
                        <Input
                            placeholder="e.g. Diwali Special"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="bg-white dark:bg-slate-950"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label>Orientation</Label>
                        <Select value={type} onValueChange={setType}>
                            <SelectTrigger className="bg-white dark:bg-slate-950">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="bg-white dark:bg-slate-900">
                                <SelectItem value="portrait">Portrait</SelectItem>
                                <SelectItem value="landscape">Landscape</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label>Upload Image (Max 1MB)</Label>
                        <div
                            className="border-2 border-dashed rounded-lg p-6 flex flex-col items-center justify-center cursor-pointer hover:bg-slate-50 transition-colors"
                            onClick={() => fileInputRef.current?.click()}
                        >
                            {preview ? (
                                <img src={preview} alt="Preview" className="max-h-[200px] object-contain rounded" />
                            ) : (
                                <div className="text-center text-muted-foreground">
                                    <Upload className="w-8 h-8 mx-auto mb-2 opacity-50" />
                                    <span className="text-sm">Click to upload image</span>
                                </div>
                            )}
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={handleFileChange}
                            />
                        </div>
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                    <Button onClick={handleSubmit} disabled={loading}>
                        {loading && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
                        Save Poster
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
