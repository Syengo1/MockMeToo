'use server'

import { createClient } from '@/lib/supabase/server'
// CHANGE 1: Import the shared helper instead of the raw package
import { createAdminClient } from '@/lib/supabase/admin' 
import { z } from "zod"

const teacherSignupSchema = z.object({
  fullName: z.string().min(2, "Full name is required"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  subjects: z.array(z.string()).min(1, "Pick at least one subject to teach"),
  accessKey: z.string().refine(val => val === "TEACH-2026", "Invalid Admin Access Key"),
})

export async function createTeacherAccount(data: unknown) {
  
  // 1. VALIDATE INPUT
  const result = teacherSignupSchema.safeParse(data)
  if (!result.success) {
    return { error: result.error.issues[0].message }
  }
  
  const { email, password, fullName, subjects } = result.data
  const supabase = await createClient()

  // 2. CREATE AUTH USER
  // This triggers the database to create the profile via 'handle_new_user'
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { 
        full_name: fullName,
        role: 'teacher',
      }
    }
  })

  if (authError) {
    return { error: authError.message }
  }

  if (!authData.user) {
    return { error: "Signup failed. Please try again." }
  }

  // 3. ASSIGN SUBJECTS (Using Admin Privileges)
  try {
    // CHANGE 2: Use the shared function. Cleaner and reuses config.
    const adminClient = createAdminClient()

    // A. Resolve Subject Slugs to UUIDs
    const { data: subjectRows, error: subjectError } = await adminClient
      .from('subjects')
      .select('id, slug')
      .in('slug', subjects)

    if (subjectError || !subjectRows || subjectRows.length === 0) {
      console.error("Subject Lookup Error:", subjectError)
      return { success: true, warning: "Account created, but subjects were not assigned (Invalid subjects)." }
    }

    // B. Prepare Rows
    const assignments = subjectRows.map(subject => ({
      teacher_id: authData.user!.id, // Use the new user's ID
      subject_id: subject.id
    }))

    // C. Insert into Join Table
    const { error: assignError } = await adminClient
      .from('teacher_subjects')
      .insert(assignments)

    if (assignError) {
      console.error("Assignment Error:", assignError)
      return { success: true, warning: "Account created, but subject assignment failed." }
    }

  } catch (err) {
    console.error("Critical Admin Error:", err)
    return { success: true, warning: "Account created, but system error prevented subject assignment." }
  }

  return { success: true }
}