'use client'

import { useState, useEffect } from "react"
import { getStudentsForSubject, scheduleClass } from "@/app/(dashboard)/teacher/schedule/actions" // We just made this
import { toast } from "sonner"
import { CalendarPlus, Loader2, User, BookOpen, Clock } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

export function ScheduleClassDialog({ subjects }: { subjects: any[] }) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [students, setStudents] = useState<any[]>([])
  const [fetchingStudents, setFetchingStudents] = useState(false)
  
  // Form State
  const [selectedSubject, setSelectedSubject] = useState("")
  const [selectedStudent, setSelectedStudent] = useState("")

  // Fetch students when Subject changes
  useEffect(() => {
    if (!selectedSubject) return
    
    const loadStudents = async () => {
        setFetchingStudents(true)
        const data = await getStudentsForSubject(selectedSubject)
        setStudents(data)
        setFetchingStudents(false)
    }
    loadStudents()
  }, [selectedSubject])

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    
    const formData = new FormData(e.currentTarget)
    // Append the controlled states
    formData.append('subjectId', selectedSubject)
    formData.append('studentId', selectedStudent)
    
    const res = await scheduleClass(null, formData)
    
    if (res?.error) {
      toast.error("Scheduling Failed", { description: res.error })
    } else {
      toast.success("Class Scheduled!", { 
        description: "Invitation sent to student." 
      })
      setOpen(false)
      // Reset form defaults if needed
    }
    setLoading(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-brand-navy hover:bg-brand-teal text-white font-bold shadow-lg shadow-brand-navy/20">
          <CalendarPlus className="w-4 h-4 mr-2" />
          Schedule New Class
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
             <CalendarPlus className="w-5 h-5 text-brand-teal" />
             New Session
          </DialogTitle>
          <DialogDescription>
            Book a 1-on-1 Zoom session. The student must confirm before the link is generated.
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="grid gap-4 py-4">
          
          {/* 1. SUBJECT SELECTOR */}
          <div className="grid gap-2">
            <Label className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-gray-500" /> Subject
            </Label>
            <Select onValueChange={setSelectedSubject} required>
              <SelectTrigger>
                <SelectValue placeholder="Select a subject..." />
              </SelectTrigger>
              <SelectContent>
                {subjects.map((sub) => (
                    <SelectItem key={sub.id} value={sub.id}>{sub.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* 2. STUDENT SELECTOR (Dynamic) */}
          <div className="grid gap-2">
            <Label className="flex items-center gap-2">
                <User className="w-4 h-4 text-gray-500" /> Student
            </Label>
            <Select onValueChange={setSelectedStudent} disabled={!selectedSubject || fetchingStudents} required>
              <SelectTrigger>
                <SelectValue placeholder={fetchingStudents ? "Loading..." : "Select student..."} />
              </SelectTrigger>
              <SelectContent>
                {students.map((student) => (
                    <SelectItem key={student.id} value={student.id}>{student.name}</SelectItem>
                ))}
                {students.length === 0 && !fetchingStudents && selectedSubject && (
                    <SelectItem value="none" disabled>No active students found</SelectItem>
                )}
              </SelectContent>
            </Select>
          </div>

          {/* 3. DATE & TIME */}
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
                <Label>Date</Label>
                <Input type="date" name="date" required min={new Date().toISOString().split('T')[0]} />
            </div>
            <div className="grid gap-2">
                <Label>Start Time</Label>
                <Input type="time" name="time" required />
            </div>
          </div>

          {/* 4. DURATION */}
          <div className="grid gap-2">
             <Label className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-gray-500" /> Duration
             </Label>
             <Select name="duration" defaultValue="60">
               <SelectTrigger>
                 <SelectValue placeholder="Select duration" />
               </SelectTrigger>
               <SelectContent>
                 <SelectItem value="30">30 Minutes</SelectItem>
                 <SelectItem value="45">45 Minutes</SelectItem>
                 <SelectItem value="60">1 Hour</SelectItem>
                 <SelectItem value="90">1.5 Hours</SelectItem>
               </SelectContent>
             </Select>
          </div>

          <DialogFooter className="mt-4">
            <Button type="submit" className="w-full bg-brand-navy hover:bg-brand-teal font-bold" disabled={loading}>
              {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              Send Invitation
            </Button>
          </DialogFooter>

        </form>
      </DialogContent>
    </Dialog>
  )
}