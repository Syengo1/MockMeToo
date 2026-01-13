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
  // 1. INITIALIZE SUPABASE
  const supabase = await createClient()

  // 2. CHECK AUTHENTICATION
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // 3. CHECK PROFILE (With Self-Healing Logic)
  // We fetch directly to ensure we use the active session
  let { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  // --- SELF-HEALING BLOCK ---
  // If the profile is missing (due to a signup glitch), we create it now.
  if (!profile) {
    console.log("⚠️ Profile missing for user:", user.id, "Attempting self-heal...")
    
    const { data: newProfile, error } = await supabase
      .from('profiles')
      .insert({
        id: user.id,
        email: user.email,
        full_name: user.user_metadata?.full_name || 'New User',
        role: user.user_metadata?.role || 'student', 
      })
      .select()
      .single()

    if (error || !newProfile) {
      console.error("❌ Self-heal failed:", error)
      await supabase.auth.signOut()
      redirect('/login?error=missing_profile_data')
    }

    profile = newProfile
  }
  // ---------------------------

  // 4. ROLE DETERMINATION
  const userRole = profile?.role?.toLowerCase() || 'student'
  const isTeacher = userRole === 'teacher' || userRole === 'admin' 

  return (
    <div className="min-h-screen w-full bg-background transition-colors duration-300">
      
      {/* SECTION A: DESKTOP SIDEBAR */}
      {isTeacher ? <TeacherSidebar /> : <DesktopSidebar />}

      {/* SECTION B: TABLET HEADER */}
      <div className="hidden md:block lg:hidden fixed top-0 w-full z-40">
         {isTeacher ? <TeacherTabletHeader /> : <TabletHeader />}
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