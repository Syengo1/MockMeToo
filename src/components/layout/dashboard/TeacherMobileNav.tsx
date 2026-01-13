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
  Menu, 
  Users, 
  FileText, 
  Settings, 
  LogOut,
  UserCircle,
  ChevronUp,
  Moon,
  Sun
} from "lucide-react"

// Shadcn UI Components
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { useTheme } from "next-themes"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetClose
} from "@/components/ui/sheet"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel
} from "@/components/ui/dropdown-menu"

// 1. CONFIGURATION
const MAIN_NAV_ITEMS = [
  { label: "Home", href: "/teacher", icon: LayoutDashboard },
  { label: "Upload", href: "/teacher/upload", icon: UploadCloud },
  { label: "Classes", href: "/teacher/schedule", icon: CalendarClock },
]

const MENU_ITEMS = [
  { label: "My Students", href: "/teacher/students", icon: Users },
  { label: "Content Library", href: "/teacher/library", icon: FileText },
  { label: "Profile", href: "/teacher/profile", icon: UserCircle },
]

export function TeacherMobileNav() {
  const pathname = usePathname()
  const [isOpen, setIsOpen] = useState(false)
  const { theme, setTheme } = useTheme()

  // Toggle Logic for the Menu
  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark")
  }

  return (
    // THEME FIX: Uses 'bg-background' instead of 'bg-brand-navy'. 
    // This allows it to be White in Light Mode and Dark in Dark Mode.
    <nav className="lg:hidden fixed bottom-0 left-0 w-full bg-background/95 backdrop-blur-lg border-t border-border z-50 pb-safe shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] transition-colors duration-300">
      <div className="flex justify-around items-center h-16 px-2">
        
        {/* A. PRIMARY NAVIGATION */}
        {MAIN_NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link 
              key={item.href} 
              href={item.href}
              className="flex flex-col items-center justify-center w-full h-full space-y-1 group active:scale-95 transition-transform"
            >
              <div className={cn(
                  "p-1.5 rounded-full transition-all duration-300",
                  // THEME FIX: Semantic colors for active states
                  isActive 
                    ? "bg-brand-yellow text-brand-navy shadow-md shadow-brand-yellow/20" 
                    : "bg-transparent text-muted-foreground group-hover:text-foreground"
              )}>
                <item.icon 
                    className="w-5 h-5" 
                    strokeWidth={isActive ? 2.5 : 2}
                />
              </div>
              <span className={cn(
                "text-[10px] font-medium transition-colors",
                isActive ? "text-foreground font-bold" : "text-muted-foreground"
              )}>
                {item.label}
              </span>
            </Link>
          )
        })}

        {/* B. THE HAMBURGER (Sheet Trigger) */}
        <Sheet open={isOpen} onOpenChange={setIsOpen}>
          <SheetTrigger asChild>
            <button className="flex flex-col items-center justify-center w-full h-full space-y-1 group active:scale-95 transition-transform outline-none">
              <div className={cn(
                  "p-1.5 rounded-full transition-all duration-300",
                  isOpen 
                    ? "bg-brand-teal text-white shadow-md shadow-brand-teal/20" 
                    : "bg-transparent text-muted-foreground group-hover:text-foreground"
              )}>
                 <Menu className="w-5 h-5" strokeWidth={isOpen ? 2.5 : 2} />
              </div>
              <span className={cn(
                "text-[10px] font-medium transition-colors",
                isOpen ? "text-brand-teal font-bold" : "text-muted-foreground"
              )}>
                Menu
              </span>
            </button>
          </SheetTrigger>

          {/* C. SLIDE-OUT MENU CONTENT */}
          {/* THEME FIX: Uses 'bg-background' and 'border-border' to respect the theme */}
          <SheetContent side="right" className="w-[85%] sm:w-[350px] bg-background border-l-border p-0 flex flex-col transition-colors duration-300">
             
             {/* Header */}
             <SheetHeader className="p-6 border-b border-border">
                <SheetTitle className="text-left flex items-center justify-between">
                    <span className="text-2xl font-bold text-foreground font-sans">
                        Mock<span className="text-brand-teal">Teach</span>
                    </span>
                    
                    {/* Theme Toggle inside Menu */}
                    <button 
                        onClick={toggleTheme}
                        className="p-2 rounded-full bg-muted hover:bg-muted/80 transition-colors"
                    >
                        <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0 text-brand-yellow" />
                        <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100 text-brand-teal top-6 right-6" /> 
                    </button>
                </SheetTitle>
             </SheetHeader>

             {/* Scrollable Links Area */}
             <div className="flex-1 overflow-y-auto py-6 px-4">
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-4 px-2">
                    Management
                </p>
                <div className="space-y-2">
                    {MENU_ITEMS.map((item) => {
                         const isActive = pathname === item.href
                         return (
                             <SheetClose asChild key={item.href}>
                                <Link
                                    href={item.href}
                                    className={cn(
                                        "flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-200 group",
                                        isActive 
                                            ? "bg-brand-navy/5 dark:bg-brand-navy/20 text-brand-navy dark:text-brand-teal font-bold border border-brand-navy/10" 
                                            : "hover:bg-muted text-muted-foreground hover:text-foreground"
                                    )}
                                >
                                    <item.icon className={cn(
                                        "w-5 h-5 transition-colors", 
                                        isActive ? "text-brand-navy dark:text-brand-teal" : "text-muted-foreground group-hover:text-brand-yellow"
                                    )} />
                                    <span className="text-sm">{item.label}</span>
                                </Link>
                             </SheetClose>
                         )
                    })}
                </div>
             </div>

             {/* D. FOOTER: User Avatar & Mini Menu */}
             <div className="p-4 border-t border-border bg-muted/30 pb-safe-offset-4">
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <button className="flex items-center gap-3 w-full p-2 rounded-xl hover:bg-muted transition-colors text-left group outline-none">
                            <Avatar className="h-10 w-10 border-2 border-brand-teal group-hover:border-brand-yellow transition-colors">
                                <AvatarImage src="/avatars/teacher-01.png" />
                                <AvatarFallback className="bg-brand-yellow text-brand-navy font-bold">DR</AvatarFallback>
                            </Avatar>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-bold text-foreground truncate">Dr. Teacher</p>
                                <p className="text-xs text-muted-foreground truncate">Instructor Account</p>
                            </div>
                            <ChevronUp className="w-4 h-4 text-muted-foreground group-hover:text-foreground" />
                        </button>
                    </DropdownMenuTrigger>
                    
                    {/* The "Mini Menu" */}
                    <DropdownMenuContent align="end" side="top" className="w-56 bg-popover border-border text-popover-foreground shadow-xl mb-2">
                        <DropdownMenuLabel className="text-muted-foreground text-xs">My Account</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        
                        <DropdownMenuItem asChild className="cursor-pointer focus:bg-muted">
                            <Link href="/teacher/settings">
                                <Settings className="w-4 h-4 mr-2" />
                                Settings
                            </Link>
                        </DropdownMenuItem>
                        
                        <DropdownMenuSeparator />
                        
                        {/* Sign Out Action */}
                        <DropdownMenuItem 
                            className="text-red-500 focus:bg-red-50 dark:focus:bg-red-900/10 focus:text-red-600 cursor-pointer"
                            onClick={() => signout()}
                        >
                            <LogOut className="w-4 h-4 mr-2" />
                            Sign Out
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
             </div>

          </SheetContent>
        </Sheet>
      </div>
    </nav>
  )
}