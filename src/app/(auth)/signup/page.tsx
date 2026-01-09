import { SignupWizard } from "@/components/auth/SignupWizard"
import { createClient } from "@/lib/supabase/server"

// Revalidate cached plans/subjects every hour
export const revalidate = 3600 

export default async function SignupPage() {
  const supabase = await createClient()

  // Parallel data fetching for speed
  const [plansReq, subjectsReq] = await Promise.all([
    supabase.from('plans').select('*').order('price'),
    supabase.from('subjects').select('*').order('name')
  ])

  const plans = plansReq.data || []
  const subjects = subjectsReq.data || []

  return (
    <div className="py-8">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-brand-navy">Join MockMe</h1>
        <p className="text-muted-foreground">Master your subjects with the best.</p>
      </div>
      
      {/* Pass live DB data to the client component */}
      <SignupWizard 
        plans={plans} 
        subjects={subjects} 
      />
    </div>
  )
}