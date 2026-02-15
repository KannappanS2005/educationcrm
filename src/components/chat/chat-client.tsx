"use client"

import { useState, useEffect, useRef } from "react"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Send, Paperclip, FileText, Search, Image as ImageIcon, RefreshCcw } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { sendMessage, getConversation, getUnreadCounts, markConversationAsRead, getLastMessages } from "@/actions/chat"
import { Role } from "@prisma/client"

interface User {
    id: string
    name: string | null
    email: string | null
    role: Role | string
}

interface Message {
    id: string
    content: string
    senderId: string
    receiverId: string
    attachmentUrl?: string | null
    attachmentType?: string | null
    createdAt: Date
}

interface ChatClientProps {
    currentUser: {
        id: string
        name?: string | null
        email?: string | null
    }
    users: User[]
}

export function ChatClient({ currentUser, users }: ChatClientProps) {
    const [selectedUser, setSelectedUser] = useState<User | null>(null)
    const [messages, setMessages] = useState<Message[]>([])
    const [searchQuery, setSearchQuery] = useState("")
    const [isLoadingMessages, setIsLoadingMessages] = useState(false)
    const [selectedFile, setSelectedFile] = useState<File | null>(null)
    const [isUploading, setIsUploading] = useState(false)

    const [unreadCounts, setUnreadCounts] = useState<Record<string, number>>({})
    const [lastMessages, setLastMessages] = useState<Record<string, any>>({})
    const scrollRef = useRef<HTMLDivElement>(null)
    const formRef = useRef<HTMLFormElement>(null)

    const filteredUsers = users.filter(u =>
        u.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        u.email?.toLowerCase().includes(searchQuery.toLowerCase())
    )

    useEffect(() => {
        let isMounted = true

        // Initial fetch of unread counts and last messages
        Promise.all([getUnreadCounts(), getLastMessages()]).then(([counts, predictions]) => {
            if (isMounted) {
                setUnreadCounts(counts as Record<string, number>)
                setLastMessages(predictions as Record<string, any>)
            }
        })

        const interval = setInterval(() => {
            Promise.all([getUnreadCounts(), getLastMessages()]).then(([counts, predictions]) => {
                if (isMounted) {
                    setUnreadCounts(counts as Record<string, number>)
                    setLastMessages(predictions as Record<string, any>)
                }
            })
        }, 5000)

        return () => {
            isMounted = false
            clearInterval(interval)
        }
    }, [])

    useEffect(() => {
        if (selectedUser) {
            let isMounted = true;
            setIsLoadingMessages(true)
            setMessages([]) // Clear previous messages immediately

            // Mark as read immediately when selecting user
            markConversationAsRead(selectedUser.id).then(() => {
                if (isMounted) {
                    // Update local state to remove dot immediately
                    setUnreadCounts(prev => ({
                        ...prev,
                        [selectedUser.id]: 0
                    }))
                }
            })

            getConversation(selectedUser.id).then(msgs => {
                if (isMounted) {
                    setMessages(msgs as any)
                    setIsLoadingMessages(false)
                }
            })

            // Poll for new messages every 2 seconds
            const interval = setInterval(() => {
                getConversation(selectedUser.id).then(msgs => {
                    if (isMounted) {
                        setMessages(msgs as any)

                        // Also mark as read periodically while chat is open
                        markConversationAsRead(selectedUser.id)
                    }
                })
            }, 2000)

            return () => {
                isMounted = false
                clearInterval(interval)
            }
        }
    }, [selectedUser])

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight
        }
    }, [messages])

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files?.[0]) {
            setSelectedFile(e.target.files[0])
        }
    }

    const handleSendMessage = async (formData: FormData) => {
        if (!selectedUser) return

        let content = formData.get("content") as string
        let attachmentUrl = ""
        let attachmentType = ""

        if (!content && !selectedFile) return

        setIsUploading(true)

        let newMessage: Message | undefined

        try {
            // Upload file if selected
            if (selectedFile) {
                const uploadFormData = new FormData()
                uploadFormData.append("file", selectedFile)

                const response = await fetch("/api/upload", {
                    method: "POST",
                    body: uploadFormData,
                })

                if (!response.ok) throw new Error("Upload failed")

                const data = await response.json()
                attachmentUrl = data.url
                attachmentType = selectedFile.type.includes('pdf') ? 'PDF' : 'IMAGE'

                // If no text content, add default text
                if (!content) {
                    content = `Sent a file: ${selectedFile.name}`
                }
            }

            newMessage = {
                id: 'temp-' + Date.now(),
                content: content || "",
                senderId: currentUser.id,
                receiverId: selectedUser.id,
                createdAt: new Date(),
                attachmentUrl: attachmentUrl || null,
                attachmentType: attachmentType || null
            }

            setMessages(prev => [...prev, newMessage!])
            formRef.current?.reset()
            setSelectedFile(null)

            const finalFormData = new FormData()
            finalFormData.append("content", content)
            finalFormData.append("receiverId", selectedUser.id)
            finalFormData.append("attachmentUrl", attachmentUrl)
            finalFormData.append("attachmentType", attachmentType)

            await sendMessage(finalFormData)
        } catch (error) {
            console.error("Error sending message:", error)
            alert("Failed to send message")
            // Remove the optimistic message on error
            if (newMessage) {
                setMessages(prev => prev.filter(msg => msg.id !== newMessage!.id))
            }
        } finally {
            setIsUploading(false)
        }
    }

    const formatTime = (date: Date) => {
        const d = new Date(date)
        const now = new Date()
        const diff = now.getTime() - d.getTime()
        const days = Math.floor(diff / (1000 * 60 * 60 * 24))

        if (days === 0) {
            return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        } else if (days === 1) {
            return 'Yesterday'
        } else {
            return d.toLocaleDateString()
        }
    }


    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex h-[calc(100vh-140px)] bg-white/50 dark:bg-slate-900/50 backdrop-blur-xl rounded-[2.5rem] border border-white/20 dark:border-slate-800/50 overflow-hidden shadow-2xl p-1"
        >
            {/* Sidebar - Users List */}
            <div className="w-80 border-r border-white/20 dark:border-slate-800/50 flex flex-col bg-slate-50/50 dark:bg-slate-950/20 backdrop-blur-md">
                <div className="p-6 border-b border-white/20 dark:border-slate-800/50 bg-white/40 dark:bg-slate-900/40">
                    <h2 className="text-xl font-black text-slate-900 dark:text-white mb-6 flex items-center gap-2">
                        <div className="p-1.5 bg-indigo-600 rounded-lg shadow-lg">
                            <Send className="w-4 h-4 text-white" />
                        </div>
                        Messages
                    </h2>
                    <div className="relative group/search">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within/search:text-indigo-500 transition-colors" />
                        <Input
                            placeholder="Search colleagues..."
                            className="pl-9 h-11 bg-white/50 dark:bg-slate-800/50 border-white/20 dark:border-slate-800/50 rounded-xl focus-visible:ring-indigo-500/20 transition-all placeholder:text-slate-400 font-medium text-xs"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                </div>

                <ScrollArea className="flex-1 px-3 py-4">
                    <div className="space-y-2">
                        {filteredUsers.map(user => {
                            const isSelected = selectedUser?.id === user.id
                            const hasUnread = (unreadCounts[user.id] || 0) > 0
                            return (
                                <motion.button
                                    whileHover={{ x: 4 }}
                                    whileTap={{ scale: 0.98 }}
                                    key={user.id}
                                    onClick={() => setSelectedUser(user)}
                                    className={`w-full flex items-center gap-3 p-3.5 rounded-2xl transition-all duration-300 text-left
                                        ${isSelected ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-200 dark:shadow-none translate-x-1' : 'hover:bg-white/80 dark:hover:bg-slate-800/50 text-slate-700 dark:text-slate-300'}
                                    `}
                                >
                                    <div className="relative shrink-0">
                                        <Avatar className={`w-11 h-11 border-2 transition-colors ${isSelected ? 'border-white/30' : 'border-slate-100 dark:border-slate-800'}`}>
                                            <AvatarFallback className={isSelected ? 'bg-white/20 text-white' : 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 font-black'}>
                                                {user.name?.charAt(0) || "U"}
                                            </AvatarFallback>
                                        </Avatar>
                                        {hasUnread && (
                                            <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 bg-red-500 border-2 border-white dark:border-slate-900 rounded-full animate-pulse shadow-sm"></span>
                                        )}
                                    </div>

                                    <div className="flex-1 min-w-0">
                                        <div className="flex justify-between items-center mb-0.5">
                                            <p className={`font-bold truncate text-sm tracking-tight ${isSelected ? 'text-white' : 'text-slate-900 dark:text-slate-100'}`}>
                                                {user.name || "Unknown"}
                                            </p>
                                            {lastMessages[user.id] && (
                                                <span className={`text-[9px] font-black uppercase tracking-tighter ${isSelected ? 'text-white/60' : 'text-slate-400'}`}>
                                                    {formatTime(lastMessages[user.id].createdAt)}
                                                </span>
                                            )}
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <p className={`text-[11px] truncate pr-2 font-medium ${isSelected ? 'text-white/80' : 'text-slate-500 dark:text-slate-400'}`}>
                                                {lastMessages[user.id] ? (
                                                    <span>
                                                        {lastMessages[user.id].isMe && "You: "}
                                                        {lastMessages[user.id].attachmentType
                                                            ? (lastMessages[user.id].attachmentType === 'PDF' ? '📎 PDF Document' : '📷 Image')
                                                            : lastMessages[user.id].content}
                                                    </span>
                                                ) : (
                                                    <span className="italic opacity-50">No conversation yet</span>
                                                )}
                                            </p>
                                            {hasUnread && !isSelected && (
                                                <span className="bg-red-500 text-white text-[9px] font-black px-1.5 py-0.5 rounded-full min-w-[1.25rem] text-center shadow-sm">
                                                    {unreadCounts[user.id]}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </motion.button>
                            )
                        })}
                    </div>
                </ScrollArea>
            </div>

            {/* Chat Area */}
            <div className="flex-1 flex flex-col bg-white/30 dark:bg-slate-900/20 backdrop-blur-sm">
                <AnimatePresence mode="wait">
                    {selectedUser ? (
                        <motion.div
                            key={selectedUser.id}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="flex-1 flex flex-col"
                        >
                            {/* Chat Header */}
                            <div className="h-20 border-b border-white/20 dark:border-slate-800/50 bg-white/40 dark:bg-slate-900/40 flex items-center px-8 justify-between shrink-0">
                                <div className="flex items-center gap-4">
                                    <Avatar className="w-10 h-10 border-2 border-indigo-100 dark:border-indigo-900/30">
                                        <AvatarFallback className="bg-indigo-50 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400 font-black">
                                            {selectedUser.name?.charAt(0) || "U"}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <h3 className="font-bold text-slate-900 dark:text-white tracking-tight">{selectedUser.name}</h3>
                                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">{selectedUser.role.toLowerCase()}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="rounded-xl hover:bg-white/50 dark:hover:bg-slate-800"
                                        onClick={() => {
                                            setIsLoadingMessages(true)
                                            getConversation(selectedUser.id).then(msgs => {
                                                setMessages(msgs as any)
                                                setIsLoadingMessages(false)
                                            })
                                        }}
                                    >
                                        <RefreshCcw className="w-4.5 h-4.5 text-slate-400" />
                                    </Button>
                                </div>
                            </div>

                            {/* Messages List */}
                            <ScrollArea className="flex-1">
                                <div className="p-8 space-y-6" ref={scrollRef}>
                                    {messages.map((msg, idx) => {
                                        const isMe = msg.senderId === currentUser.id
                                        return (
                                            <motion.div
                                                key={msg.id}
                                                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                                transition={{ delay: idx * 0.05 }}
                                                className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
                                            >
                                                <div className={`max-w-[75%] rounded-[1.5rem] px-5 py-4 shadow-xl shadow-slate-200/20 dark:shadow-none group relative ${isMe
                                                    ? 'bg-indigo-600 text-white rounded-br-[0.2rem]'
                                                    : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-100 dark:border-slate-700 rounded-bl-[0.2rem]'
                                                    }`}>

                                                    {msg.attachmentUrl && (
                                                        <a
                                                            href={msg.attachmentUrl}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className={`mb-3 p-3 rounded-2xl flex items-center gap-3 hover:scale-[1.02] transition-all cursor-pointer text-inherit no-underline ${isMe ? 'bg-white/10' : 'bg-slate-50 dark:bg-slate-900'}`}
                                                        >
                                                            <div className={`p-2.5 rounded-xl shadow-sm ${isMe ? 'bg-white/20' : 'bg-white dark:bg-slate-800'}`}>
                                                                {msg.attachmentType === 'PDF' ? (
                                                                    <FileText className="w-5 h-5 text-indigo-500" />
                                                                ) : (
                                                                    <ImageIcon className="w-5 h-5 text-indigo-500" />
                                                                )}
                                                            </div>
                                                            <div className="text-xs">
                                                                <p className="font-bold opacity-100 truncate max-w-[150px]">
                                                                    {msg.attachmentType === 'PDF' ? 'Document.pdf' : 'Image_Asset.jpg'}
                                                                </p>
                                                                <p className={`text-[10px] font-black uppercase tracking-widest ${isMe ? 'opacity-60' : 'text-slate-400'}`}>Preview File</p>
                                                            </div>
                                                        </a>
                                                    )}

                                                    <p className="text-sm leading-relaxed whitespace-pre-wrap font-medium">{msg.content}</p>
                                                    <p className={`text-[9px] mt-2 font-black uppercase tracking-widest ${isMe ? 'text-indigo-200/70' : 'text-slate-400'}`}>
                                                        {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                    </p>
                                                </div>
                                            </motion.div>
                                        )
                                    })}

                                    {isLoadingMessages && messages.length === 0 && (
                                        <div className="flex flex-col items-center justify-center py-20 text-slate-400">
                                            <div className="w-10 h-10 border-4 border-indigo-600/20 border-t-indigo-600 rounded-full animate-spin mb-4" />
                                            <p className="text-[10px] font-black uppercase tracking-[0.3em]">Syncing conversation</p>
                                        </div>
                                    )}

                                    {messages.length === 0 && !isLoadingMessages && (
                                        <div className="text-center py-20 text-slate-400 flex flex-col items-center">
                                            <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-3xl flex items-center justify-center mb-4 transition-transform hover:scale-110">
                                                <Send className="w-6 h-6 rotate-12" />
                                            </div>
                                            <h4 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Pure silence</h4>
                                            <p className="text-sm max-w-[200px] font-medium leading-relaxed">Break the ice and send the first message to {selectedUser.name}.</p>
                                        </div>
                                    )}
                                </div>
                            </ScrollArea>

                            {/* Input Area */}
                            <div className="p-6 bg-white/40 dark:bg-slate-900/40 border-t border-white/20 dark:border-slate-800/50">
                                {selectedFile && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className="mb-4 px-4 py-3 bg-indigo-50/80 dark:bg-indigo-900/20 backdrop-blur-md border border-indigo-100/50 dark:border-indigo-800/50 rounded-2xl flex items-center justify-between w-fit max-w-full shadow-lg"
                                    >
                                        <div className="flex items-center gap-3 truncate">
                                            <div className="p-1.5 bg-indigo-600 rounded-lg">
                                                <Paperclip className="w-3.5 h-3.5 text-white" />
                                            </div>
                                            <span className="text-xs font-bold text-indigo-700 dark:text-indigo-300 truncate max-w-[200px]">{selectedFile.name}</span>
                                        </div>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            className="h-8 w-8 p-0 ml-4 text-indigo-400 hover:text-indigo-700 hover:bg-indigo-100 rounded-xl"
                                            onClick={() => setSelectedFile(null)}
                                        >
                                            <RefreshCcw className="w-4 h-4 rotate-45" />
                                        </Button>
                                    </motion.div>
                                )}
                                <form
                                    ref={formRef}
                                    action={handleSendMessage}
                                    className="flex items-center gap-3 max-w-5xl mx-auto"
                                >
                                    <input type="hidden" name="receiverId" value={selectedUser.id} />

                                    <input
                                        type="file"
                                        id="file-upload"
                                        className="hidden"
                                        onChange={handleFileSelect}
                                        accept="*"
                                    />
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        className="w-12 h-12 rounded-[1.25rem] text-slate-500 hover:text-indigo-600 hover:bg-white dark:hover:bg-slate-800 shadow-sm transition-all active:scale-90"
                                        onClick={() => document.getElementById('file-upload')?.click()}
                                        disabled={isUploading}
                                    >
                                        <Paperclip className="w-5 h-5" />
                                    </Button>

                                    <div className="flex-1 relative">
                                        <Input
                                            name="content"
                                            placeholder={isUploading ? "Transmitting data..." : "Write something meaningful..."}
                                            className="h-12 bg-white/70 dark:bg-slate-800/70 border-white/20 dark:border-slate-800/50 rounded-[1.25rem] focus-visible:ring-indigo-500/20 transition-all font-medium text-sm pr-12 shadow-inner"
                                            autoComplete="off"
                                        />
                                        <Button
                                            type="submit"
                                            size="icon"
                                            className="absolute right-1.5 top-1.5 h-9 w-9 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-lg shadow-indigo-200 dark:shadow-none transition-all active:scale-90"
                                            disabled={isUploading}
                                        >
                                            <Send className="w-4 h-4" />
                                        </Button>
                                    </div>
                                </form>
                            </div>
                        </motion.div>
                    ) : (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="flex-1 flex flex-col items-center justify-center text-slate-400 p-8"
                        >
                            <div className="relative mb-8">
                                <div className="w-24 h-24 bg-indigo-600/5 rounded-[2.5rem] flex items-center justify-center animate-pulse">
                                    <Send className="w-10 h-10 text-indigo-600/20" />
                                </div>
                                <div className="absolute -top-2 -right-2 w-10 h-10 bg-white dark:bg-slate-900 rounded-2xl shadow-xl flex items-center justify-center animate-bounce duration-1000">
                                    <div className="w-4 h-4 bg-indigo-600 rounded-full shadow-[0_0_10px_rgba(79,70,229,0.5)]" />
                                </div>
                            </div>
                            <h3 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Connect with Ease</h3>
                            <p className="text-sm max-w-sm text-center mt-3 font-medium text-slate-500 leading-relaxed">
                                Select a colleague from the left to dive into conversations, share insights, and collaborate in real-time.
                            </p>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </motion.div>
    )
}
