"use client"

import { Button } from "@/components/ui/button"
import {
    Instagram,
    Linkedin,
    ExternalLink,
    Globe,
    FileText,
    Share2,
    MonitorPlay,
    Sparkles,
    Megaphone
} from "lucide-react"
import Link from "next/link"
import { motion } from "framer-motion"
import { cn } from "@/lib/utils"
import { LeadIntakeCard } from "./lead-intake-card"
import { AddPosterDialog } from "./add-poster-dialog"

interface MarketingToolsClientProps {
    posters: any[]
}

export function MarketingToolsClient({ posters }: MarketingToolsClientProps) {
    const socialLinks = {
        linkedin: "https://www.linkedin.com/in/kannappan-s-9b3613332/",
        instagram: "https://www.instagram.com/ash.kannappan/",
    }

    const container = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1
            }
        }
    }

    const item = {
        hidden: { opacity: 0, y: 20 },
        show: { opacity: 1, y: 0 }
    }

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-8 p-1"
        >
            {/* Header Section */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl p-8 rounded-[2.5rem] border border-white/20 dark:border-slate-800/50 shadow-2xl relative overflow-hidden group flex-shrink-0">
                <div className="absolute top-0 right-0 -mt-4 -mr-4 w-32 h-32 bg-pink-500/10 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-700" />

                <div>
                    <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-3">
                        <div className="p-2 bg-pink-600 rounded-xl shadow-lg shadow-pink-200 dark:shadow-none animate-bounce-slow">
                            <Megaphone className="w-6 h-6 text-white" />
                        </div>
                        Marketing Suite
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400 mt-2 font-medium flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-pink-500 animate-pulse" />
                        Manage your brand presence and conversion tools
                    </p>
                </div>

                <div className="flex items-center gap-4 relative z-10">
                    <div className="px-5 py-2 rounded-xl bg-white/50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">
                        Active Campaigns
                    </div>
                </div>
            </div>

            <motion.div
                variants={container}
                initial="hidden"
                animate="show"
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
            >
                {/* Social Media Hub */}
                <motion.div variants={item} className="h-full">
                    <div className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl rounded-[2.5rem] border border-white/20 dark:border-slate-800/50 shadow-xl p-8 h-full relative overflow-hidden group flex flex-col">
                        <div className="absolute top-0 right-0 w-24 h-24 bg-pink-500/5 rounded-full blur-2xl -mr-10 -mt-10 group-hover:scale-150 transition-transform duration-500" />

                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-3 bg-pink-50 dark:bg-pink-900/20 rounded-2xl">
                                <Share2 className="w-5 h-5 text-pink-600" />
                            </div>
                            <div>
                                <h3 className="text-lg font-black tracking-tight text-slate-900 dark:text-white">Social Hub</h3>
                                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-0.5">Profile Management</p>
                            </div>
                        </div>

                        <div className="space-y-4 mt-auto">
                            <Button
                                variant="outline"
                                className="w-full h-14 justify-between bg-white/50 dark:bg-slate-800/50 border-white/20 dark:border-slate-700/50 rounded-2xl hover:bg-pink-50 dark:hover:bg-pink-900/10 group/btn transition-all hover:scale-[1.02] active:scale-[0.98]"
                                asChild
                            >
                                <a href={socialLinks.instagram} target="_blank" rel="noopener noreferrer">
                                    <span className="flex items-center gap-3">
                                        <div className="p-2 bg-pink-100 dark:bg-pink-900/30 rounded-lg group-hover/btn:scale-110 transition-transform">
                                            <Instagram className="w-4 h-4 text-pink-600" />
                                        </div>
                                        <span className="font-bold text-sm">Instagram</span>
                                    </span>
                                    <ExternalLink className="w-4 h-4 text-slate-300" />
                                </a>
                            </Button>

                            <Button
                                variant="outline"
                                className="w-full h-14 justify-between bg-white/50 dark:bg-slate-800/50 border-white/20 dark:border-slate-700/50 rounded-2xl hover:bg-blue-50 dark:hover:bg-blue-900/10 group/btn transition-all hover:scale-[1.02] active:scale-[0.98]"
                                asChild
                            >
                                <a href={socialLinks.linkedin} target="_blank" rel="noopener noreferrer">
                                    <span className="flex items-center gap-3">
                                        <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg group-hover/btn:scale-110 transition-transform">
                                            <Linkedin className="w-4 h-4 text-blue-700" />
                                        </div>
                                        <span className="font-bold text-sm">LinkedIn</span>
                                    </span>
                                    <ExternalLink className="w-4 h-4 text-slate-300" />
                                </a>
                            </Button>
                        </div>
                    </div>
                </motion.div>

                {/* Lead Form Management */}
                <motion.div variants={item} className="h-full">
                    <LeadIntakeCard />
                </motion.div>

                {/* Website Manager */}
                <motion.div variants={item} className="h-full">
                    <div className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl rounded-[2.5rem] border border-white/20 dark:border-slate-800/50 shadow-xl p-8 h-full relative overflow-hidden group flex flex-col">
                        <div className="absolute top-0 right-0 w-24 h-24 bg-cyan-500/5 rounded-full blur-2xl -mr-10 -mt-10 group-hover:scale-150 transition-transform duration-500" />

                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-3 bg-cyan-50 dark:bg-cyan-900/20 rounded-2xl">
                                <Globe className="w-5 h-5 text-cyan-600" />
                            </div>
                            <div>
                                <h3 className="text-lg font-black tracking-tight text-slate-900 dark:text-white">Public Site</h3>
                                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-0.5">Landing Page</p>
                            </div>
                        </div>

                        <div className="aspect-video bg-slate-100/50 dark:bg-slate-800/50 rounded-[2rem] border border-white/20 dark:border-slate-700/50 flex items-center justify-center relative group/preview overflow-hidden mb-6">
                            <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 to-transparent opacity-0 group-hover/preview:opacity-100 transition-opacity" />
                            <Globe className="w-16 h-16 text-slate-300 dark:text-slate-700 group-hover/preview:text-cyan-600 group-hover/preview:scale-110 transition-all duration-700" />
                            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover/preview:opacity-100 transition-all scale-90 group-hover/preview:scale-100">
                                <Button className="bg-white text-cyan-600 hover:bg-white shadow-xl rounded-xl font-bold px-6" asChild>
                                    <Link href="/website" target="_blank">Live Preview</Link>
                                </Button>
                            </div>
                        </div>

                        <Button variant="outline" className="w-full h-14 bg-white/50 dark:bg-slate-800/50 border-white/20 dark:border-slate-700/50 rounded-2xl hover:bg-cyan-50 dark:hover:bg-cyan-900/10 font-bold mt-auto" asChild>
                            <Link href="/website" target="_blank">
                                <ExternalLink className="w-4 h-4 mr-2" />
                                Visit Official Site
                            </Link>
                        </Button>
                    </div>
                </motion.div>

                {/* Marketing Posters */}
                <motion.div variants={item} className="lg:col-span-2">
                    <div className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl rounded-[2.5rem] border border-white/20 dark:border-slate-800/50 shadow-xl p-8 relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-40 h-40 bg-orange-500/5 rounded-full blur-3xl -mr-20 -mt-20 group-hover:scale-150 transition-transform duration-700" />

                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
                            <div className="flex items-center gap-3">
                                <div className="p-3 bg-orange-50 dark:bg-orange-900/20 rounded-2xl">
                                    <FileText className="w-5 h-5 text-orange-600" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-black tracking-tight text-slate-900 dark:text-white">Marketing Assets</h3>
                                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-0.5">Printable Material</p>
                                </div>
                            </div>
                            <AddPosterDialog />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            <Button
                                variant="outline"
                                className="h-24 justify-start items-center bg-white/50 dark:bg-slate-800/50 border-white/20 dark:border-slate-700/50 rounded-3xl hover:bg-orange-50 dark:hover:bg-orange-900/10 group/btn p-6"
                                asChild
                            >
                                <Link href="/dashboard/marketing/tools/posters/portrait">
                                    <div className="p-3 bg-orange-500/10 rounded-2xl group-hover/btn:scale-110 transition-transform mr-4">
                                        <FileText className="w-5 h-5 text-orange-600" />
                                    </div>
                                    <div className="text-left">
                                        <div className="font-bold text-sm">Portrait Poster</div>
                                        <div className="text-[10px] font-black uppercase text-slate-400 tracking-widest mt-0.5">Vertical Layout</div>
                                    </div>
                                    <ExternalLink className="w-4 h-4 ml-auto text-slate-300" />
                                </Link>
                            </Button>

                            <Button
                                variant="outline"
                                className="h-24 justify-start items-center bg-white/50 dark:bg-slate-800/50 border-white/20 dark:border-slate-700/50 rounded-3xl hover:bg-orange-50 dark:hover:bg-orange-900/10 group/btn p-6"
                                asChild
                            >
                                <Link href="/dashboard/marketing/tools/posters/landscape">
                                    <div className="p-3 bg-orange-500/10 rounded-2xl group-hover/btn:scale-110 transition-transform mr-4">
                                        <MonitorPlay className="w-5 h-5 text-orange-600" />
                                    </div>
                                    <div className="text-left">
                                        <div className="font-bold text-sm">Landscape Poster</div>
                                        <div className="text-[10px] font-black uppercase text-slate-400 tracking-widest mt-0.5">Horizontal Layout</div>
                                    </div>
                                    <ExternalLink className="w-4 h-4 ml-auto text-slate-300" />
                                </Link>
                            </Button>

                            {posters.map((poster: any) => (
                                <Button
                                    key={poster.id}
                                    variant="outline"
                                    className="h-24 justify-start items-center bg-white/50 dark:bg-slate-800/50 border-white/20 dark:border-slate-700/50 rounded-3xl hover:bg-orange-50 dark:hover:bg-orange-900/10 group/btn p-6"
                                    asChild
                                >
                                    <Link href={`/dashboard/marketing/tools/posters/custom/${poster.id}`}>
                                        <div className="p-3 bg-orange-500/10 rounded-2xl group-hover/btn:scale-110 transition-transform mr-4">
                                            {poster.type === 'portrait' ? <FileText className="w-5 h-5 text-orange-600" /> : <MonitorPlay className="w-5 h-5 text-orange-600" />}
                                        </div>
                                        <div className="text-left">
                                            <div className="font-bold text-sm truncate max-w-[120px]">{poster.name}</div>
                                            <div className="text-[10px] font-black uppercase text-slate-400 tracking-widest mt-0.5">{poster.type}</div>
                                        </div>
                                        <ExternalLink className="w-4 h-4 ml-auto text-slate-300" />
                                    </Link>
                                </Button>
                            ))}
                        </div>
                    </div>
                </motion.div>

            </motion.div>
        </motion.div>
    )
}
