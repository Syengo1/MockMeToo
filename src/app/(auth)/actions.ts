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

  // 3. CRITICAL: Wait for Trigger to create Profile (Race Condition Fix)
  // We poll the database for up to 2.5 seconds to ensure the profile exists
  // before we try to link a subscription to it.
  let profileExists = false
  for (let i = 0; i < 5; i++) {
    const { data: profile } = await supabase
        .from('profiles')
        .select('id')
        .eq('id', userId)
        .single()
    
    if (profile) {
        profileExists = true
        break
    }
    // Wait 500ms before retrying
    await new Promise(resolve => setTimeout(resolve, 500))
  }

  // Fallback: If trigger failed, insert manually to save the signup
  if (!profileExists) {
      await supabase.from('profiles').insert({
          id: userId,
          email: email,
          full_name: fullName,
          role: 'student'
      })
  }

  // 4. Create Subscriptions
  // Fetch Subject IDs based on the slugs
  const { data: subjectRows } = await supabase
    .from('subjects')
    .select('id, slug')
    .in('slug', subjects)

  if (!subjectRows || subjectRows.length === 0) {
      return { error: "Could not find selected subjects." }
  }

  // TODO: INTEGRATION POINT - PAYMENT GATEWAY
  // 1. If planId != 'free', create Payment Intent (Stripe/Mpesa)
  // 2. Insert subscription with status: 'incomplete'
  // 3. Return payment URL to frontend.
  // For now, we assume success:
  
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
    return { error: "Account created but subscription failed. Please contact support." }
  }

  return { success: true }
}