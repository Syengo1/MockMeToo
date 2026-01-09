'use client'

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Menu, X, BookOpen, User } from "lucide-react" 
import { useState } from "react"
import { cn } from "@/lib/utils" // Shadcn utility

// Components
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetHeader,
  SheetTitle,
  SheetClose
} from "@/components/ui/sheet"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

// Mock Auth State (We will replace this with Supabase auth later)
const user = null // Change to { name: "Antony" } to test logged-in state

const navLinks = [
  { name: "Mathematics", href: "/subjects/math" },
  { name: "Physics", href: "/subjects/physics" },
  { name: "Biology", href: "/subjects/biology" },
  { name: "Chemistry", href: "/subjects/chemistry" },
  { name: "Pricing", href: "/pricing" },
]

export function Navbar() {
  const pathname = usePathname()
  const [isOpen, setIsOpen] = useState(false)

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-white/95 backdrop-blur-sm supports-[backdrop-filter]:bg-white/60">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        
        {/* 1. BRAND LOGO (Visible on all devices) */}
        <Link href="/" className="flex items-center gap-2">
            {/* The 'Mock' part - Navy */}
            <span className="text-xl font-bold text-brand-navy font-sans">Mock</span>
            {/* The 'Me' part - Teal with Yellow Underline */}
            <div className="flex flex-col">
                <span className="text-xl font-bold text-brand-teal font-sans leading-none">Me</span>
                <span className="h-1 w-full bg-brand-yellow rounded-full"></span>
            </div>
        </Link>

        {/* 2. DESKTOP NAVIGATION (Hidden on Mobile) */}
        <nav className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "text-sm font-medium transition-colors hover:text-brand-teal",
                pathname === link.href ? "text-brand-teal font-bold" : "text-brand-navy"
              )}
            >
              {link.name}
            </Link>
          ))}
        </nav>

        {/* 3. ACTIONS (Login / Dashboard) */}
        <div className="hidden md:flex items-center gap-4">
          {user ? (
            <UserDropdown />
          ) : (
            <>
              <Button variant="ghost" className="text-brand-navy hover:text-brand-teal">
                Log in
              </Button>
              <Button className="bg-brand-yellow text-brand-navy hover:bg-yellow-400 font-bold">
                Get Started
              </Button>
            </>
          )}
        </div>

        {/* 4. MOBILE MENU TRIGGER (Visible only on Mobile) */}
        <Sheet open={isOpen} onOpenChange={setIsOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="md:hidden text-brand-navy">
              <Menu className="h-6 w-6" />
              <span className="sr-only">Toggle menu</span>
            </Button>
          </SheetTrigger>
          
          {/* MOBILE DRAWER CONTENT */}
          <SheetContent side="right" className="w-[300px] sm:w-[400px]">
            <SheetHeader>
              <SheetTitle className="text-left flex items-center gap-2">
                 <span className="text-brand-navy font-bold">Mock</span>
                 <span className="text-brand-teal font-bold">Me</span>
              </SheetTitle>
            </SheetHeader>
            
            <div className="flex flex-col gap-6 mt-8">
              {/* Mobile Links */}
              <div className="flex flex-col space-y-4">
                {navLinks.map((link) => (
                  <SheetClose asChild key={link.href}>
                    <Link
                      href={link.href}
                      className="text-lg font-medium text-brand-navy hover:text-brand-teal"
                    >
                      {link.name}
                    </Link>
                  </SheetClose>
                ))}
              </div>

              <div className="border-t pt-6">
                {user ? (
                    <Button className="w-full bg-brand-teal text-white">Go to Dashboard</Button>
                ) : (
                    <div className="flex flex-col gap-3">
                        <Button variant="outline" className="w-full border-brand-navy text-brand-navy">
                        Log in
                        </Button>
                        <Button className="w-full bg-brand-yellow text-brand-navy font-bold">
                        Get Started
                        </Button>
                    </div>
                )}
              </div>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  )
}

// Sub-component for User Dropdown (Keeps code clean)
function UserDropdown() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-8 w-8 rounded-full">
          <Avatar className="h-8 w-8 border border-brand-teal">
            <AvatarImage src="/avatars/01.png" alt="@user" />
            <AvatarFallback className="bg-brand-navy text-white">AS</AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" align="end" forceMount>
        <DropdownMenuItem>Profile</DropdownMenuItem>
        <DropdownMenuItem>Dashboard</DropdownMenuItem>
        <DropdownMenuItem className="text-red-600">Log out</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}