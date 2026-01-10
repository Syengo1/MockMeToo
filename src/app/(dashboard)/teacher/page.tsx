import { createClient } from "@/lib/supabase/server"
import { getSmartGreeting } from "@/lib/logic/greetings" // We reuse our smart logic
import { 
  Users, 
  FileText, 
  TrendingUp, 
  UploadCloud, 
  MessageSquare, 
  MoreVertical,
  Activity
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { redirect } from "next/navigation"

// Mock Data for the "Intelligent" parts (Replace with DB queries later)
const TEACHER_STATS = {
  totalStudents: 124,
  totalMaterials: 45,
  viewsToday: 312,
  engagementRate: "+12%"
}

const RECENT_ACTIVITY = [
  { action: "Student Enrollment", detail: "5 new students joined Physics (Basic)", time: "10m ago", icon: Users },
  { action: "Material Viewed", detail: "Algebra II - PDF was viewed 40 times", time: "2h ago", icon: Activity },
  { action: "System Alert", detail: "Weekly engagement report is ready", time: "1d ago", icon: FileText },
]

export default async function TeacherDashboard() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  // 1. Fetch Teacher Profile (including their assigned subjects)
  // We grab the metadata we saved during that special 'Teacher Signup' flow
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  // Fallback if they somehow got here without being a teacher
  if (profile?.role !== 'teacher') {
     return <div className="p-10 text-red-500">Access Restricted: Educators Only.</div>
  }

  // 2. Intelligent Greeting Logic
  const { headline } = getSmartGreeting(profile.full_name || "Instructor")
  const assignedSubjects = (user.user_metadata?.assigned_subjects as string[]) || ["math"] // Default fallbacks

  return (
    <div className="min-h-screen p-6 md:p-10 max-w-7xl mx-auto space-y-8">
      
      {/* SECTION 1: HEADER & QUICK ACTIONS */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
            <h1 className="text-3xl font-bold text-brand-navy tracking-tight">
                {headline} 👨‍🏫
            </h1>
            <p className="text-muted-foreground mt-1">
                Here is what is happening in your classrooms today.
            </p>
        </div>
        <div className="flex gap-3">
             <Button asChild className="bg-brand-navy text-white hover:bg-brand-teal transition-colors shadow-lg shadow-brand-navy/20">
                <Link href="/teacher/upload">
                    <UploadCloud className="mr-2 h-4 w-4" />
                    Upload New Material
                </Link>
             </Button>
        </div>
      </div>

      {/* SECTION 2: ANALYTICS PULSE (The "Health" Check) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
         <StatCard 
            title="Active Students" 
            value={TEACHER_STATS.totalStudents.toString()} 
            icon={Users} 
            trend="+3 this week" 
            color="text-blue-600"
            bg="bg-blue-50"
         />
         <StatCard 
            title="Total Materials" 
            value={TEACHER_STATS.totalMaterials.toString()} 
            icon={FileText} 
            trend="4 uploaded today"
            color="text-purple-600"
            bg="bg-purple-50"
         />
         <StatCard 
            title="Content Views" 
            value={TEACHER_STATS.viewsToday.toString()} 
            icon={Activity} 
            trend="High traffic"
            color="text-green-600"
            bg="bg-green-50"
         />
         <StatCard 
            title="Engagement" 
            value={TEACHER_STATS.engagementRate} 
            icon={TrendingUp} 
            trend="vs last month"
            color="text-brand-yellow"
            bg="bg-yellow-50"
         />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* LEFT COLUMN: CLASSROOM MANAGEMENT (2/3) */}
        <div className="lg:col-span-2 space-y-8">
            
            {/* A. My Teaching Subjects */}
            <section>
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-bold text-brand-navy">My Classrooms</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {assignedSubjects.map((subjectSlug) => (
                        <Card key={subjectSlug} className="group border-l-4 border-l-brand-teal hover:shadow-lg transition-all cursor-pointer">
                            <CardHeader className="pb-3">
                                <div className="flex justify-between items-start">
                                    <Badge variant="outline" className="uppercase text-[10px] bg-brand-navy/5">
                                        Active
                                    </Badge>
                                    <Button variant="ghost" size="icon" className="h-8 w-8">
                                        <MoreVertical className="h-4 w-4 text-gray-400" />
                                    </Button>
                                </div>
                                <CardTitle className="text-xl capitalize text-brand-navy group-hover:text-brand-teal transition-colors">
                                    {subjectSlug}
                                </CardTitle>
                                <CardDescription>
                                    Manage content, students, and plans.
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="flex gap-2 mt-2">
                                    <Link href="/teacher/upload" className="flex-1">
                                        <Button variant="outline" size="sm" className="w-full text-xs">
                                            <UploadCloud className="mr-2 h-3 w-3" /> Add Content
                                        </Button>
                                    </Link>
                                    <Button variant="outline" size="sm" className="flex-1 text-xs">
                                        <Users className="mr-2 h-3 w-3" /> Students
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                    
                    {/* Add New Subject Placeholder (Admin Request) */}
                    <Card className="border-dashed flex flex-col items-center justify-center p-6 text-center text-muted-foreground hover:bg-gray-50 cursor-pointer border-2">
                         <div className="h-10 w-10 bg-gray-100 rounded-full flex items-center justify-center mb-2">
                            <MessageSquare className="h-5 w-5" />
                         </div>
                         <p className="font-semibold text-sm">Request New Subject</p>
                         <p className="text-xs">Contact Admin</p>
                    </Card>
                </div>
            </section>

            {/* B. Performance / Tips */}
            <section className="bg-brand-navy rounded-xl p-6 text-white relative overflow-hidden">
                <div className="absolute right-0 top-0 h-full w-1/3 bg-brand-teal opacity-10 skew-x-12 transform translate-x-10"></div>
                <div className="relative z-10">
                    <h3 className="font-bold text-lg mb-2">💡 Pro Tip for Teachers</h3>
                    <p className="text-gray-300 text-sm max-w-lg mb-4">
                        Students on the <strong>Premium Plan</strong> engage 40% more with video content than PDFs. 
                        Try recording a short explainer video for your next Physics upload!
                    </p>
                    <Button size="sm" className="bg-white text-brand-navy hover:bg-brand-yellow hover:text-brand-navy font-bold border-none">
                        Record Video Now
                    </Button>
                </div>
            </section>
        </div>

        {/* RIGHT COLUMN: LIVE FEED (1/3) */}
        <div className="space-y-6">
            <Card className="h-full">
                <CardHeader>
                    <CardTitle className="text-lg">Live Activity</CardTitle>
                    <CardDescription>Real-time updates from your students</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="relative border-l border-gray-200 ml-3 space-y-8">
                        {RECENT_ACTIVITY.map((item, i) => (
                            <div key={i} className="relative pl-6">
                                {/* Timeline Dot */}
                                <div className="absolute -left-[5px] top-1 h-2.5 w-2.5 rounded-full bg-brand-teal ring-4 ring-white" />
                                
                                <div className="flex flex-col gap-1">
                                    <span className="text-xs font-bold text-gray-400 uppercase tracking-wide">
                                        {item.time}
                                    </span>
                                    <span className="font-semibold text-brand-navy text-sm">
                                        {item.action}
                                    </span>
                                    <p className="text-xs text-muted-foreground">
                                        {item.detail}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                    <Button variant="ghost" className="w-full mt-6 text-xs text-brand-teal">
                        View Full Activity Log
                    </Button>
                </CardContent>
            </Card>
        </div>

      </div>
    </div>
  )
}

// Sub-Component for Clean Stats
function StatCard({ title, value, icon: Icon, trend, color, bg }: any) {
    return (
        <Card className="border-none shadow-sm hover:shadow-md transition-shadow">
            <CardContent className="p-6">
                <div className="flex items-center justify-between">
                    <div className={`h-10 w-10 rounded-full ${bg} flex items-center justify-center`}>
                        <Icon className={`h-5 w-5 ${color}`} />
                    </div>
                    {/* Mock Graph Line */}
                    <div className="flex gap-0.5 items-end h-8">
                        <div className="w-1 bg-gray-100 h-3 rounded-t"></div>
                        <div className="w-1 bg-gray-100 h-5 rounded-t"></div>
                        <div className={`w-1 ${color} h-6 rounded-t opacity-50`}></div>
                        <div className={`w-1 ${color} h-8 rounded-t`}></div>
                    </div>
                </div>
                <div className="mt-4">
                    <h3 className="text-2xl font-bold text-brand-navy">{value}</h3>
                    <p className="text-xs font-medium text-gray-500 mt-1">{title}</p>
                    <p className={`text-[10px] font-bold mt-2 ${color}`}>{trend}</p>
                </div>
            </CardContent>
        </Card>
    )
}