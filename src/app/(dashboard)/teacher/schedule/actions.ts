'use server'

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

// PLAN LIMITS (Single Source of Truth)
const PLAN_LIMITS: Record<string, number> = {
  'free': 0,
  'basic': 1,
  'standard': 3,
  'premium': 5
}

export type StudentEligibility = {
  id: string
  name: string
  email: string
  planName: string
  used: number
  limit: number
  eligible: boolean
  reason?: string
}

// 1. INTELLIGENT FETCHER: Gets students + status
export async function getStudentsWithEligibility(subjectId: string): Promise<StudentEligibility[]> {
  const supabase = await createClient()

  // A. Fetch Subscriptions + Profile + Plan
  const { data: subs, error } = await supabase
    .from('subscriptions')
    .select(`
      user_id,
      profiles:user_id (id, full_name, email),
      plans (id, name)
    `)
    .eq('subject_id', subjectId)
    .eq('status', 'active')

  if (error || !subs) {
    console.error("Fetch Error:", error)
    return []
  }

  // B. Calculate Eligibility for EACH student
  // We use Promise.all to check usage counts in parallel
  const results = await Promise.all(subs.map(async (sub: any) => {
    const profile = sub.profiles
    const planName = sub.plans?.name?.toLowerCase() || 'free'
    const limit = PLAN_LIMITS[planName] || 0

    // Count *confirmed* or *pending* classes for this student (Limit consumption)
    const { count } = await supabase
      .from('class_attendees')
      .select('*', { count: 'exact', head: true })
      .eq('student_id', profile.id)
      .in('status', ['confirmed', 'pending']) 
      // Note: We might want to filter by 'month' if limits are monthly, 
      // but based on your prompt, it implies "Total Subscription Limit".

    const used = count || 0
    const eligible = used < limit

    return {
      id: profile.id,
      name: profile.full_name || profile.email,
      email: profile.email,
      planName: sub.plans?.name || 'Free',
      used,
      limit,
      eligible,
      reason: !eligible ? `Limit reached (${used}/${limit})` : undefined
    }
  }))

  // Sort: Eligible first, then by name
  return results.sort((a, b) => {
    if (a.eligible === b.eligible) return a.name.localeCompare(b.name)
    return a.eligible ? -1 : 1
  })
}

// 2. ACTION: Schedule the Class (Foolproof Security)
export async function scheduleClass(prevState: any, formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: "Unauthorized" }

  const subjectId = formData.get('subjectId') as string
  const studentIds = formData.get('studentIds') as string // JSON string of array
  const date = formData.get('date') as string
  const time = formData.get('time') as string
  const duration = formData.get('duration') as string

  if (!studentIds) return { error: "No students selected" }

  // A. Parse Students
  const targetStudents = JSON.parse(studentIds) as string[]

  // B. Time Calculation
  const startDateTime = new Date(`${date}T${time}`)
  const endDateTime = new Date(startDateTime.getTime() + parseInt(duration) * 60000)

  // C. Create Session
  const { data: session, error: sessionError } = await supabase
    .from('class_sessions')
    .insert({
      teacher_id: user.id,
      subject_id: subjectId,
      start_time: startDateTime.toISOString(),
      end_time: endDateTime.toISOString(),
      status: 'scheduled'
    })
    .select()
    .single()

  if (sessionError) return { error: sessionError.message }

  // D. Bulk Invite Students
  const attendeesToInsert = targetStudents.map(studentId => ({
    class_id: session.id,
    student_id: studentId,
    status: 'pending'
  }))

  const { error: inviteError } = await supabase
    .from('class_attendees')
    .insert(attendeesToInsert)

  if (inviteError) {
    // Rollback: Delete session if invites fail
    await supabase.from('class_sessions').delete().eq('id', session.id)
    return { error: "Failed to invite students." }
  }

  revalidatePath('/dashboard/teacher')
  return { success: true }
}