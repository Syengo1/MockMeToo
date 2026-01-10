'use client'

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { LayoutDashboard, BookOpen, Settings, User } from "lucide-react"

const navItems = [
  { label: "Overview", href: "/student", icon: LayoutDashboard },
  { label: "My Classroom", href: "/student/classroom", icon: BookOpen },
  { label: "Profile", href: "/student/profile", icon: User },
  { label: "Settings", href: "/student/settings", icon: Settings },
]

export function DesktopSidebar() {
  const pathname = usePathname()

  return (
    <aside className="hidden lg:flex flex-col w-64 h-screen fixed left-0 top-0 border-r bg-brand-navy text-white z-40">
      <div className="h-16 flex items-center px-6 border-b border-white/10">
         <span className="text-xl font-bold font-sans">Mock<span className="text-brand-teal">Me</span></span>
      </div>
      <nav className="flex-1 py-6 px-3 space-y-1">
        {navItems.map((item) => {
           const isActive = pathname === item.href
           return (
             <Link 
               key={item.href} 
               href={item.href}
               className={cn(
                 "flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-medium transition-all duration-200",
                 isActive 
                    ? "bg-brand-yellow text-brand-navy font-bold shadow-md transform scale-105" 
                    : "text-gray-300 hover:bg-white/10 hover:text-white"
               )}
             >
               <item.icon className={cn("w-5 h-5", isActive ? "text-brand-navy" : "text-brand-teal")} />
               {item.label}
             </Link>
           )
        })}
      </nav>
      <div className="p-4 border-t border-white/10">
         {/* Mini Profile Card */}
         <div className="bg-white/5 rounded-lg p-3 flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-brand-teal flex items-center justify-center text-xs font-bold">AS</div>
            <div className="text-xs">
                <p className="font-bold">Antony S.</p>
                <p className="text-gray-400">Student Account</p>
            </div>
         </div>
      </div>
    </aside>
  )
}