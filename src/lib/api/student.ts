import { createClient } from "@/lib/supabase/server"
import { cache } from "react"
import { QueryData, SupabaseClient } from "@supabase/supabase-js"
import { Database } from "@/types/supabase"

// 1. FIX: Type the client with <Database> so TypeScript knows the schema
const subscriptionsQuery = (client: SupabaseClient<Database>) => 
  client
    .from("subscriptions")
    .select(`
      *,
      subjects ( id, name, slug, image_url ),
      plans ( id, name, hierarchy_level )
    `)

// 2. Now QueryData can correctly infer the type from the query builder
export type StudentSubscription = QueryData<ReturnType<typeof subscriptionsQuery>>[number]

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

  // 3. Pass the typed client to the query generator
  const { data: subs } = await subscriptionsQuery(supabase)
    .eq("user_id", user.id)
    .eq("status", "active")

  return subs || []
})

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