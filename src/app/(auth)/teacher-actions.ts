'use server'

import { createClient } from '@/lib/supabase/server'
import { createClient as createAdminClient } from '@supabase/supabase-js'
import { z } from "zod"

// 1. Validation Schema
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

  // 2. CREATE AUTH USER (Standard Client)
  // This triggers the 'handle_new_user' DB function which creates the Profile row
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { 
        full_name: fullName, 
        role: 'teacher',
        // We still keep this as a backup/quick-read, but it's no longer the source of truth
        assigned_subjects: subjects 
      },
    },
  })

  if (authError || !authData.user) {
    return { error: authError?.message || "Account creation failed" }
  }

  const newTeacherId = authData.user.id

  // 3. ASSIGN SUBJECTS (Service Role Client)
  // We use the Service Role key to bypass RLS because the new teacher 
  // doesn't have permission to write to 'teacher_subjects' yet.
  
  try {
    const adminClient = createAdminClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false
        }
      }
    )

    // A. Resolve Subject Slugs (e.g., 'math') to UUIDs
    const { data: subjectRows, error: subjectError } = await adminClient
      .from('subjects')
      .select('id, slug')
      .in('slug', subjects) // 'subjects' is the array of strings from the form

    if (subjectError || !subjectRows) {
      console.error("Subject Lookup Error:", subjectError)
      // We don't fail the whole signup, but we log it. 
      // The user exists, but subjects need manual fixing if this fails.
      return { success: true, warning: "Account created, but subject assignment failed." }
    }

    // B. Prepare Rows for Insertion
    const assignments = subjectRows.map(subject => ({
      teacher_id: newTeacherId,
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
    // Return success because the Account WAS created, preventing the user from trying again and getting "Email already exists"
    return { success: true, warning: "System error during setup." }
  }

  return { success: true }
}