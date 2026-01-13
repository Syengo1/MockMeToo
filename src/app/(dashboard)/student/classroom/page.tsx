import { createClient } from "@/lib/supabase/server"
import { checkStudentEligibility } from "@/lib/logic/class-limits"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Calendar, Clock, Video, AlertCircle, CheckCircle, XCircle } from "lucide-react"
import { ConfirmClassDialog } from "@/components/features/classroom/ConfirmClassDialog"
import { RescheduleDialog } from "@/components/features/classroom/RescheduleDialog"

export default async function ClassroomPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  // 1. Fetch Eligibility & Limits
  const { eligible, limit, used } = await checkStudentEligibility(user.id)
  
  // FIX 1: Safely handle undefined limit
  const safeLimit = limit || 0
  const safeUsed = used || 0

  // 2. Fetch Classes
  const { data: classes } = await supabase
    .from('class_attendees')
    .select(`
      status,
      class_sessions (
        id,
        start_time,
        end_time,
        zoom_link,
        status,
        teacher: profiles!teacher_id (full_name),
        subject: subjects (name)
      )
    `)
    .eq('student_id', user.id)
    .neq('class_sessions.status', 'cancelled')
    .order('class_sessions(start_time)', { ascending: true })

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-8">
      
      {/* SECTION 1: ALLOWANCE TRACKER */}
      <div className="flex flex-col md:flex-row gap-6">
        <Card className="flex-1 bg-brand-navy text-white border-none">
           <CardContent className="p-6">
              <h2 className="text-lg font-bold flex items-center gap-2">
                 <Video className="text-brand-yellow" /> Class Allowance
              </h2>
              <div className="mt-4 flex items-end gap-2">
                 {/* FIX 1: Use safe variables */}
                 <span className="text-4xl font-bold">{Math.max(0, safeLimit - safeUsed)}</span>
                 <span className="text-gray-400 mb-1">classes remaining</span>
              </div>
              <div className="w-full bg-white/10 h-2 rounded-full mt-4 overflow-hidden">
                 <div 
                   className="bg-brand-teal h-full transition-all" 
                   style={{ width: `${Math.min(100, (safeUsed / (safeLimit || 1)) * 100)}%` }} 
                 />
              </div>
              {!eligible && safeLimit > 0 && (
                 <p className="text-xs text-red-300 mt-2 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> Limit reached. Upgrade to book more.
                 </p>
              )}
           </CardContent>
        </Card>

        {/* SECTION 2: NEXT CLASS */}
        {/* FIX 2: Updated class syntax flex-[2] -> flex-2 */}
        <div className="flex-2">
           {classes && classes.length > 0 ? (
              <NextClassCard classData={classes[0]} /> 
           ) : (
              <EmptyState />
           )}
        </div>
      </div>

      {/* SECTION 3: CLASS LIST */}
      <div className="space-y-4">
         <h3 className="text-xl font-bold text-brand-navy">Your Schedule</h3>
         <div className="grid gap-4">
            {classes?.map((item: any) => (
               <ClassRow key={item.class_sessions.id} data={item} />
            ))}
         </div>
      </div>
    </div>
  )
}

function ClassRow({ data }: { data: any }) {
  const session = data.class_sessions
  const isPending = data.status === 'pending'
  
  return (
    <Card className={`border-l-4 ${isPending ? 'border-l-brand-yellow' : 'border-l-brand-teal'}`}>
       <div className="p-4 flex flex-col md:flex-row items-center justify-between gap-4">
          
          <div className="flex items-center gap-4 flex-1">
             {/* FIX 3: min-w-[70px] -> min-w-17.5 */}
             <div className="bg-gray-100 p-3 rounded-lg text-center min-w-17.5">
                <p className="text-xs font-bold text-gray-500 uppercase">
                    {new Date(session.start_time).toLocaleString('en-US', { month: 'short' })}
                </p>
                <p className="text-xl font-bold text-brand-navy">
                    {new Date(session.start_time).getDate()}
                </p>
             </div>
             <div>
                <h4 className="font-bold text-brand-navy">{session.subject.name} Session</h4>
                <p className="text-sm text-gray-500 flex items-center gap-2">
                   <Clock className="w-3 h-3" /> 
                   {new Date(session.start_time).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} 
                   {' - '}
                   {new Date(session.end_time).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                </p>
                <p className="text-xs text-brand-teal mt-1">with {session.teacher.full_name}</p>
             </div>
          </div>

          <div className="flex items-center gap-2">
             {isPending ? (
                <>
                   <RescheduleDialog classId={session.id} />
                   <ConfirmClassDialog classId={session.id} />
                </>
             ) : (
                <Button variant="outline" className="text-green-600 border-green-200 bg-green-50" disabled>
                   <CheckCircle className="w-4 h-4 mr-2" /> Confirmed
                </Button>
             )}
             
             {data.status === 'confirmed' && (
                 <Button className="bg-brand-navy hover:bg-brand-teal">
                    <Video className="w-4 h-4 mr-2" /> Join Zoom
                 </Button>
             )}
          </div>
       </div>
    </Card>
  )
}

function EmptyState() {
    return (
        <Card className="h-full border-dashed flex flex-col items-center justify-center p-8 text-center bg-gray-50">
            <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm mb-3">
                <Video className="text-gray-400" />
            </div>
            <h3 className="font-bold text-gray-700">No Classes Scheduled</h3>
            <p className="text-sm text-gray-500 max-w-xs mx-auto">
                Your teachers will schedule sessions based on your plan. Check back here for notifications.
            </p>
        </Card>
    )
}

function NextClassCard({ classData }: { classData: any }) {
    return (
        // FIX 4: bg-gradient-to-br -> bg-linear-to-br
        <Card className="h-full bg-linear-to-br from-brand-teal to-brand-navy text-white border-none relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-10 -mt-10 blur-xl"></div>
            <CardHeader>
                <Badge className="w-fit bg-brand-yellow text-brand-navy hover:bg-brand-yellow">Up Next</Badge>
                <CardTitle className="mt-2 text-2xl">{classData.class_sessions.subject.name}</CardTitle>
                <CardDescription className="text-blue-100 flex items-center gap-2">
                    <Calendar className="w-4 h-4" /> 
                    {new Date(classData.class_sessions.start_time).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric'})}
                </CardDescription>
            </CardHeader>
            <CardContent>
                <div className="bg-black/20 rounded-lg p-4 backdrop-blur-sm border border-white/10">
                    <p className="text-sm text-gray-300 mb-1">Status</p>
                    <div className="flex justify-between items-center">
                        <span className="font-bold uppercase tracking-wider text-sm">{classData.status}</span>
                        {classData.status === 'pending' && <span className="text-xs bg-red-500 px-2 py-0.5 rounded text-white animate-pulse">Action Required</span>}
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}