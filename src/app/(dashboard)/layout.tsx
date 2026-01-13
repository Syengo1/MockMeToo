import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"

// Student Components
import { DesktopSidebar } from "@/components/layout/dashboard/DesktopSidebar"
import { MobileBottomNav } from "@/components/layout/dashboard/MobileBottomNav"
import { TabletHeader } from "@/components/layout/dashboard/TabletHeader"

// Teacher Components
import { TeacherSidebar } from "@/components/layout/dashboard/TeacherSidebar"
import { TeacherMobileNav } from "@/components/layout/dashboard/TeacherMobileNav"
import { TeacherTabletHeader } from "@/components/layout/dashboard/TeacherTabletHeader"

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // 1. INITIALIZE SUPABASE (This captures your Cookies/Session)
  const supabase = await createClient()

  // 2. CHECK AUTHENTICATION
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // 3. CHECK PROFILE (Direct, Authenticated Fetch)
  // We use the 'supabase' client we just created. 
  // This passes your Session ID to the database, allowing RLS to pass.
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  if (!profile) {
    // If you are logged in but have no profile row, something is broken.
    // We sign out to prevent the infinite loop.
    await supabase.auth.signOut()
    redirect('/login?error=missing_profile_data')
  }

  // 4. ROLE DETERMINATION
  const userRole = profile.role?.toLowerCase() || 'student'
  const isTeacher = userRole === 'teacher' || userRole === 'admin' 

  return (
    <div className="min-h-screen w-full bg-background transition-colors duration-300">
      
      {/* SECTION A: DESKTOP SIDEBAR */}
      {isTeacher ? <TeacherSidebar /> : <DesktopSidebar />}

      {/* SECTION B: TABLET HEADER */}
      <div className="hidden md:block lg:hidden fixed top-0 w-full z-40">
         {isTeacher ? <TeacherTabletHeader /> : <TabletHeader />}\
      </div>

      {/* SECTION C: MAIN CONTENT AREA */}
      <main 
        className="
            flex-1 
            w-full 
            min-h-screen 
            transition-all 
            duration-300 
            ease-in-out
            pb-24     /* Mobile Bottom Nav space */
            pt-0      
            md:pt-20  /* Tablet Header space */
            md:pb-10  
            lg:pl-64  /* Desktop Sidebar space */
            lg:pt-0   
            lg:pb-0   
        "
      >
        {/* Modern Max Width (Tailwind v4) */}
        <div className="h-full p-4 md:p-6 lg:p-8 max-w-400 mx-auto">
            {children}
        </div>
      </main>

      {/* SECTION D: MOBILE BOTTOM NAV */}
      <div className="md:hidden">
        {isTeacher ? <TeacherMobileNav /> : <MobileBottomNav />}
      </div>

    </div>
  )
}