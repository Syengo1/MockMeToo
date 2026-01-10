'use client'

import { useState } from "react"
import { motion } from "framer-motion"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useRouter } from "next/navigation"
import { createTeacherAccount } from "@/app/(auth)/teacher-actions"
import { z } from "zod"

// UI Components
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Loader2, CheckCircle, ShieldAlert } from "lucide-react"

// Mock Subjects (In real app, fetch from DB)
const SUBJECTS = [
  { id: "math", name: "Mathematics" },
  { id: "physics", name: "Physics" },
  { id: "biology", name: "Biology" },
  { id: "chemistry", name: "Chemistry" },
]

// Schema (Redefined for client-side form)
const formSchema = z.object({
  fullName: z.string().min(2, "Name required"),
  email: z.string().email("Invalid email"),
  password: z.string().min(8, "Password too short"),
  accessKey: z.string().min(1, "Access key required"),
  subjects: z.array(z.string()).min(1, "Select at least one subject"),
})

export default function TeacherSignup() {
  const [isSuccess, setIsSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  const { register, handleSubmit, setValue, watch, formState: { isSubmitting, errors } } = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { subjects: [] }
  })

  const selectedSubjects = watch("subjects")

  const onSubmit = async (data: any) => {
    setError(null)
    const res = await createTeacherAccount(data)
    
    if (res?.error) {
      setError(res.error)
    } else {
      setIsSuccess(true)
      // "Buying time" simulation + redirection
      setTimeout(() => {
        router.push("/teacher")
      }, 2000)
    }
  }

  // SUCCESS STATE (The Modal you requested)
  if (isSuccess) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <motion.div 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white p-8 rounded-2xl shadow-xl text-center max-w-md"
        >
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="w-10 h-10 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-brand-navy mb-2">Welcome Aboard, Professor!</h2>
            <p className="text-gray-500 mb-6">Your educator account has been created. We are setting up your digital desk...</p>
            <Loader2 className="w-6 h-6 animate-spin text-brand-teal mx-auto" />
        </motion.div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-brand-navy p-4">
      <Card className="w-full max-w-lg border-none shadow-2xl">
        <CardHeader className="text-center pb-2">
            <div className="mx-auto bg-brand-yellow/10 w-12 h-12 rounded-full flex items-center justify-center mb-4">
                <ShieldAlert className="w-6 h-6 text-brand-yellow" />
            </div>
            <CardTitle className="text-2xl font-bold text-brand-navy">Instructor Portal</CardTitle>
            <p className="text-sm text-gray-500">Restricted Access. Invite Only.</p>
        </CardHeader>
        <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                
                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label>Full Name</Label>
                        <Input {...register("fullName")} placeholder="Dr. John Doe" />
                        {errors.fullName && <p className="text-red-500 text-xs">{errors.fullName.message}</p>}
                    </div>
                    <div className="space-y-2">
                        <Label>Access Key</Label>
                        <Input {...register("accessKey")} type="password" placeholder="Admin Code" />
                        {errors.accessKey && <p className="text-red-500 text-xs">{errors.accessKey.message}</p>}
                    </div>
                </div>

                <div className="space-y-2">
                    <Label>Email Address</Label>
                    <Input {...register("email")} type="email" placeholder="teacher@mockme.com" />
                    {errors.email && <p className="text-red-500 text-xs">{errors.email.message}</p>}
                </div>

                <div className="space-y-2">
                    <Label>Password</Label>
                    <Input {...register("password")} type="password" />
                    {errors.password && <p className="text-red-500 text-xs">{errors.password.message}</p>}
                </div>

                <div className="space-y-2 pt-2">
                    <Label className="block mb-2">Teaching Subjects (Select all that apply)</Label>
                    <div className="grid grid-cols-2 gap-2">
                        {SUBJECTS.map((sub) => (
                            <div 
                                key={sub.id}
                                onClick={() => {
                                    const current = selectedSubjects
                                    const update = current.includes(sub.id) 
                                        ? current.filter(id => id !== sub.id) 
                                        : [...current, sub.id]
                                    setValue("subjects", update)
                                }}
                                className={`cursor-pointer border rounded-md p-3 text-sm font-medium transition-colors ${selectedSubjects.includes(sub.id) ? 'bg-brand-navy text-white border-brand-navy' : 'hover:bg-gray-50 text-gray-600'}`}
                            >
                                {sub.name}
                            </div>
                        ))}
                    </div>
                    {errors.subjects && <p className="text-red-500 text-xs">{errors.subjects.message}</p>}
                </div>

                {error && <div className="p-3 bg-red-50 text-red-600 text-sm rounded-md font-medium">{error}</div>}

                <Button type="submit" className="w-full bg-brand-yellow text-brand-navy font-bold hover:bg-yellow-400 mt-4" disabled={isSubmitting}>
                    {isSubmitting ? <Loader2 className="animate-spin w-4 h-4" /> : "Create Instructor Account"}
                </Button>

            </form>
        </CardContent>
      </Card>
    </div>
  )
}