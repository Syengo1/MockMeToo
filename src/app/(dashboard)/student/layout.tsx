import { getStudentSubscriptions } from "@/lib/api/student"
import Link from "next/link"
import { redirect } from "next/navigation"
import { 
  LayoutDashboard, 
  BookOpen, 
  Settings, 
  LogOut, 
  GraduationCap 
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { createClient } from "@/lib/supabase/server"

export default async function StudentLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const subscriptions = await getStudentSubscriptions()
  
  // Security Check: If not logged in, middleware catches it, 
  // but if fetching subs fails, ensure we handle it.

  return (
    <div className="flex min-h-screen bg-gray-50">
      
      {/* 1. SMART SIDEBAR */}
      <aside className="hidden w-64 flex-col border-r bg-brand-navy text-white md:flex">
        
        {/* Logo Area */}
        <div className="flex h-16 items-center px-6 border-b border-white/10">
          <span className="text-xl font-bold">Mock<span className="text-brand-teal">Me</span></span>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-2 p-4">
          
          <div className="mb-6">
            <h3 className="mb-2 px-2 text-xs font-semibold uppercase text-gray-400">Overview</h3>
            <Link 
                href="/dashboard/student" 
                className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium hover:bg-white/10 hover:text-brand-yellow transition-colors"
            >
              <LayoutDashboard className="h-4 w-4" />
              Dashboard
            </Link>
          </div>

          {/* DYNAMIC SECTION: Only shows what they own */}
          <div className="mb-6">
            <h3 className="mb-2 px-2 text-xs font-semibold uppercase text-gray-400">My Classrooms</h3>
            {subscriptions.length > 0 ? (
                subscriptions.map((sub: any) => (
                    <Link 
                        key={sub.id} 
                        href={`/dashboard/student/subject/${sub.subjects.slug}`}
                        className="flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium hover:bg-white/10 hover:text-brand-teal transition-colors group"
                    >
                        <div className="flex items-center gap-3">
                            <BookOpen className="h-4 w-4" />
                            {sub.subjects.name}
                        </div>
                        {/* Plan Badge */}
                        <span className="text-[10px] uppercase bg-white/10 px-1.5 py-0.5 rounded text-gray-300 group-hover:text-white">
                            {sub.plans.name}
                        </span>
                    </Link>
                ))
            ) : (
                <div className="px-3 py-2 text-sm text-gray-500 italic">
                    No active classes
                </div>
            )}
            
            {/* Upsell Logic */}
            <Link 
                href="/pricing"
                className="mt-2 flex items-center gap-3 rounded-lg border border-dashed border-white/20 px-3 py-2 text-sm text-gray-400 hover:border-brand-yellow hover:text-brand-yellow"
            >
                <GraduationCap className="h-4 w-4" />
                Enroll in new subject
            </Link>
          </div>
        </nav>

        {/* Footer / User Profile */}
        <div className="border-t border-white/10 p-4">
            <form action={async () => {
                'use server'
                const supabase = await createClient()
                await supabase.auth.signOut()
                redirect('/login')
            }}>
                <Button variant="ghost" className="w-full justify-start text-red-300 hover:text-red-400 hover:bg-white/5">
                    <LogOut className="mr-2 h-4 w-4" />
                    Sign Out
                </Button>
            </form>
        </div>
      </aside>

      {/* 2. MAIN CONTENT AREA */}
      <main className="flex-1 flex flex-col min-h-0 overflow-y-auto">
        {/* Mobile Header would go here */}
        <div className="p-8">
            {children}
        </div>
      </main>
    </div>
  )
}