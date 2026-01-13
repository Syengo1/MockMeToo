'use client'

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { signout } from "@/app/(auth)/actions"
import { 
  LayoutDashboard, 
  UploadCloud, 
  CalendarClock, 
  Users, 
  FileText, 
  Settings, 
  LogOut,
  Sparkles
} from "lucide-react"
import { Button } from "@/components/ui/button"

// Unified Navigation Configuration
const MAIN_NAV = [
  { label: "Overview", href: "/teacher", icon: LayoutDashboard },
  { label: "Schedule Class", href: "/teacher/schedule", icon: CalendarClock },
  { label: "Upload Content", href: "/teacher/upload", icon: UploadCloud },
]

const MANAGEMENT_NAV = [
  { label: "My Students", href: "/teacher/students", icon: Users },
  { label: "Library", href: "/teacher/library", icon: FileText },
  { label: "Settings", href: "/teacher/settings", icon: Settings },
]

export function TeacherSidebar() {
  const pathname = usePathname()

  return (
    <aside className="hidden lg:flex flex-col w-64 h-screen fixed left-0 top-0 border-r border-border bg-card text-card-foreground z-40 transition-colors duration-300">
      
      {/* 1. BRAND HEADER */}
      <div className="h-16 flex items-center px-6 border-b border-border">
         <Link href="/" className="flex items-center gap-1">
             <span className="text-xl font-bold font-sans tracking-tight">
                Mock<span className="text-brand-teal">Teach</span>
             </span>
         </Link>
      </div>
      
      {/* 2. INSTRUCTOR BADGE */}
      <div className="px-4 py-6">
        <div className="bg-brand-navy/5 dark:bg-brand-yellow/10 border border-brand-navy/10 dark:border-brand-yellow/20 rounded-xl p-4 flex items-center gap-3">
            <div className="p-2 bg-brand-navy dark:bg-brand-yellow rounded-lg text-white dark:text-brand-navy">
                <Sparkles className="w-4 h-4 fill-current" />
            </div>
            <div>
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Role</p>
                <p className="text-sm font-bold text-foreground">Instructor</p>
            </div>
        </div>
      </div>

      {/* 3. NAVIGATION LINKS */}
      <nav className="flex-1 px-4 space-y-6 overflow-y-auto py-2">
        
        {/* Main Group */}
        <div className="space-y-1">
            <h4 className="px-2 text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">
                Workspace
            </h4>
            {MAIN_NAV.map((item) => {
               const isActive = pathname === item.href
               return (
                 <Link 
                   key={item.href} 
                   href={item.href}
                   className={cn(
                     "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group",
                     isActive 
                        ? "bg-brand-navy text-white shadow-lg shadow-brand-navy/25 dark:bg-brand-teal dark:text-white" 
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                   )}
                 >
                   <item.icon className={cn("w-4 h-4", isActive ? "text-white" : "text-muted-foreground group-hover:text-foreground")} />
                   {item.label}
                 </Link>
               )
            })}
        </div>

        {/* Management Group */}
        <div className="space-y-1">
            <h4 className="px-2 text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">
                Management
            </h4>
            {MANAGEMENT_NAV.map((item) => {
               const isActive = pathname === item.href
               return (
                 <Link 
                   key={item.href} 
                   href={item.href}
                   className={cn(
                     "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group",
                     isActive 
                        ? "bg-brand-navy/10 text-brand-navy font-bold dark:bg-white/10 dark:text-white" 
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                   )}
                 >
                   <item.icon className={cn("w-4 h-4", isActive ? "text-brand-navy dark:text-white" : "text-muted-foreground group-hover:text-foreground")} />
                   {item.label}
                 </Link>
               )
            })}
        </div>
      </nav>

      {/* 4. FOOTER */}
      <div className="p-4 border-t border-border bg-muted/20">
         <Button 
            variant="ghost" 
            className="w-full justify-start text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
            onClick={() => signout()}
         >
            <LogOut className="w-4 h-4 mr-2" />
            Sign Out
         </Button>
      </div>
    </aside>
  )
}