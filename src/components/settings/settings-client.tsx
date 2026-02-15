"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { updateProfile, changePassword } from "@/actions/settings"
import { useFormStatus } from "react-dom"
import { Loader2, Camera, Lock, Save } from "lucide-react"

interface SettingsClientProps {
    user: {
        id: string
        name: string | null
        email: string | null
        image: string | null
        bio: string | null
        role: string
        preferences?: any
    }
}

function SubmitButton({ text = "Save Changes" }: { text?: string }) {
    const { pending } = useFormStatus()
    return (
        <Button disabled={pending} className="bg-blue-600 hover:bg-blue-700 text-white">
            {pending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
                <Save className="mr-2 h-4 w-4" />
            )}
            {text}
        </Button>
    )
}

export function SettingsClient({ user }: SettingsClientProps) {
    const [imagePreview, setImagePreview] = useState<string | null>(user.image)
    const [isUploading, setIsUploading] = useState(false)
    const [mounted, setMounted] = useState(false)

    useEffect(() => {
        setMounted(true)
    }, [])

    useEffect(() => {
        setImagePreview(user.image)
    }, [user.image])

    const handleUpdateProfile = async (formData: FormData) => {
        await updateProfile(formData)
    }

    const handleChangePassword = async (formData: FormData) => {
        await changePassword(formData)
    }

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

        setIsUploading(true)
        const formData = new FormData()
        formData.append("file", file)

        try {
            const res = await fetch("/api/upload", {
                method: "POST",
                body: formData
            })
            if (!res.ok) throw new Error("Upload failed")
            const data = await res.json()
            setImagePreview(data.url)
        } catch (error) {
            console.error("Upload error:", error)
            alert("Failed to upload image")
        } finally {
            setIsUploading(false)
        }
    }

    if (!mounted) return null;

    return (
        <div className="space-y-6">
            <div>
                <h3 className="text-lg font-medium">Settings</h3>
                <p className="text-sm text-muted-foreground">
                    Manage your account settings and profile information.
                </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
                {/* Left Column: Profile */}
                <Card>
                    <CardHeader>
                        <CardTitle>Profile</CardTitle>
                        <CardDescription>
                            This is how others will see you on the site.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <form action={handleUpdateProfile} className="space-y-6">
                            <div className="flex items-center gap-6">
                                <div className="relative group">
                                    <Avatar className="h-24 w-24">
                                        <AvatarImage src={imagePreview || ""} />
                                        <AvatarFallback className="text-xl">
                                            {user.name?.charAt(0) || "U"}
                                        </AvatarFallback>
                                    </Avatar>
                                    <Label
                                        htmlFor="avatar-upload"
                                        className="absolute inset-0 flex items-center justify-center bg-black/40 text-white opacity-0 group-hover:opacity-100 transition-opacity rounded-full cursor-pointer"
                                    >
                                        <Camera className="h-6 w-6" />
                                    </Label>
                                    <Input
                                        id="avatar-upload"
                                        type="file"
                                        className="hidden"
                                        accept="image/*"
                                        onChange={handleImageUpload}
                                        disabled={isUploading}
                                    />
                                    <input type="hidden" name="image" value={imagePreview || ""} />
                                </div>
                                <div className="space-y-1">
                                    <h4 className="text-sm font-medium">Profile Picture</h4>
                                    <p className="text-xs text-muted-foreground">
                                        Click to upload. JPG, PNG or GIF. Max 2MB.
                                    </p>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="name">Display Name</Label>
                                <Input id="name" name="name" defaultValue={user.name || ""} placeholder="Your name" />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="bio">Bio</Label>
                                <Textarea
                                    id="bio"
                                    name="bio"
                                    placeholder="Tell us a little bit about yourself"
                                    className="resize-none"
                                    defaultValue={user.bio || ""}
                                />
                                <p className="text-xs text-muted-foreground">
                                    This will be displayed on your public profile.
                                </p>
                            </div>
                            <SubmitButton text="Save Profile" />
                        </form>
                    </CardContent>
                </Card>

                {/* Right Column: Account & Security */}
                <Card>
                    <CardHeader>
                        <CardTitle>Account Security</CardTitle>
                        <CardDescription>
                            Manage your account credentials and security.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="space-y-4">
                            <div className="space-y-2">
                                <Label>Email Address</Label>
                                <div className="flex">
                                    <span className="flex h-10 w-full rounded-md border border-input bg-muted px-3 py-2 text-sm text-muted-foreground">
                                        {user.email}
                                    </span>
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label>Role</Label>
                                <div className="flex">
                                    <span className="flex h-10 w-full rounded-md border border-input bg-muted px-3 py-2 text-sm text-muted-foreground capitalize">
                                        {user.role.toLowerCase()}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="border-t pt-6">
                            <h4 className="text-sm font-medium mb-4 flex items-center gap-2">
                                <Lock className="h-4 w-4" /> Change Password
                            </h4>
                            <form action={handleChangePassword} className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="current">Current Password</Label>
                                    <Input id="current" name="currentPassword" type="password" />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="new">New Password</Label>
                                    <Input id="new" name="newPassword" type="password" />
                                </div>
                                <div className="pt-2">
                                    <SubmitButton text="Update Password" />
                                </div>
                            </form>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
