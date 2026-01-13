import { type NextRequest, NextResponse } from 'next/server'
import { updateSession } from '@/lib/supabase/middleware'

export async function middleware(request: NextRequest) {
  // 1. Initialize Supabase & Refresh Session
  const { user, response } = await updateSession(request)

  const path = request.nextUrl.pathname
  
  // --- 🟢 EXCEPTION: ALLOW TEACHER SIGNUP ---
  // This explicitly allows access to the signup page without checks.
  // We do this BEFORE defining isTeacherRoute to prevent the block.
  if (path === '/teacher/signup') {
    return response
  }

  // 2. Define Protected Paths
  const isStudentRoute = path.startsWith('/student')
  const isTeacherRoute = path.startsWith('/teacher') || path.startsWith('/dashboard/teacher')

  // --- LOGIC GATE 1: UNAUTHORIZED USERS (Not Logged In) ---
  if (!user) {
    // A. Stranger trying to access Student Area -> Signup
    if (isStudentRoute) {
      const url = request.nextUrl.clone()
      url.pathname = '/signup' 
      return NextResponse.redirect(url)
    }

    // B. Stranger trying to access Teacher Area -> Sarcastic Home
    if (isTeacherRoute) {
      const url = request.nextUrl.clone()
      url.pathname = '/access-denied'
      url.searchParams.set('reason', 'teacher_guest')
      return NextResponse.redirect(url)
    }
  }

  // --- LOGIC GATE 2: AUTHORIZED USERS (Logged In) ---
  if (user) {
    const userRole = user.user_metadata?.role || 'student'

    // C. Student trying to access Teacher Area -> Sarcastic Dashboard
    if (isTeacherRoute && userRole === 'student') {
      const url = request.nextUrl.clone()
      url.pathname = '/access-denied'
      url.searchParams.set('reason', 'student_creeping')
      return NextResponse.redirect(url)
    }
  }

  return response
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|auth|login|signup|pricing|access-denied|$).*)',
  ],
}