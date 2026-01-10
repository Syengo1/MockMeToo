'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function publishMaterial(formData: FormData) {
  const supabase = await createClient()
  
  // 1. Extract Data
  const title = formData.get('title') as string
  const subjectId = formData.get('subjectId') as string
  const minPlanLevel = parseInt(formData.get('minPlanLevel') as string)
  const filePath = formData.get('filePath') as string // The path from Storage
  const type = formData.get('type') as 'pdf' | 'video'
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: "Unauthorized" }

  // 2. Insert into Database
  // This relies on the 'Teachers can only upload to assigned subjects' RLS policy we created earlier.
  // If a Math teacher tries to upload to Physics, this INSERT will fail automatically.
  const { error } = await supabase.from('materials').insert({
    title,
    subject_id: subjectId,
    min_plan_level: minPlanLevel,
    type,
    url: filePath, // Storing the storage path (e.g., 'math/123.pdf')
    author_id: user.id
  })

  if (error) {
    console.error("DB Error:", error)
    return { error: "Failed to publish. Are you assigned to this subject?" }
  }

  revalidatePath('/teacher')
  return { success: true }
}