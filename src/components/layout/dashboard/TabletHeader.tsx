'use client'

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { 
  Menu, 
  LayoutDashboard, 
  BookOpen, 
  Settings, 
  User, 
  LogOut, 
  X 
} from "lucide-react"

// Shadcn UI Components
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetClose
} from "@/components/ui/sheet"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

// Navigation Items (Shared config to ensure consistency)
const navItems = [
  { label: "Overview", href: "/student", icon: LayoutDashboard },
  { label: "My Classroom", href: "/student/classroom", icon: BookOpen },
  { label: "Profile", href: "/student/profile", icon: User },
  { label: "Settings", href: "/student/settings", icon: Settings },
]

export function TabletHeader() {
  const pathname = usePathname()
  const [isOpen, setIsOpen] = useState(false)

  return (
    <header className="flex items-center justify-between px-6 h-16 w-full bg-white/80 backdrop-blur-md border-b border-gray-200 supports-[backdrop-filter]:bg-white/60 sticky top-0 z-50">
      
      {/* 1. BRAND IDENTITY */}
      <div className="flex items-center gap-2">
         <span className="text-xl font-bold font-sans text-brand-navy">
            Mock<span className="text-brand-teal">Me</span>
         </span>
      </div>

      {/* 2. ACTIONS & MENU TRIGGER */}
      <div className="flex items-center gap-4">
        
        {/* User Mini-Profile (Visible on Header) */}
        <div className="hidden sm:flex items-center gap-3 bg-gray-100/50 pr-4 pl-1 py-1 rounded-full border border-gray-200/50">
            <Avatar className="h-8 w-8 border border-brand-teal">
                <AvatarImage src="https://github.com/shadcn.png" alt="@user" />
                <AvatarFallback className="bg-brand-navy text-white text-xs">AS</AvatarFallback>
            </Avatar>
            <span className="text-xs font-semibold text-brand-navy">Antony S.</span>
        </div>

        {/* The Slide-Over Menu Trigger */}
        <Sheet open={isOpen} onOpenChange={setIsOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="text-brand-navy hover:bg-brand-navy/5">
              <Menu className="h-6 w-6" />
              <span className="sr-only">Toggle menu</span>
            </Button>
          </SheetTrigger>
          
          {/* 3. THE SLIDE-OVER DRAWER (Sidebar Content) */}
          <SheetContent side="right" className="w-[300px] border-l-brand-teal/20 p-0 flex flex-col bg-brand-navy text-white">
            
            {/* Drawer Header */}
            <SheetHeader className="p-6 border-b border-white/10 text-left">
              <SheetTitle className="text-white flex items-center gap-2">
                 <span className="text-xl font-bold">Menu</span>
              </SheetTitle>
            </SheetHeader>

            {/* Navigation Links */}
            <div className="flex-1 py-6 px-4 space-y-2">
               {navItems.map((item) => {
                 const isActive = pathname === item.href
                 return (
                   <SheetClose asChild key={item.href}>
                     <Link 
                       href={item.href}
                       className={cn(
                         "flex items-center gap-4 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200",
                         isActive 
                            ? "bg-brand-yellow text-brand-navy font-bold shadow-lg translate-x-1" 
                            : "text-gray-300 hover:bg-white/10 hover:text-white"
                       )}
                     >
                       <item.icon className={cn("w-5 h-5", isActive ? "text-brand-navy" : "text-brand-teal")} />
                       {item.label}
                     </Link>
                   </SheetClose>
                 )
               })}
            </div>

            {/* Drawer Footer (Logout) */}
            <div className="p-6 border-t border-white/10 bg-black/20">
                <Button 
                    variant="ghost" 
                    className="w-full justify-start text-red-300 hover:text-red-200 hover:bg-red-500/10 gap-2 pl-2"
                >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                </Button>
                <p className="text-[10px] text-gray-500 mt-4 text-center">
                    MockMe v1.0.0 &bull; Tablet Mode
                </p>
            </div>

          </SheetContent>
        </Sheet>
      </div>
    </header>
  )
}