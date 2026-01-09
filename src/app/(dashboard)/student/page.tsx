import { getStudentProfile, getStudentSubscriptions, getRecentMaterials } from "@/lib/api/student"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { ArrowRight, Star, Clock, FileText, Video } from "lucide-react"
import { Database } from "@/types/supabase"

// Type Definitions for better safety
type SubscriptionWithRelations = Database['public']['Tables']['subscriptions']['Row'] & {
    subjects: Database['public']['Tables']['subjects']['Row'] | null,
    plans: Database['public']['Tables']['plans']['Row'] | null
}

export default async function StudentDashboard() {
  // PERFORMANCE FIX: Parallelize independent fetches
  const [profile, subscriptions] = await Promise.all([
    getStudentProfile(),
    getStudentSubscriptions()
  ])

  // Fetches dependent on subscriptions
  const materials = await getRecentMaterials(subscriptions)

  // Helper to color-code plans
  const getPlanColor = (level: number) => {
    switch(level) {
        case 0: return "bg-gray-500"; // Free
        case 1: return "bg-blue-500"; // Basic
        case 2: return "bg-brand-teal"; // Standard
        case 3: return "bg-brand-purple"; // Premium
        default: return "bg-gray-500";
    }
  }

  return (
    <div className="space-y-8">
      
      {/* 1. WELCOME HEADER */}
      <div className="flex items-center justify-between">
        <div>
            <h1 className="text-3xl font-bold text-brand-navy">
                Welcome back, {profile?.full_name?.split(' ')[0] || 'Student'}!
            </h1>
            <p className="text-muted-foreground mt-1">
                You are currently enrolled in <span className="font-bold text-brand-navy">{subscriptions.length} subjects</span>.
            </p>
        </div>
        <Button className="bg-brand-yellow text-brand-navy font-bold hover:bg-yellow-400">
            View Schedule
        </Button>
      </div>

      {/* 2. SUBSCRIPTION CARDS (Grid) */}
      <section>
        <h2 className="text-xl font-semibold text-brand-navy mb-4">Your Active Plans</h2>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {/* Cast to typed array to avoid 'any' errors */}
            {(subscriptions as unknown as SubscriptionWithRelations[]).map((sub) => {
                // Safety check for relations
                if (!sub.plans || !sub.subjects) return null;

                return (
                    <Card key={sub.id} className="border-t-4 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
                        {/* Color bar based on plan level */}
                        <div className={`absolute top-0 left-0 w-full h-1 ${getPlanColor(sub.plans.hierarchy_level)}`} />
                        
                        <CardHeader className="pb-2">
                            <div className="flex justify-between items-start">
                                <Badge variant="outline" className="mb-2 uppercase text-[10px] tracking-wider">
                                    {sub.subjects.name}
                                </Badge>
                                {sub.plans.hierarchy_level === 3 && (
                                    <Star className="h-4 w-4 text-brand-yellow fill-brand-yellow" />
                                )}
                            </div>
                            <CardTitle className="text-2xl font-bold text-brand-navy">
                                {sub.plans.name}
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-xs text-muted-foreground mb-4">
                                {sub.plans.id === 'free' 
                                    ? "Limited access active." 
                                    : "Full access enabled."}
                            </p>
                            <Button asChild size="sm" className="w-full bg-brand-navy/5 text-brand-navy hover:bg-brand-navy hover:text-white">
                                <Link href={`/dashboard/student/subject/${sub.subjects.slug}`}>
                                    Go to Class <ArrowRight className="ml-2 h-4 w-4" />
                                </Link>
                            </Button>
                        </CardContent>
                    </Card>
                )
            })}
            
            {/* "Add Subject" Card */}
            <Card className="border-dashed border-2 flex flex-col items-center justify-center p-6 text-center hover:border-brand-teal transition-colors cursor-pointer bg-gray-50/50">
                <div className="h-10 w-10 rounded-full bg-gray-100 flex items-center justify-center mb-3">
                    <ArrowRight className="h-5 w-5 text-gray-400" />
                </div>
                <h3 className="font-semibold text-brand-navy">Add Subject</h3>
                <p className="text-xs text-gray-500 mt-1 mb-3">Unlock more content</p>
                <Link href="/pricing" className="text-sm font-bold text-brand-teal hover:underline">
                    Browse Plans
                </Link>
            </Card>
        </div>
      </section>

      {/* 3. RECENT MATERIALS (Context Aware) */}
      <section>
        <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-brand-navy">Recent Materials</h2>
            <Link href="#" className="text-sm text-brand-teal hover:underline">View all history</Link>
        </div>
        
        <div className="bg-white rounded-xl border shadow-sm divide-y">
            {materials.length > 0 ? (
                materials.map((item: any) => (
                    <div key={item.id} className="p-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                        <div className="flex items-center gap-4">
                            <div className={`h-10 w-10 rounded flex items-center justify-center ${item.type === 'pdf' ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600'}`}>
                                {item.type === 'pdf' ? <FileText className="h-5 w-5" /> : <Video className="h-5 w-5" />}
                            </div>
                            <div>
                                <h4 className="font-medium text-brand-navy">{item.title}</h4>
                                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                    <span className="font-bold text-brand-teal">{item.subjects.name}</span>
                                    <span>•</span>
                                    <span>Added today</span>
                                </div>
                            </div>
                        </div>
                        <Button variant="ghost" size="sm">Download</Button>
                    </div>
                ))
            ) : (
                <div className="p-8 text-center text-gray-500">
                    <Clock className="h-8 w-8 mx-auto mb-2 opacity-20" />
                    <p>No new materials posted for your plans yet.</p>
                </div>
            )}
        </div>
      </section>
    </div>
  )
}