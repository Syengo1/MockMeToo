import { Button } from "@/components/ui/button"
import { Crown, ArrowUpRight } from "lucide-react"

export function PlanStatus({ subscriptions }: { subscriptions: any[] }) {
  // Logic: Are they premium on ALL subjects?
  const isAllPremium = subscriptions.every((s: any) => s.plans.hierarchy_level === 3)
  const isFreeUser = subscriptions.some((s: any) => s.plans.id === 'free')

  if (isAllPremium) return null // Don't annoy top-tier users

  return (
    <div className="bg-gradient-to-r from-brand-navy to-brand-teal rounded-2xl p-6 text-white relative overflow-hidden mb-10 shadow-xl">
      {/* Background Decor */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-10 rounded-full blur-2xl -mr-10 -mt-10"></div>
      
      <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
           <div className="flex items-center gap-2 mb-2">
              <Crown className="w-5 h-5 text-brand-yellow" />
              <span className="font-bold text-brand-yellow uppercase tracking-wider text-xs">Plan Status</span>
           </div>
           <h3 className="text-xl font-bold mb-1">
             {isFreeUser ? "Unlock your full potential." : "You're doing great, but there's more."}
           </h3>
           <p className="text-blue-100 text-sm max-w-md">
             Upgrade to Premium to access exclusive video solutions, teacher direct chats, and mock exams.
           </p>
        </div>
        <Button className="bg-brand-yellow text-brand-navy font-bold hover:bg-white transition-colors shrink-0">
           Upgrade Now <ArrowUpRight className="ml-2 w-4 h-4" />
        </Button>
      </div>
    </div>
  )
}