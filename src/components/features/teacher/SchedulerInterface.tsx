'use client'

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { getStudentsWithEligibility, scheduleClass, type StudentEligibility } from "@/app/(dashboard)/teacher/schedule/actions"
import { toast } from "sonner"
import { 
    Check, 
    ChevronRight, 
    ChevronLeft,
    Loader2, 
    ShieldAlert, 
    BookOpen,
    Search,
    Calendar,
    Clock
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { cn } from "@/lib/utils"

interface Subject {
  id: string
  name: string
}

export function SchedulerInterface({ subjects }: { subjects: Subject[] }) {
  // STEPS: 1=Subject, 2=Students, 3=Details
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  
  // DATA STATE
  const [selectedSubject, setSelectedSubject] = useState<string | null>(null)
  const [students, setStudents] = useState<StudentEligibility[]>([])
  const [selectedStudents, setSelectedStudents] = useState<string[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  
  // AUTO-SELECT LOGIC: If only 1 subject, auto-pick it.
  useEffect(() => {
    if (subjects.length === 1 && step === 1) {
        handleSubjectSelect(subjects[0].id)
    }
  }, [subjects, step])

  // HANDLER: Pick Subject & Fetch Students
  const handleSubjectSelect = async (subjectId: string) => {
    // 1. Reset previous selection to avoid "Ghost Bookings"
    setSelectedStudents([])
    setSearchQuery("")
    
    setSelectedSubject(subjectId)
    setLoading(true)
    try {
        const data = await getStudentsWithEligibility(subjectId)
        setStudents(data)
        setStep(2)
    } catch (e) {
        toast.error("Error fetching students")
    }
    setLoading(false)
  }

  // HANDLER: Toggle Student Selection
  const toggleStudent = (id: string, eligible: boolean) => {
    if (!eligible) return // Foolproof UI
    
    setSelectedStudents(prev => 
        prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]
    )
  }

  // HANDLER: Submit
  const handleFinalSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    
    const formData = new FormData(e.currentTarget)
    formData.append('subjectId', selectedSubject!)
    formData.append('studentIds', JSON.stringify(selectedStudents))

    const res = await scheduleClass(null, formData)
    
    if (res?.error) {
        toast.error("Scheduling Failed", { description: res.error })
    } else {
        toast.success("Class Scheduled!", { description: `${selectedStudents.length} students invited.` })
        window.location.href = "/dashboard/teacher"
    }
    setLoading(false)
  }

  // FILTER LOGIC
  const filteredStudents = students.filter(s => 
    s.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    s.email.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="max-w-4xl mx-auto space-y-8">
        
        {/* PROGRESS INDICATOR (Responsive & Themed) */}
        <div className="flex items-center justify-center gap-2 mb-8">
            <StepBadge num={1} active={step >= 1} label="Subject" />
            <div className={cn("h-1 w-8 sm:w-16 rounded-full transition-colors", step >= 2 ? "bg-brand-teal" : "bg-muted")} />
            <StepBadge num={2} active={step >= 2} label="Students" />
            <div className={cn("h-1 w-8 sm:w-16 rounded-full transition-colors", step >= 3 ? "bg-brand-teal" : "bg-muted")} />
            <StepBadge num={3} active={step >= 3} label="Time" />
        </div>

        <AnimatePresence mode="wait">
            
            {/* STEP 1: SUBJECT SELECTION */}
            {step === 1 && (
                <motion.div 
                    key="step1"
                    initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -20 }}
                    className="space-y-6"
                >
                    <div className="text-center space-y-2">
                        <h2 className="text-2xl font-bold text-foreground">Select a Subject Context</h2>
                        <p className="text-muted-foreground">Which class are you scheduling for?</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {subjects.map(sub => (
                            <button 
                                key={sub.id}
                                onClick={() => handleSubjectSelect(sub.id)}
                                disabled={loading}
                                className="group flex flex-col items-center p-6 bg-card border-2 border-border hover:border-brand-teal dark:hover:border-brand-teal rounded-xl shadow-sm hover:shadow-md transition-all relative overflow-hidden"
                            >
                                <div className="absolute inset-0 bg-brand-teal/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                                <div className="h-12 w-12 bg-brand-teal/10 text-brand-teal rounded-full flex items-center justify-center mb-3 group-hover:scale-110 transition-transform relative z-10">
                                    <BookOpen className="w-6 h-6" />
                                </div>
                                <span className="font-bold text-foreground relative z-10">{sub.name}</span>
                                <span className="text-xs text-muted-foreground mt-1 relative z-10">Tap to select</span>
                            </button>
                        ))}
                    </div>
                    {loading && <div className="flex justify-center"><Loader2 className="animate-spin text-brand-teal" /></div>}
                </motion.div>
            )}

            {/* STEP 2: STUDENT SELECTION */}
            {step === 2 && (
                <motion.div 
                    key="step2"
                    initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                    className="space-y-6"
                >
                    <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                        <div className="w-full md:w-auto">
                            <h2 className="text-2xl font-bold text-foreground">Who is attending?</h2>
                            <p className="text-muted-foreground">Select eligible students for this session.</p>
                        </div>
                        
                        <div className="flex items-center gap-3 w-full md:w-auto">
                             {/* NAVIGATION: Back to Subject */}
                             <Button variant="outline" size="icon" onClick={() => setStep(1)} title="Change Subject">
                                <ChevronLeft className="w-4 h-4" />
                             </Button>

                             {/* INTELLIGENCE: Search Bar */}
                             <div className="relative flex-1 md:w-64">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                <Input 
                                    placeholder="Search students..." 
                                    className="pl-9 bg-card" 
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                             </div>

                             <Button onClick={() => setStep(3)} disabled={selectedStudents.length === 0} className="bg-brand-navy hover:bg-brand-teal text-white">
                                Next <ChevronRight className="w-4 h-4 ml-1" />
                             </Button>
                        </div>
                    </div>

                    <div className="flex items-center justify-between px-1">
                        <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                            {selectedStudents.length} Selected
                        </span>
                        {/* Select All Feature (Optional Power User feature) */}
                        {filteredStudents.length > 0 && filteredStudents.every(s => s.eligible) && (
                            <button 
                                onClick={() => {
                                    if (selectedStudents.length === filteredStudents.length) setSelectedStudents([])
                                    else setSelectedStudents(filteredStudents.map(s => s.id))
                                }}
                                className="text-xs text-brand-teal hover:underline font-medium"
                            >
                                {selectedStudents.length === filteredStudents.length ? "Deselect All" : "Select All Visible"}
                            </button>
                        )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[500px] overflow-y-auto pr-2 pb-2">
                        {filteredStudents.length === 0 && (
                            <div className="text-center col-span-2 py-10 border-2 border-dashed border-border rounded-xl bg-muted/20">
                                <Search className="w-10 h-10 text-muted-foreground mx-auto mb-2 opacity-50" />
                                <p className="text-muted-foreground">No students found.</p>
                            </div>
                        )}
                        
                        {filteredStudents.map(student => (
                            <div 
                                key={student.id}
                                onClick={() => toggleStudent(student.id, student.eligible)}
                                className={cn(
                                    "relative p-4 rounded-xl border-2 transition-all flex items-center gap-4 cursor-pointer group",
                                    !student.eligible 
                                        ? "bg-muted/50 border-border opacity-60 cursor-not-allowed grayscale" 
                                        : selectedStudents.includes(student.id)
                                            ? "bg-brand-teal/10 border-brand-teal shadow-sm dark:bg-brand-teal/20"
                                            : "bg-card border-border hover:border-brand-navy/30 dark:hover:border-brand-teal/50"
                                )}
                            >
                                <Avatar className="h-10 w-10 border border-border">
                                    <AvatarFallback className={cn("font-bold text-xs", student.eligible ? "bg-brand-navy text-white" : "bg-muted text-muted-foreground")}>
                                        {student.name.substring(0,2).toUpperCase()}
                                    </AvatarFallback>
                                </Avatar>
                                
                                <div className="flex-1 min-w-0">
                                    <h4 className="font-bold text-sm text-foreground truncate">{student.name}</h4>
                                    <div className="flex items-center gap-2 mt-1">
                                        <Badge variant="secondary" className="text-[10px] h-5 px-1.5">{student.planName}</Badge>
                                        {!student.eligible && (
                                            <span className="text-[10px] text-destructive font-bold flex items-center gap-1 truncate">
                                                <ShieldAlert className="w-3 h-3 flex-shrink-0" /> {student.reason}
                                            </span>
                                        )}
                                    </div>
                                </div>

                                {selectedStudents.includes(student.id) && (
                                    <div className="h-6 w-6 bg-brand-teal rounded-full flex items-center justify-center text-white shadow-sm animate-in zoom-in duration-200">
                                        <Check className="w-4 h-4" />
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </motion.div>
            )}

            {/* STEP 3: TIME & CONFIRM */}
            {step === 3 && (
                <motion.div 
                    key="step3"
                    initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
                    className="max-w-xl mx-auto"
                >
                    <form onSubmit={handleFinalSubmit} className="space-y-6">
                        <div className="text-center space-y-2 mb-8">
                            <h2 className="text-2xl font-bold text-foreground">Finalize Schedule</h2>
                            <p className="text-muted-foreground">Set the time for {selectedStudents.length} students.</p>
                        </div>

                        <Card className="p-6 space-y-6 bg-card border-border shadow-sm">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label className="flex items-center gap-2 text-foreground">
                                        <Calendar className="w-4 h-4 text-brand-teal" /> Date
                                    </Label>
                                    <Input 
                                        type="date" 
                                        name="date" 
                                        required 
                                        min={new Date().toISOString().split('T')[0]} 
                                        className="bg-background"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label className="flex items-center gap-2 text-foreground">
                                        <Clock className="w-4 h-4 text-brand-teal" /> Start Time
                                    </Label>
                                    <Input 
                                        type="time" 
                                        name="time" 
                                        required 
                                        className="bg-background"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label className="text-foreground">Duration</Label>
                                <Select name="duration" defaultValue="60">
                                    <SelectTrigger className="bg-background">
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
                        </Card>

                        <div className="flex gap-3">
                            <Button type="button" variant="outline" className="flex-1" onClick={() => setStep(2)}>
                                <ChevronLeft className="w-4 h-4 mr-2" /> Back
                            </Button>
                            <Button type="submit" className="flex-1 bg-brand-navy hover:bg-brand-teal text-white font-bold shadow-lg shadow-brand-navy/20" disabled={loading}>
                                {loading ? <Loader2 className="animate-spin mr-2 h-4 w-4" /> : "Schedule Class"}
                            </Button>
                        </div>
                    </form>
                </motion.div>
            )}

        </AnimatePresence>
    </div>
  )
}

function StepBadge({ num, active, label }: { num: number, active: boolean, label: string }) {
    return (
        <div className={cn("flex flex-col items-center gap-1 transition-colors", active ? "text-brand-teal" : "text-muted-foreground")}>
            <div className={cn(
                "w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm transition-all",
                active 
                    ? "bg-brand-teal text-white shadow-md shadow-brand-teal/20" 
                    : "bg-muted border-2 border-border text-muted-foreground"
            )}>
                {num}
            </div>
            <span className="hidden sm:inline text-[10px] font-bold uppercase tracking-wider">{label}</span>
        </div>
    )
}