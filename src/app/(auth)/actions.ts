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

  // 1. Sign up the user
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
        // We save the full name immediately to the user metadata
        data: {
            full_name: fullName,
            role: 'student', // Default role
        },
        // For local dev, we might skip email verification, but best to keep it standard
        emailRedirectTo: `${origin}/auth/callback`,
    },
  })

  if (error) {
    return { error: error.message }
  }
  
  // 2. Insert into our public 'profiles' table via the Trigger? 
  // Ideally, Supabase triggers handle this. 
  // But for now, let's trust the trigger we will set up in Step 10.
  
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

  // 3. Create Subscriptions
  // Note: In a real app, we would query the 'subjects' table to get real UUIDs.
  // For now, we are creating the subscription entries.
  
  // We need to fetch the Subject IDs based on the slugs (math, physics, etc.)
  const { data: subjectRows } = await supabase
    .from('subjects')
    .select('id, slug')
    .in('slug', subjects)

  if (!subjectRows || subjectRows.length === 0) {
      return { error: "Could not find selected subjects." }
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
    // We don't fail the whole signup here, but we log it.
    // In production, you'd want to rollback or retry.
    return { error: "Account created but subscription failed. Please contact support." }
  }

  return { success: true }
}