'use server'

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

export async function confirmClass(classId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: "Unauthorized" }

  const { error } = await supabase
    .from('class_attendees')
    .update({ status: 'confirmed' })
    .eq('class_id', classId)
    .eq('student_id', user.id)

  if (error) return { error: "Failed to confirm class" }

  revalidatePath('/student/classroom')
  return { success: true }
}

export async function rescheduleClass(classId: string, reason: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: "Unauthorized" }

  const { error } = await supabase
    .from('class_attendees')
    .update({ 
        status: 'reschedule_requested',
        reschedule_note: reason 
    })
    .eq('class_id', classId)
    .eq('student_id', user.id)

  if (error) return { error: "Failed to submit request" }

  revalidatePath('/student/classroom')
  return { success: true }
}