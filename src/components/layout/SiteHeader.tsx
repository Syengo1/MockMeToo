import { createClient } from "@/lib/supabase/server"
import { Navbar } from "./Navbar"

export async function SiteHeader() {
  const supabase = await createClient()
  
  // 1. Check Authentication
  const { data: { user } } = await supabase.auth.getUser()

  let userData = null

  if (user) {
    // 2. If logged in, quickly fetch role (Optimization: select minimal fields)
    const { data: profile } = await supabase
      .from('profiles')
      .select('role, full_name')
      .eq('id', user.id)
      .single()
      
    userData = {
      id: user.id,
      role: profile?.role || user.user_metadata?.role || 'student', // Fallback safety
      name: profile?.full_name
    }
  }

  // 3. Render the Client Navbar with the data
  return <Navbar user={userData} />
}