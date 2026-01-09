import { createClient } from "@/lib/supabase/server"
import { cache } from "react"
// 1. Import the generated types helper
import { Tables } from "@/types/supabase"

// 2. Define the joined type matching your .select() query
export type StudentSubscription = Tables<'subscriptions'> & {
    subjects: Pick<Tables<'subjects'>, 'id' | 'name' | 'slug' | 'image_url'>
    plans: Pick<Tables<'plans'>, 'id' | 'name' | 'hierarchy_level'>
}

export const getStudentProfile = cache(async () => {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) return null

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single()

  return profile
})

export const getStudentSubscriptions = cache(async () => {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) return []

  // 3. Use .returns<StudentSubscription[]>() to enforce the type on the response
  const { data: subs } = await supabase
    .from("subscriptions")
    .select(`
      *,
      subjects ( id, name, slug, image_url ),
      plans ( id, name, hierarchy_level )
    `)
    .eq("user_id", user.id)
    .eq("status", "active")
    .returns<StudentSubscription[]>() 

  return subs || []
})

// 4. Use the specific type instead of 'any[]'
export const getRecentMaterials = cache(async (subscriptions: StudentSubscription[]) => {
    if (!subscriptions.length) return []
    
    const supabase = await createClient()
    
    const subjectIds = subscriptions.map(s => s.subject_id)
    
    const { data: materials } = await supabase
        .from("materials")
        .select(`*, subjects(name, slug)`)
        .in("subject_id", subjectIds)
        .order("created_at", { ascending: false })
        .limit(6)
        
    return materials || []
})