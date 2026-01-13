import { type NextRequest, NextResponse } from 'next/server'
import { updateSession } from '@/lib/supabase/middleware'

// 1. MUST export a function named 'middleware'
export async function middleware(request: NextRequest) {
  // Initialize Supabase & Refresh Session
  // This updates the cookie so the client stays logged in
  const { user, response } = await updateSession(request)

  // 2. Define Protected Paths
  const path = request.nextUrl.pathname
  
  // --- 🟢 EXCEPTION: ALLOW TEACHER SIGNUP ---
  // This explicitly allows access to the signup page without checks.
  // We do this BEFORE defining isTeacherRoute to prevent the block.
  if (path === '/teacher/signup') {
    return response
  }

  const isStudentRoute = path.startsWith('/student')
  // We treat any other path starting with /teacher as protected
  const isTeacherRoute = path.startsWith('/teacher')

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
    // Get Role from Metadata (Fastest check)
    const userRole = user.user_metadata?.role || 'student'

    // C. Student trying to access Teacher Area -> Sarcastic Dashboard
    if (isTeacherRoute && userRole === 'student') {
      const url = request.nextUrl.clone()
      url.pathname = '/access-denied'
      url.searchParams.set('reason', 'student_creeping')
      return NextResponse.redirect(url)
    }
    
    // (Optional) D. Teacher trying to access Student Area?
    // We allow this by default (teachers can view student content).
  }

  return response
}

// 3. Configuration: Only run middleware on these paths
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - / (landing page - open to all)
     * - /auth (login/signup pages - open to all)
     * - /access-denied (allow the error page itself)
     */
    '/((?!_next/static|_next/image|favicon.ico|auth|login|signup|pricing|access-denied|$).*)',
  ],
}