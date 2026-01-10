'use client'

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { ThemeToggle } from "./ThemeToggle"
import { 
  Home, 
  BookOpen, 
  LayoutDashboard, 
  User, 
  LogIn, 
  Sparkles 
} from "lucide-react"
import { Button } from "@/components/ui/button"

// Types to make the component "User Aware"
interface NavbarProps {
  user: {
    id: string
    role: 'student' | 'teacher' | 'admin' | string
    name?: string
  } | null
}

export function Navbar({ user }: NavbarProps) {
  const pathname = usePathname()

  // 1. Intelligent Dashboard Routing
  // If user is a teacher, link to /dashboard/teacher. Else /student.
  const dashboardLink = user?.role === 'teacher' ? '/dashboard/teacher' : '/student'

  // 2. Navigation Config
  const links = [
    { name: "Home", href: "/", icon: Home },
    { name: "Subjects", href: "/subjects", icon: BookOpen },
    { name: "Pricing", href: "/pricing", icon: Sparkles },
    // Conditionally add Dashboard or Login
    ...(user 
      ? [{ name: "Dashboard", href: dashboardLink, icon: LayoutDashboard }] 
      : [{ name: "Log In", href: "/login", icon: LogIn }]
    )
  ]

  return (
    <>
      {/* =========================================================
          SECTION A: THE "HEAD" (Visible on all screens)
          Mobile: Shows Logo + Theme Toggle
          Desktop: Shows Logo + Links + Theme Toggle + Auth
      ========================================================= */}
      <header className="sticky top-0 z-50 w-full border-b bg-white/80 backdrop-blur-md supports-[backdrop-filter]:bg-white/60 dark:bg-slate-950/80">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          
          {/* 1. Brand Logo (Left) */}
          <Link href="/" className="flex items-center gap-2 group">
            <span className="text-xl font-bold text-brand-navy dark:text-white font-sans">Mock</span>
            <div className="flex flex-col">
                <span className="text-xl font-bold text-brand-teal font-sans leading-none group-hover:text-brand-yellow transition-colors">Me</span>
                <span className="h-1 w-full bg-brand-yellow rounded-full"></span>
            </div>
          </Link>

          {/* 2. Desktop Navigation (Center - Hidden on Mobile) */}
          <nav className="hidden md:flex items-center gap-8">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "text-sm font-medium transition-colors hover:text-brand-teal",
                  pathname === link.href 
                    ? "text-brand-teal font-bold" 
                    : "text-brand-navy dark:text-gray-300"
                )}
              >
                {link.name}
              </Link>
            ))}
          </nav>

          {/* 3. Actions Area (Right) */}
          <div className="flex items-center gap-4">
            {/* Theme Toggle (Always Visible) */}
            <ThemeToggle />

            {/* Desktop Auth Buttons (Hidden on Mobile) */}
            <div className="hidden md:flex items-center gap-3">
              {user ? (
                <Button asChild className="bg-brand-navy text-white hover:bg-brand-teal">
                  <Link href={dashboardLink}>
                    <LayoutDashboard className="mr-2 h-4 w-4" />
                    Dashboard
                  </Link>
                </Button>
              ) : (
                <Button asChild className="bg-brand-yellow text-brand-navy hover:bg-yellow-400 font-bold">
                  <Link href="/signup">Get Started</Link>
                </Button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* =========================================================
          SECTION B: THE "FEET" (Mobile Bottom Nav)
          Visible ONLY on mobile (md:hidden). Fixed at bottom.
      ========================================================= */}
      <nav className="md:hidden fixed bottom-0 left-0 w-full bg-white dark:bg-slate-950 border-t z-50 pb-safe shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)]">
        <div className="flex justify-around items-center h-16">
          {links.map((link) => {
            const isActive = pathname === link.href
            return (
              <Link 
                key={link.href} 
                href={link.href}
                className="flex flex-col items-center justify-center w-full h-full space-y-1 active:scale-95 transition-transform"
              >
                <div className={cn(
                    "p-1.5 rounded-full transition-colors",
                    isActive ? "bg-brand-navy/10 dark:bg-white/10" : "bg-transparent"
                )}>
                  <link.icon 
                      className={cn("w-5 h-5", isActive ? "text-brand-navy dark:text-white fill-current" : "text-gray-400")} 
                      strokeWidth={isActive ? 2.5 : 2}
                  />
                </div>
                <span className={cn("text-[10px] font-medium", isActive ? "text-brand-navy dark:text-white" : "text-gray-400")}>
                  {link.name}
                </span>
              </Link>
            )
          })}
        </div>
      </nav>
    </>
  )
}