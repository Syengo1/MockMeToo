import { getStudentProfile } from "@/lib/api/student" // Assuming this helper fetches profile & role

// Student Navs
import { DesktopSidebar } from "@/components/layout/dashboard/DesktopSidebar"
import { MobileBottomNav } from "@/components/layout/dashboard/MobileBottomNav"
import { TabletHeader } from "@/components/layout/dashboard/TabletHeader"

// Teacher Navs
import { TeacherSidebar } from "@/components/layout/dashboard/TeacherSidebar"
import { TeacherMobileNav } from "@/components/layout/dashboard/TeacherMobileNav"
import { TeacherTabletHeader } from "@/components/layout/dashboard/TeacherTabletHeader"

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // 1. Fetch Profile to Determine Role
  // (In a real app, ensure getStudentProfile handles nulls/redirects safely)
  const profile = await getStudentProfile()
  const isTeacher = profile?.role === 'teacher'

  return (
    <div className="min-h-screen bg-gray-50 flex">
      
      {/* 1. DESKTOP SIDEBAR (Left) */}
      {/* Logic: Render Teacher Sidebar OR Student Sidebar */}
      {isTeacher ? <TeacherSidebar /> : <DesktopSidebar />}

      {/* 2. TABLET HEADER (Top Sticky) - Hidden on Desktop & Mobile */}
      <div className="hidden md:block lg:hidden fixed top-0 w-full z-40">
         {isTeacher ? <TeacherTabletHeader /> : <TabletHeader />}
      </div>

      {/* 3. MAIN CONTENT AREA */}
      {/* Logic: Both roles need the same spacing, but tablet header height is consistent */}
      <main className="flex-1 lg:ml-64 pb-20 lg:pb-0 w-full pt-16 lg:pt-0">
        {children}
      </main>

      {/* 4. MOBILE BOTTOM NAV (Bottom Fixed) - Visible only on mobile */}
      <div className="md:hidden">
        {isTeacher ? <TeacherMobileNav /> : <MobileBottomNav />}
      </div>
    </div>
  )
}