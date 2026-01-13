import { createClient } from "@/lib/supabase/server"

const PLAN_LIMITS = {
  'free': 0,
  'basic': 1,
  'standard': 3,
  'premium': 5
}

export async function checkStudentEligibility(studentId: string) {
  const supabase = await createClient()

  // 1. Get Student's Active Plan
  const { data: sub } = await supabase
    .from('subscriptions')
    .select('plans(id, name, hierarchy_level)')
    .eq('user_id', studentId)
    .eq('status', 'active')
    .single()

  if (!sub) return { eligible: false, reason: "No active subscription" }

  // --- FIX START ---
  // TypeScript thinks 'plans' is an array, but runtime it's an object.
  // We cast to 'any' to safely extract it regardless of the inference.
  const planData = sub.plans as any
  const safePlan = Array.isArray(planData) ? planData[0] : planData
  
  if (!safePlan?.name) return { eligible: false, reason: "Invalid plan data" }
  
  const planName = safePlan.name.toLowerCase()
  // --- FIX END ---

  const limit = PLAN_LIMITS[planName as keyof typeof PLAN_LIMITS] || 0

  // 2. Count USED classes (Confirmed or Pending)
  const { count } = await supabase
    .from('class_attendees')
    .select('*', { count: 'exact', head: true })
    .eq('student_id', studentId)
    .in('status', ['confirmed', 'pending']) 

  // 3. The Verdict
  const used = count || 0
  if (used >= limit) {
    return { eligible: false, reason: "Class limit reached", limit, used }
  }

  return { eligible: true, limit, used }
}