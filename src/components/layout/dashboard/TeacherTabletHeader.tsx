'use client'

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { signout } from "@/app/(auth)/actions"
import { 
    LayoutDashboard, 
    UploadCloud, 
    CalendarClock, 
    Users, 
    Settings, 
    Menu, 
    LogOut, 
    FileText 
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { ThemeToggle } from "@/components/layout/ThemeToggle"
import { 
    Sheet, 
    SheetContent, 
    SheetHeader, 
    SheetTitle, 
    SheetTrigger, 
    SheetClose 
} from "@/components/ui/sheet"

// Consolidated Links
const NAV_LINKS = [
  { label: "Overview", href: "/teacher", icon: LayoutDashboard },
  { label: "Schedule", href: "/teacher/schedule", icon: CalendarClock },
  { label: "Upload", href: "/teacher/upload", icon: UploadCloud },
  { label: "Students", href: "/teacher/students", icon: Users },
  { label: "Library", href: "/teacher/library", icon: FileText },
]

export function TeacherTabletHeader() {
  const pathname = usePathname()
  const [isOpen, setIsOpen] = useState(false)

  return (
    // VISIBILITY: Hidden on Mobile (< md), Visible on Tablet (md), Hidden on Desktop (> lg)
    <header className="hidden md:flex lg:hidden items-center justify-between px-6 h-16 w-full bg-background/80 backdrop-blur-md border-b border-border sticky top-0 z-50 transition-colors duration-300">
      
      {/* 1. BRAND */}
      <div className="flex items-center gap-2">
         <span className="text-xl font-bold font-sans text-foreground">
            Mock<span className="text-brand-teal">Teach</span>
         </span>
         <span className="px-2 py-0.5 rounded-full bg-brand-yellow/20 text-brand-yellow-dark text-[10px] font-bold uppercase tracking-wider border border-brand-yellow/30">
            Tablet
         </span>
      </div>

      {/* 2. HORIZONTAL NAV (Top Priority Items) */}
      <nav className="flex items-center gap-1">
        {NAV_LINKS.slice(0, 3).map((item) => {
            const isActive = pathname === item.href
            return (
                <Link 
                    key={item.href} 
                    href={item.href}
                    className={cn(
                        "flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-all",
                        isActive 
                            ? "bg-muted text-foreground font-bold" 
                            : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                    )}
                >
                    <item.icon className="w-4 h-4" />
                    {item.label}
                </Link>
            )
        })}
      </nav>

      {/* 3. ACTIONS (Theme + Menu) */}
      <div className="flex items-center gap-3">
        <ThemeToggle />
        
        <Sheet open={isOpen} onOpenChange={setIsOpen}>
          <SheetTrigger asChild>
            <Button variant="outline" size="icon" className="border-border bg-card text-foreground">
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-[300px] border-l-border bg-card text-card-foreground p-0 flex flex-col">
            
            <SheetHeader className="p-6 border-b border-border text-left">
              <SheetTitle className="flex items-center gap-3">
                 <Avatar className="h-8 w-8">
                    <AvatarImage src="/avatars/teacher-01.png" />
                    <AvatarFallback className="bg-brand-teal text-white">DR</AvatarFallback>
                 </Avatar>
                 <span className="text-sm">Dr. Teacher</span>
              </SheetTitle>
            </SheetHeader>

            <div className="flex-1 py-6 px-4 space-y-2 overflow-y-auto">
               <p className="px-2 text-xs font-bold text-muted-foreground uppercase mb-2">Navigation</p>
               {NAV_LINKS.map((item) => {
                 const isActive = pathname === item.href
                 return (
                   <SheetClose asChild key={item.href}>
                     <Link 
                        href={item.href} 
                        className={cn(
                            "flex items-center gap-4 px-4 py-3 rounded-lg text-sm font-medium transition-all",
                            isActive 
                                ? "bg-brand-navy text-white shadow-md dark:bg-brand-teal" 
                                : "text-muted-foreground hover:bg-muted hover:text-foreground"
                        )}
                     >
                       <item.icon className={cn("w-5 h-5", isActive ? "text-white" : "text-muted-foreground")} />
                       {item.label}
                     </Link>
                   </SheetClose>
                 )
               })}

               <div className="my-4 border-t border-border"></div>

               <SheetClose asChild>
                    <Link href="/teacher/settings" className="flex items-center gap-4 px-4 py-3 rounded-lg text-sm font-medium text-muted-foreground hover:bg-muted">
                        <Settings className="w-5 h-5" />
                        Settings
                    </Link>
               </SheetClose>
            </div>

            <div className="p-4 border-t border-border bg-muted/20">
                <Button 
                    variant="ghost" 
                    className="w-full justify-start text-red-500"
                    onClick={() => signout()}
                >
                    <LogOut className="w-4 h-4 mr-2" />
                    Sign Out
                </Button>
            </div>

          </SheetContent>
        </Sheet>
      </div>
    </header>
  )
}