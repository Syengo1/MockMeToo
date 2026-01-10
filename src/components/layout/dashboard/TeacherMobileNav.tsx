'use client'

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { LayoutDashboard, UploadCloud, Users, Settings } from "lucide-react"

const teacherNavItems = [
  { label: "Home", href: "/teacher", icon: LayoutDashboard },
  { label: "Upload", href: "/teacher/upload", icon: UploadCloud },
  { label: "Students", href: "/teacher/students", icon: Users },
  { label: "Config", href: "/teacher/settings", icon: Settings },
]

export function TeacherMobileNav() {
  const pathname = usePathname()

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 w-full bg-brand-navy/95 backdrop-blur-lg border-t border-brand-yellow/20 z-50 pb-safe">
      <div className="flex justify-around items-center h-16">
        {teacherNavItems.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link 
              key={item.href} 
              href={item.href}
              className="flex flex-col items-center justify-center w-full h-full space-y-1 group"
            >
              <div className={cn(
                  "p-1.5 rounded-full transition-all",
                  isActive ? "bg-brand-yellow text-brand-navy" : "bg-transparent text-gray-400 group-hover:text-white"
              )}>
                <item.icon 
                    className="w-6 h-6" 
                    strokeWidth={isActive ? 2.5 : 2}
                />
              </div>
              <span className={cn("text-[10px] font-medium", isActive ? "text-brand-yellow" : "text-gray-400")}>
                {item.label}
              </span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}