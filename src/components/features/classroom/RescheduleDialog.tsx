'use client'

import { useState } from "react"
import { rescheduleClass } from "@/app/(dashboard)/student/classroom/actions"
import { toast } from "sonner"
import { Clock, Loader2, History } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

export function RescheduleDialog({ classId }: { classId: string }) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [reason, setReason] = useState("")

  const handleSubmit = async () => {
    if (!reason.trim()) {
        toast.error("Details Required", { description: "Please let your teacher know when you are available." })
        return
    }

    setLoading(true)
    const res = await rescheduleClass(classId, reason)
    
    if (res.error) {
      toast.error("Error", { description: res.error })
    } else {
      toast.info("Request Sent", { 
        description: "Your teacher has been notified and will update the time." 
      })
      setOpen(false)
    }
    setLoading(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="text-gray-600 hover:text-brand-navy border-gray-300">
          <History className="w-4 h-4 mr-2" />
          Reschedule
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <div className="flex items-center gap-2 text-brand-navy mb-2">
             <Clock className="w-5 h-5 text-brand-yellow" />
             <DialogTitle className="text-xl">Request a New Time</DialogTitle>
          </div>
          <DialogDescription>
            Life happens! Let your teacher know why you can't make it and suggest <strong>2-3 alternative times</strong> that work for you.
          </DialogDescription>
        </DialogHeader>
        
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="reason" className="text-brand-navy font-semibold">
                Reason & Availability
            </Label>
            <Textarea
              id="reason"
              placeholder="e.g., I have a doctor's appointment. I am free on Tuesday after 4 PM or Wednesday morning."
              className="min-h-[100px] bg-gray-50 focus:bg-white transition-colors"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="ghost" onClick={() => setOpen(false)} disabled={loading}>
            Nevermind
          </Button>
          <Button 
            className="bg-brand-navy hover:bg-brand-navy/90 font-bold" 
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
            Send Request
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}