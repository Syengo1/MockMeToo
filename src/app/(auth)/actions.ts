'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { headers } from 'next/headers'
import { completeSignupSchema, SignupFormData } from "@/lib/validators/signup"

// --- UNIVERSAL LOGIN LOGIC ---
export async function login(formData: FormData) {
  const supabase = await createClient()
  const email = formData.get('email') as string
  const password = formData.get('password') as string

  // 1. Authenticate User
  const { data: authData, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error || !authData.user) {
    return { error: error?.message || "Authentication failed" }
  }

  // 2. Interrogate: Who is this user?
  // We fetch the role from the 'profiles' table to be 100% sure.
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', authData.user.id)
    .single()

  // Fallback: If DB read fails, try metadata, otherwise default to student to avoid crashes
  const userRole = profile?.role || authData.user.user_metadata?.role || 'student'

  // 3. Redirect based on Role
  // We revalidate the root layout to update the Navbar/Sidebar state immediately
  revalidatePath('/', 'layout')

  switch (userRole) {
    case 'teacher':
      redirect('/teacher')
    case 'admin':
      redirect('/dashboard/admin') // Future-proofing
    case 'student':
    default:
      redirect('/student')
  }
}

// --- SIGNUP LOGIC (Standard) ---
export async function signup(formData: FormData) {
  const supabase = await createClient()
  const origin = (await headers()).get('origin')
  
  const email = formData.get('email') as string
  const password = formData.get('password') as string
  const fullName = formData.get('fullName') as string

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
        data: {
            full_name: fullName,
            role: 'student', 
        },
        emailRedirectTo: `${origin}/auth/callback`,
    },
  })

  if (error) {
    return { error: error.message }
  }
  
  return { success: true, message: 'Check your email to verify your account.' }
}

// --- LOGOUT LOGIC ---
export async function signout() {
    const supabase = await createClient()
    await supabase.auth.signOut()
    redirect('/login')
}

// --- COMPLEX STUDENT CREATION (Wizard) ---
export async function createFullStudentAccount(data: SignupFormData) {
  const supabase = await createClient()
  
  // NOTE: If you haven't created 'src/lib/supabase/admin.ts' yet, 
  // you might need to use the standard client or create the admin client inline here.
  // For safety, let's assume standard client for Auth, and we rely on the Trigger for Profile.
  
  // 1. Validate Data
  const result = completeSignupSchema.safeParse(data)
  if (!result.success) {
    return { error: "Invalid data provided." }
  }

  const { email, password, fullName, subjects, planId } = result.data

  // 2. Create Auth User
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName, role: 'student' },
    },
  })

  if (authError || !authData.user) {
    return { error: authError?.message || "Signup failed" }
  }

  const userId = authData.user.id

  // 3. Create Subscriptions
  // Since RLS policies usually block users from inserting their own 'subscriptions' directly
  // unless we have a policy "Users can create their own subscriptions", we rely on that.
  // *If* you have strict RLS, you would need the Service Role client here.
  
  // Assuming we have the 'subjects' table available to read:
  const { data: subjectRows } = await supabase
    .from('subjects')
    .select('id, slug')
    .in('slug', subjects)

  if (!subjectRows || subjectRows.length === 0) {
      // Non-critical warning: User created, but subjects failed.
      return { success: true } 
  }

  const subscriptionsToInsert = subjectRows.map((subject) => ({
    user_id: userId,
    plan_id: planId,
    subject_id: subject.id,
    status: 'active' as const, 
  }))

  const { error: subError } = await supabase
    .from('subscriptions')
    .insert(subscriptionsToInsert)

  if (subError) {
    console.error("Subscription Error:", subError)
    // We return success because the ACCOUNT was created. 
    // Handling "Half-created" states is complex, but blocking them is worse.
    return { success: true }
  }

  return { success: true }
}