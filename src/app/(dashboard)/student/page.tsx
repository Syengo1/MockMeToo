import { getStudentProfile, getStudentSubscriptions } from "@/lib/api/student"
import { GreetingHeader } from "@/components/features/dashboard/student/GreetingHeader"
import { PlanStatus } from "@/components/features/dashboard/student/PlanStatus"
import { SubjectCard } from "@/components/features/dashboard/student/SubjectCard"

export default async function StudentDashboardPage() {
  // 1. Fetch Data
  const profile = await getStudentProfile()
  const subscriptions = await getStudentSubscriptions()

  // 2. Data Transformation for UI
  // Map Plan Levels to UI Colors
  const getColor = (level: number) => {
    if (level === 3) return "bg-brand-purple"
    if (level === 2) return "bg-brand-teal"
    if (level === 1) return "bg-blue-500"
    return "bg-gray-400"
  }

  return (
    <div className="min-h-screen p-6 md:p-10 lg:p-12 max-w-7xl mx-auto space-y-8">
      
      {/* SECTION 1: INTELLIGENT GREETING */}
      <GreetingHeader name={profile?.full_name || "Student"} />

      {/* SECTION 2: PLAN ACKNOWLEDGEMENT & UPSELL */}
      <PlanStatus subscriptions={subscriptions} />

      {/* SECTION 3: MATERIALS / SUBJECTS GRID */}
      <section>
        <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-brand-navy">My Learning Materials</h2>
            <span className="text-sm text-gray-500">{subscriptions.length} Active Courses</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {subscriptions.map((sub: any) => (
                <SubjectCard 
                    key={sub.id}
                    subject={sub.subjects.name}
                    slug={sub.subjects.slug}
                    plan={sub.plans.name}
                    progress={Math.floor(Math.random() * 80) + 10} // Mock progress for now
                    color={getColor(sub.plans.hierarchy_level)}
                />
            ))}
            
            {/* Add Subject Placeholder */}
            {subscriptions.length === 0 && (
                <div className="col-span-full text-center py-20 border-2 border-dashed rounded-xl">
                    <p className="text-gray-500">You have no active subjects.</p>
                </div>
            )}
        </div>
      </section>

    </div>
  )
}