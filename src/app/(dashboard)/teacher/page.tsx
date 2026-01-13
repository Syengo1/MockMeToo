import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { getSmartGreeting } from "@/lib/logic/greetings"
import { 
  Users, 
  FileText, 
  CalendarClock, 
  TrendingUp, 
  Plus,
  Video,
  ArrowRight,
  Clock,
  Sparkles
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

export default async function TeacherDashboard() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) return null

  // =================================================================
  // 1. DATA FETCHING
  // =================================================================
  
  const { data: mySubjects } = await supabase
    .from('teacher_subjects')
    .select('subject_id')
    .eq('teacher_id', user.id)
  
  const subjectIds = mySubjects?.map(s => s.subject_id) || []

  const [
    { count: studentCount },
    { count: materialCount },
    { count: completedClasses },
    { data: upcomingClasses },
    { data: recentEnrollments }
  ] = await Promise.all([
    supabase.from('subscriptions').select('*', { count: 'exact', head: true }).in('subject_id', subjectIds).eq('status', 'active'),
    supabase.from('materials').select('*', { count: 'exact', head: true }).eq('author_id', user.id),
    supabase.from('class_sessions').select('*', { count: 'exact', head: true }).eq('teacher_id', user.id).lt('end_time', new Date().toISOString()),
    supabase.from('class_sessions').select(`*, subject:subjects(name), attendees:class_attendees(count)`).eq('teacher_id', user.id).gt('end_time', new Date().toISOString()).order('start_time', { ascending: true }).limit(3),
    supabase.from('subscriptions').select(`created_at, profile:profiles(full_name, email), subject:subjects(name)`).in('subject_id', subjectIds).order('created_at', { ascending: false }).limit(5)
  ])

  // =================================================================
  // 2. LOGIC FIXES
  // =================================================================
  
  const nextClass = upcomingClasses?.[0]
  
  // FIX: Handle the object returned by getSmartGreeting
  const greetingData = getSmartGreeting(user.user_metadata?.full_name || "Instructor")
  // We check if it's a string (legacy) or object (new) to prevent crashes
  const headline = typeof greetingData === 'string' ? greetingData : greetingData.headline

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      
      {/* HEADER */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          {/* FIX: Render the string 'headline', not the object */}
          <h1 className="text-3xl font-bold text-brand-navy tracking-tight">{headline}</h1>
          <p className="text-muted-foreground mt-1">
            Here is what's happening in your digital classroom today.
          </p>
        </div>
        <div className="flex items-center gap-2">
           <Button asChild variant="outline" className="bg-white hover:bg-gray-50 text-brand-navy border-brand-navy/20">
              <Link href="/teacher/schedule">
                 <CalendarClock className="mr-2 h-4 w-4" /> Schedule Class
              </Link>
           </Button>
           <Button asChild className="bg-brand-navy hover:bg-brand-teal text-white shadow-lg shadow-brand-navy/20">
              <Link href="/teacher/upload">
                 <Plus className="mr-2 h-4 w-4" /> Upload Content
              </Link>
           </Button>
        </div>
      </div>

      {/* METRICS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
         <StatCard 
            title="Active Students" 
            value={studentCount || 0} 
            icon={Users} 
            color="text-blue-600" 
            bg="bg-blue-100"
            subtext={subjectIds.length > 0 ? "Across your subjects" : "Assign subjects to see"}
         />
         <StatCard 
            title="Library Assets" 
            value={materialCount || 0} 
            icon={FileText} 
            color="text-purple-600" 
            bg="bg-purple-100"
            subtext="Documents & Videos"
         />
         <StatCard 
            title="Classes Taught" 
            value={completedClasses || 0} 
            icon={Video} 
            color="text-brand-teal" 
            bg="bg-teal-100"
            subtext="Lifetime Sessions"
         />
         <Card className="border-none shadow-md bg-linear-to-br from-brand-navy to-slate-900 text-white relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-xl group-hover:bg-white/20 transition-all"></div>
            <CardContent className="p-6 relative z-10">
               <div className="flex items-center justify-between mb-4">
                  <div className="p-2 bg-white/10 rounded-lg">
                     <TrendingUp className="h-5 w-5 text-brand-yellow" />
                  </div>
                  <Badge variant="outline" className="text-brand-yellow border-brand-yellow/30 bg-brand-yellow/10">
                     Live
                  </Badge>
               </div>
               <div>
                  <p className="text-3xl font-bold">{upcomingClasses?.length || 0}</p>
                  <p className="text-sm text-gray-300 font-medium">Upcoming Sessions</p>
                  <p className="text-xs text-gray-400 mt-2">
                     Next: {nextClass ? new Date(nextClass.start_time).toLocaleDateString() : "None Scheduled"}
                  </p>
               </div>
            </CardContent>
         </Card>
      </div>

      {/* MAIN CONTENT */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
         
         {/* UPCOMING CLASSES */}
         <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-brand-navy flex items-center gap-2">
                    <CalendarClock className="h-5 w-5 text-brand-teal" /> Your Agenda
                </h3>
                <Link href="/teacher/schedule" className="text-sm font-medium text-brand-teal hover:underline flex items-center">
                    View Full Schedule <ArrowRight className="ml-1 h-3 w-3" />
                </Link>
            </div>

            {upcomingClasses && upcomingClasses.length > 0 ? (
                <div className="grid gap-4">
                    {upcomingClasses.map((session: any) => (
                        <Card key={session.id} className="border-l-4 border-l-brand-teal hover:shadow-md transition-all group">
                            <CardContent className="p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                                <div className="flex gap-4">
                                    {/* FIX: min-w-[70px] -> min-w-17.5 */}
                                    <div className="bg-gray-50 group-hover:bg-brand-teal/5 transition-colors p-3 rounded-xl text-center min-w-17.5 border border-gray-100">
                                        <p className="text-xs font-bold text-gray-500 uppercase">
                                            {new Date(session.start_time).toLocaleString('en-US', { month: 'short' })}
                                        </p>
                                        <p className="text-xl font-bold text-brand-navy">
                                            {new Date(session.start_time).getDate()}
                                        </p>
                                    </div>
                                    
                                    <div>
                                        <div className="flex items-center gap-2 mb-1">
                                            <Badge variant="secondary" className="font-semibold text-brand-navy">
                                                {session.subject?.name}
                                            </Badge>
                                            <Badge variant="outline" className={cnStatus(session.status)}>
                                                {session.status}
                                            </Badge>
                                        </div>
                                        <h4 className="font-bold text-lg text-foreground">
                                            Online Session
                                        </h4>
                                        <p className="text-sm text-muted-foreground flex items-center gap-3 mt-1">
                                            <span className="flex items-center gap-1">
                                                <Clock className="w-3 h-3" />
                                                {new Date(session.start_time).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                            </span>
                                            <span className="flex items-center gap-1">
                                                <Users className="w-3 h-3" />
                                                1 Student
                                            </span>
                                        </p>
                                    </div>
                                </div>

                                <Button size="sm" className="w-full sm:w-auto bg-brand-navy hover:bg-brand-teal">
                                    Prepare
                                </Button>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            ) : (
                <EmptyState 
                    title="No Upcoming Classes" 
                    message="Your schedule is clear. Use this time to upload new content or grade assignments." 
                    actionLink="/teacher/schedule"
                    actionText="Schedule Now"
                />
            )}
         </div>

         {/* RECENT ACTIVITY */}
         <div className="space-y-6">
            <h3 className="text-xl font-bold text-brand-navy flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-brand-yellow" /> Live Activity
            </h3>
            
            <Card className="border-none shadow-sm bg-white/50 backdrop-blur-sm">
                <CardHeader className="pb-2">
                    <CardTitle className="text-base">Recent Enrollments</CardTitle>
                    <CardDescription>New students joining your subjects.</CardDescription>
                </CardHeader>
                <CardContent className="p-0">
                    {/* FIX: h-[350px] -> h-87.5 */}
                    <ScrollArea className="h-87.5 px-6 pb-6">
                        {recentEnrollments && recentEnrollments.length > 0 ? (
                            <div className="space-y-6 pt-4">
                                {recentEnrollments.map((item: any, i: number) => (
                                    <div key={i} className="flex gap-4 relative">
                                        {i !== recentEnrollments.length - 1 && (
                                            /* FIX: bottom-[-24px] -> -bottom-6 */
                                            <div className="absolute left-4 top-10 -bottom-6 w-0.5 bg-gray-100"></div>
                                        )}
                                        
                                        <Avatar className="h-8 w-8 border border-white shadow-sm mt-1 z-10">
                                            <AvatarImage src={`/avatars/0${(i % 5) + 1}.png`} />
                                            <AvatarFallback className="bg-brand-teal text-white text-xs">
                                                {item.profile?.full_name?.substring(0,2).toUpperCase()}
                                            </AvatarFallback>
                                        </Avatar>
                                        
                                        <div className="flex-1">
                                            <p className="text-sm font-medium text-brand-navy">
                                                {item.profile?.full_name}
                                            </p>
                                            <p className="text-xs text-gray-500">
                                                Enrolled in <span className="font-semibold text-brand-teal">{item.subject?.name}</span>
                                            </p>
                                            <p className="text-[10px] text-gray-400 mt-1">
                                                {new Date(item.created_at).toLocaleDateString()}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="py-8 text-center text-sm text-gray-400 italic">
                                No recent activity found.
                            </div>
                        )}
                    </ScrollArea>
                </CardContent>
            </Card>
         </div>

      </div>
    </div>
  )
}

function StatCard({ title, value, icon: Icon, color, bg, subtext }: any) {
    return (
        <Card className="border-none shadow-sm hover:shadow-md transition-all hover:-translate-y-1 duration-300">
            <CardContent className="p-6">
                <div className="flex items-center justify-between">
                    <div className={`h-12 w-12 rounded-xl ${bg} flex items-center justify-center`}>
                        <Icon className={`h-6 w-6 ${color}`} />
                    </div>
                </div>
                <div className="mt-4">
                    <h3 className="text-3xl font-bold text-brand-navy tracking-tight">{value}</h3>
                    <p className="text-sm font-medium text-gray-500 mt-1">{title}</p>
                    <p className="text-xs text-gray-400 mt-2 flex items-center gap-1">
                        {subtext}
                    </p>
                </div>
            </CardContent>
        </Card>
    )
}

function EmptyState({ title, message, actionLink, actionText }: any) {
    return (
        <Card className="border-2 border-dashed border-gray-200 bg-gray-50/50">
            <CardContent className="flex flex-col items-center justify-center p-10 text-center">
                <div className="h-12 w-12 bg-white rounded-full shadow-sm flex items-center justify-center mb-4">
                    <CalendarClock className="h-6 w-6 text-gray-300" />
                </div>
                <h3 className="text-lg font-bold text-gray-900">{title}</h3>
                <p className="text-sm text-gray-500 max-w-sm mt-1 mb-6">{message}</p>
                <Button asChild variant="outline">
                    <Link href={actionLink}>{actionText}</Link>
                </Button>
            </CardContent>
        </Card>
    )
}

function cnStatus(status: string) {
    switch (status) {
        case 'scheduled': return "text-blue-600 border-blue-200 bg-blue-50"
        case 'confirmed': return "text-green-600 border-green-200 bg-green-50"
        case 'cancelled': return "text-red-600 border-red-200 bg-red-50"
        default: return "text-gray-600 border-gray-200 bg-gray-50"
    }
}