'use client'

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { LayoutDashboard, UploadCloud, Users, Settings, FileText } from "lucide-react"

const teacherNavItems = [
  { label: "Command Center", href: "/teacher", icon: LayoutDashboard },
  { label: "Upload Material", href: "/teacher/upload", icon: UploadCloud },
  { label: "My Students", href: "/teacher/students", icon: Users },
  { label: "Content Library", href: "/teacher/library", icon: FileText },
  { label: "Settings", href: "/teacher/settings", icon: Settings },
]

export function TeacherSidebar() {
  const pathname = usePathname()

  return (
    <aside className="hidden lg:flex flex-col w-64 h-screen fixed left-0 top-0 border-r bg-brand-navy text-white z-40">
      <div className="h-16 flex items-center px-6 border-b border-white/10 bg-brand-navy/50">
         <span className="text-xl font-bold font-sans">Mock<span className="text-brand-yellow">Teach</span></span>
      </div>
      
      {/* Teacher Badge */}
      <div className="px-4 py-4">
        <div className="bg-brand-yellow/10 border border-brand-yellow/20 rounded-lg p-3 text-center">
            <p className="text-xs font-bold text-brand-yellow uppercase tracking-widest">Instructor Mode</p>
        </div>
      </div>

      <nav className="flex-1 px-3 space-y-1">
        {teacherNavItems.map((item) => {
           const isActive = pathname === item.href
           return (
             <Link 
               key={item.href} 
               href={item.href}
               className={cn(
                 "flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-medium transition-all duration-200",
                 isActive 
                    ? "bg-brand-teal text-white font-bold shadow-md" 
                    : "text-gray-300 hover:bg-white/10 hover:text-white"
               )}
             >
               <item.icon className={cn("w-5 h-5", isActive ? "text-white" : "text-gray-400")} />
               {item.label}
             </Link>
           )
        })}
      </nav>
      {/* Profile Footer (Reuse from Student or keep simple) */}
    </aside>
  )
}