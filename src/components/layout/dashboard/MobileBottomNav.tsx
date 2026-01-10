'use client'

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { LayoutDashboard, BookOpen, Settings, User } from "lucide-react"

const navItems = [
  { label: "Home", href: "/student", icon: LayoutDashboard },
  { label: "Classes", href: "/student/classroom", icon: BookOpen },
  { label: "Profile", href: "/student/profile", icon: User },
  { label: "Config", href: "/student/settings", icon: Settings },
]

export function MobileBottomNav() {
  const pathname = usePathname()

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 w-full bg-white/90 backdrop-blur-lg border-t z-50 pb-safe">
      <div className="flex justify-around items-center h-16">
        {navItems.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link 
              key={item.href} 
              href={item.href}
              className="flex flex-col items-center justify-center w-full h-full space-y-1"
            >
              <div className={cn(
                  "p-1.5 rounded-full transition-all",
                  isActive ? "bg-brand-navy/10" : "bg-transparent"
              )}>
                <item.icon 
                    className={cn("w-6 h-6", isActive ? "text-brand-navy fill-current" : "text-gray-400")} 
                    strokeWidth={isActive ? 2.5 : 2}
                />
              </div>
              <span className={cn("text-[10px] font-medium", isActive ? "text-brand-navy" : "text-gray-400")}>
                {item.label}
              </span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}