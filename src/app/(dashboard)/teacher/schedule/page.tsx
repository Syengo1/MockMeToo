import { createClient } from "@/lib/supabase/server"
import { SchedulerInterface } from "@/components/features/teacher/SchedulerInterface"

export default async function SchedulePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  // Fetch Teacher's Subjects
  const { data: subjectsData } = await supabase
    .from('teacher_subjects')
    .select('subjects(id, name)')
    .eq('teacher_id', user.id)
  
  const mySubjects = subjectsData?.map((row: any) => row.subjects) || []

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="mb-10 text-center">
        <h1 className="text-3xl font-bold text-brand-navy">Classroom Scheduler</h1>
        <p className="text-gray-500 mt-2">Plan your next session in 3 simple steps.</p>
      </div>
      
      {/* Handover to the Intelligent Client Component */}
      <SchedulerInterface subjects={mySubjects} />
    </div>
  )
}