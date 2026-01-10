'use client'

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { Menu, LayoutDashboard, UploadCloud, Users, Settings, LogOut } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger, SheetClose } from "@/components/ui/sheet"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

const navItems = [
  { label: "Command Center", href: "/teacher", icon: LayoutDashboard },
  { label: "Upload Material", href: "/teacher/upload", icon: UploadCloud },
  { label: "My Students", href: "/teacher/students", icon: Users },
  { label: "Settings", href: "/teacher/settings", icon: Settings },
]

export function TeacherTabletHeader() {
  const pathname = usePathname()
  const [isOpen, setIsOpen] = useState(false)

  return (
    <header className="flex items-center justify-between px-6 h-16 w-full bg-brand-navy/95 text-white backdrop-blur-md border-b border-brand-yellow/20 sticky top-0 z-50">
      
      <div className="flex items-center gap-2">
         <span className="text-xl font-bold font-sans">
            Mock<span className="text-brand-yellow">Teach</span>
         </span>
      </div>

      <div className="flex items-center gap-4">
        <div className="hidden sm:flex items-center gap-3 bg-white/5 pr-4 pl-1 py-1 rounded-full border border-white/10">
            <Avatar className="h-8 w-8 border border-brand-yellow">
                <AvatarImage src="/avatars/teacher.png" />
                <AvatarFallback className="bg-brand-yellow text-brand-navy text-xs font-bold">DR</AvatarFallback>
            </Avatar>
            <span className="text-xs font-semibold text-brand-yellow">Instructor Mode</span>
        </div>

        <Sheet open={isOpen} onOpenChange={setIsOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="text-white hover:bg-white/10">
              <Menu className="h-6 w-6" />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-[300px] border-l-brand-yellow/20 p-0 flex flex-col bg-brand-navy text-white">
            <SheetHeader className="p-6 border-b border-white/10 text-left">
              <SheetTitle className="text-white">Instructor Menu</SheetTitle>
            </SheetHeader>
            <div className="flex-1 py-6 px-4 space-y-2">
               {navItems.map((item) => {
                 const isActive = pathname === item.href
                 return (
                   <SheetClose asChild key={item.href}>
                     <Link href={item.href} className={cn("flex items-center gap-4 px-4 py-3 rounded-lg text-sm font-medium transition-all", isActive ? "bg-brand-yellow text-brand-navy font-bold" : "text-gray-300 hover:bg-white/10")}>
                       <item.icon className={cn("w-5 h-5", isActive ? "text-brand-navy" : "text-brand-yellow")} />
                       {item.label}
                     </Link>
                   </SheetClose>
                 )
               })}
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  )
}