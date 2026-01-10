'use client'

import { motion } from "framer-motion"
import { BookOpen, TrendingUp, MoreVertical, PlayCircle } from "lucide-react"
import { Progress } from "@/components/ui/progress"
import { useState } from "react"
import Link from "next/link"

interface SubjectCardProps {
  subject: string
  slug: string
  plan: string
  progress: number
  color: string // Tailwind color class helper
}

export function SubjectCard({ subject, slug, plan, progress, color }: SubjectCardProps) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <motion.div
      layout
      onClick={() => setIsOpen(!isOpen)}
      className={`relative rounded-xl overflow-hidden cursor-pointer shadow-md hover:shadow-xl transition-shadow bg-white border border-gray-100 group`}
      whileHover={{ y: -5 }}
    >
        {/* Color Spine (Like a book spine) */}
        <div className={`absolute left-0 top-0 bottom-0 w-1.5 ${color}`} />

        <div className="p-5 pl-7">
            {/* Header */}
            <div className="flex justify-between items-start mb-4">
                <div className={`w-10 h-10 rounded-lg ${color} bg-opacity-10 flex items-center justify-center text-brand-navy`}>
                    <BookOpen className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-bold uppercase bg-gray-100 text-gray-500 px-2 py-1 rounded">
                    {plan}
                </span>
            </div>

            <h3 className="text-xl font-bold text-brand-navy mb-1 group-hover:text-brand-teal transition-colors">
                {subject}
            </h3>
            <p className="text-sm text-gray-500 mb-4">Next Lesson: Integration Rules</p>

            {/* Progress Bar (Always Visible) */}
            <div className="space-y-1 mb-2">
                <div className="flex justify-between text-xs font-semibold text-gray-400">
                    <span>Progress</span>
                    <span>{progress}%</span>
                </div>
                <Progress value={progress} className="h-1.5" />
            </div>
        </div>

        {/* THE REVEAL SECTION (Opens up) */}
        <motion.div 
            initial={false}
            animate={{ height: isOpen ? "auto" : 0, opacity: isOpen ? 1 : 0 }}
            className="overflow-hidden bg-gray-50 border-t"
        >
            <div className="p-4 pl-7 grid grid-cols-2 gap-2">
                <Link href={`/student/subject/${slug}`} className="col-span-2">
                     <button className="w-full py-2 bg-brand-navy text-white text-sm font-bold rounded-lg hover:bg-brand-teal transition-colors flex items-center justify-center gap-2">
                        <PlayCircle className="w-4 h-4" /> Continue Learning
                     </button>
                </Link>
                <div className="text-center p-2 rounded border bg-white">
                    <span className="block text-lg font-bold text-brand-navy">12</span>
                    <span className="text-[10px] text-gray-500 uppercase">Videos</span>
                </div>
                <div className="text-center p-2 rounded border bg-white">
                    <span className="block text-lg font-bold text-brand-navy">4</span>
                    <span className="text-[10px] text-gray-500 uppercase">PDFs</span>
                </div>
            </div>
        </motion.div>
    </motion.div>
  )
}