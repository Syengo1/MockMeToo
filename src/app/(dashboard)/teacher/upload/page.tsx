'use client'

import { useState, useEffect, useRef } from "react"
import { createClient } from "@/lib/supabase/client"
import { publishMaterial } from "./actions"
import { SubjectSelector } from "@/components/features/teacher/SubjectSelector"
import { FileDropzone } from "@/components/features/teacher/FileDropzone"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Card } from "@/components/ui/card"
import { Loader2, FileText, Video } from "lucide-react"
import { toast } from "sonner"

export default function UploadPage() {
  const [subjects, setSubjects] = useState<any[]>([])
  const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(null)
  const [fileType, setFileType] = useState<"pdf" | "video">("pdf")
  const [uploadedPath, setUploadedPath] = useState<string | null>(null)
  const [isPublishing, setIsPublishing] = useState(false)
  
  // Ref to reset the form HTML natively
  const formRef = useRef<HTMLFormElement>(null)

  // 1. Fetch Teacher's Assigned Subjects on Load
  useEffect(() => {
    const fetchSubjects = async () => {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { data } = await supabase
        .from('teacher_subjects')
        .select(`
          subject_id,
          subjects ( id, name, slug )
        `)
        .eq('teacher_id', user.id)
      
      const formatted = data?.map((row: any) => row.subjects) || []
      setSubjects(formatted)
    }
    fetchSubjects()
  }, [])

  const handlePublish = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!uploadedPath || !selectedSubjectId) {
        toast.error("Validation Error", {
            description: "Please select a subject and upload a file."
        })
        return
    }
    
    setIsPublishing(true)
    const formData = new FormData(e.currentTarget)
    formData.append('subjectId', selectedSubjectId)
    formData.append('filePath', uploadedPath)
    formData.append('type', fileType)

    const res = await publishMaterial(formData)
    
    if (res.error) {
      toast.error("Upload Failed", {
        description: res.error,
      })
    } else {
      toast.success("Material Published!", {
        description: "Your content is now live for students.",
      })
      
      // UX UPGRADE: Smart Reset
      // We clear the form (title) and the file, but KEEP the subject selected
      // because teachers usually upload multiple files for one class at a time.
      formRef.current?.reset()
      setUploadedPath(null)
    }
    setIsPublishing(false)
  }

  return (
    <div className="max-w-4xl mx-auto p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-brand-navy">Upload Material</h1>
        <p className="text-gray-500">Add new content to your student's library.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* LEFT COLUMN: SELECTOR */}
        <div className="lg:col-span-1 space-y-6">
            <SubjectSelector 
                subjects={subjects} 
                selectedId={selectedSubjectId} 
                onSelect={setSelectedSubjectId} 
            />
            
            {subjects.length === 0 && (
                <div className="p-4 bg-red-50 text-red-600 rounded text-sm border border-red-100">
                    <strong>Account Alert:</strong> You are not assigned to any subjects. Please contact the Administrator.
                </div>
            )}
        </div>

        {/* RIGHT COLUMN: FORM */}
        <Card className="lg:col-span-2 p-6 border-t-4 border-t-brand-navy shadow-sm">
            <form ref={formRef} onSubmit={handlePublish} className="space-y-6">
                
                {/* 1. Type Toggle */}
                <div className="grid grid-cols-2 gap-4">
                    <button
                        type="button" 
                        onClick={() => { setFileType("pdf"); setUploadedPath(null) }}
                        className={`p-4 rounded-lg border text-center transition-all ${fileType === "pdf" ? "ring-2 ring-brand-navy bg-brand-navy/5 border-brand-navy" : "hover:bg-gray-50 border-gray-200"}`}
                    >
                        <FileText className={`w-6 h-6 mx-auto mb-2 ${fileType === "pdf" ? "text-red-600" : "text-gray-400"}`} />
                        <span className={`font-semibold text-sm ${fileType === "pdf" ? "text-brand-navy" : "text-gray-500"}`}>Document (PDF)</span>
                    </button>
                    <button 
                        type="button"
                        onClick={() => { setFileType("video"); setUploadedPath(null) }}
                        className={`p-4 rounded-lg border text-center transition-all ${fileType === "video" ? "ring-2 ring-brand-navy bg-brand-navy/5 border-brand-navy" : "hover:bg-gray-50 border-gray-200"}`}
                    >
                        <Video className={`w-6 h-6 mx-auto mb-2 ${fileType === "video" ? "text-blue-600" : "text-gray-400"}`} />
                        <span className={`font-semibold text-sm ${fileType === "video" ? "text-brand-navy" : "text-gray-500"}`}>Video Lesson</span>
                    </button>
                </div>

                {/* 2. Metadata */}
                <div className="space-y-2">
                    <Label>Content Title</Label>
                    <Input 
                        name="title" 
                        placeholder="e.g., Introduction to Calculus" 
                        required 
                        disabled={!selectedSubjectId}
                        className="bg-gray-50/50" 
                    />
                </div>

                {/* 3. Plan Logic */}
                <div className="space-y-3">
                    <Label>Minimum Plan Access</Label>
                    <RadioGroup name="minPlanLevel" defaultValue="0" className="flex flex-wrap gap-4">
                        {[
                            { val: "0", label: "Free" },
                            { val: "1", label: "Basic" },
                            { val: "2", label: "Standard" },
                            { val: "3", label: "Premium", color: "text-brand-purple font-bold" }
                        ].map((opt) => (
                            <div key={opt.val} className="flex items-center space-x-2 bg-white border p-2 rounded-md hover:border-gray-300 transition-colors">
                                <RadioGroupItem value={opt.val} id={`r-${opt.val}`} />
                                <Label htmlFor={`r-${opt.val}`} className={`cursor-pointer ${opt.color}`}>{opt.label}</Label>
                            </div>
                        ))}
                    </RadioGroup>
                    <p className="text-xs text-gray-500 bg-gray-100 p-3 rounded-lg flex items-start gap-2">
                        <span className="font-bold text-brand-navy">Note:</span> 
                        Students on plans lower than your selection will see this item locked 🔒.
                    </p>
                </div>

                {/* 4. Dropzone */}
                <div className={!selectedSubjectId ? "opacity-50 pointer-events-none grayscale" : "transition-opacity"}>
                    <Label className="mb-2 block">File Upload</Label>
                    <FileDropzone 
                        type={fileType} 
                        onUploadComplete={(path) => setUploadedPath(path)} 
                    />
                </div>

                {/* 5. Submit */}
                <Button 
                    type="submit" 
                    disabled={!uploadedPath || isPublishing}
                    className="w-full bg-brand-navy hover:bg-brand-navy/90 font-bold h-12 text-base shadow-lg shadow-brand-navy/20"
                >
                    {isPublishing ? (
                        <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Publishing...</>
                    ) : (
                        "Publish to Library"
                    )}
                </Button>
            </form>
        </Card>
      </div>
    </div>
  )
}