'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { headers } from 'next/headers'
import { completeSignupSchema, SignupFormData } from "@/lib/validators/signup"

export async function login(formData: FormData) {
  const supabase = await createClient()
  const email = formData.get('email') as string
  const password = formData.get('password') as string

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/', 'layout')
  redirect('/dashboard/student')
}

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

export async function signout() {
    const supabase = await createClient()
    await supabase.auth.signOut()
    redirect('/login')
}

export async function createFullStudentAccount(data: SignupFormData) {
  const supabase = await createClient()
  
  // 1. Validate Data on Server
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

  // 3. FAIL-SAFE PROFILE CREATION (No waiting loop)
  // We attempt to insert the profile manually. 
  // If the Trigger already created it, 'ignoreDuplicates' ensures this doesn't crash.
  // This eliminates the race condition entirely.
  const { error: profileError } = await supabase
      .from('profiles')
      .upsert({
          id: userId,
          email: email,
          full_name: fullName,
          role: 'student'
      }, { onConflict: 'id', ignoreDuplicates: true })

  if (profileError) {
      // In rare cases where upsert fails (RLS), we log but don't block.
      console.error("Profile creation warning:", profileError)
  }

  // 4. Fetch Subject IDs (Data Integrity Check)
  const { data: subjectRows } = await supabase
    .from('subjects')
    .select('id, slug')
    .in('slug', subjects)

  if (!subjectRows || subjectRows.length === 0) {
      return { error: "Could not find selected subjects." }
  }

  // 5. Create Subscriptions
  // TODO: Payment Gateway Integration would happen here.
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
    return { error: "Account created but subscription setup failed. Please contact support." }
  }

  return { success: true }
}