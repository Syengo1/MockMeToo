'use client'

import { useState } from "react"
import { confirmClass } from "@/app/(dashboard)/student/classroom/actions"
import { toast } from "sonner"
import { CheckCircle2, CalendarCheck, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

export function ConfirmClassDialog({ classId }: { classId: string }) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleConfirm = async () => {
    setLoading(true)
    const res = await confirmClass(classId)
    
    if (res.error) {
      toast.error("Error", { description: res.error })
    } else {
      toast.success("Class Confirmed!", { 
        description: "Your spot is locked in. See you there!" 
      })
      setOpen(false)
    }
    setLoading(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" className="bg-brand-teal hover:bg-teal-600 text-white font-bold transition-all shadow-sm hover:shadow-md">
          <CheckCircle2 className="w-4 h-4 mr-2" />
          Confirm
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md text-center">
        <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-2">
            <CalendarCheck className="w-8 h-8 text-green-600" />
        </div>
        <DialogHeader>
          <DialogTitle className="text-xl text-center text-brand-navy">Lock in this Session?</DialogTitle>
          <DialogDescription className="text-center">
            By confirming, you agree to attend this class. This counts towards your plan limit.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="sm:justify-center gap-2 mt-4">
          <Button variant="outline" onClick={() => setOpen(false)} disabled={loading}>
            Cancel
          </Button>
          <Button 
            className="bg-brand-teal hover:bg-teal-600 font-bold min-w-[120px]" 
            onClick={handleConfirm}
            disabled={loading}
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Yes, I'm In"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}