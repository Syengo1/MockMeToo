import { createClient } from "@/lib/supabase/server"
import { cache } from "react"

// Cached function to prevent duplicate DB calls in the same request
export const getStudentProfile = cache(async () => {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) return null

  // Fetch Profile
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

  // Fetch Subscriptions + Subject Details + Plan Details
  const { data: subs } = await supabase
    .from("subscriptions")
    .select(`
      *,
      subjects ( id, name, slug, image_url ),
      plans ( id, name, hierarchy_level )
    `)
    .eq("user_id", user.id)
    .eq("status", "active")

  return subs || []
})

export const getRecentMaterials = cache(async (subscriptions: any[]) => {
    // This is the "Smart" logic. 
    // We only fetch materials where the user has an active sub AND meets the plan level.
    if (!subscriptions.length) return []
    
    const supabase = await createClient()
    
    // We build a list of "Authorized Conditions"
    // e.g., (subject_id = Math AND level <= 3) OR (subject_id = Bio AND level <= 0)
    // For simplicity in SQL, we'll fetch materials for the enrolled subjects 
    // and filter in memory (or use complex RLS which we already set up!)
    
    const subjectIds = subscriptions.map(s => s.subject_id)
    
    const { data: materials } = await supabase
        .from("materials")
        .select(`*, subjects(name, slug)`)
        .in("subject_id", subjectIds)
        .order("created_at", { ascending: false })
        .limit(6)
        
    return materials || []
})