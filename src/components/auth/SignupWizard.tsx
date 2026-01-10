'use client'

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { completeSignupSchema, SignupFormData } from "@/lib/validators/signup"
import { createFullStudentAccount } from "@/app/(auth)/actions"
import { useRouter } from "next/navigation"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Checkbox } from "@/components/ui/checkbox"
import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { Loader2, CheckCircle, CreditCard } from "lucide-react"
import { toast } from "sonner" // Better UX
import { Tables } from "@/types/supabase"

// Props interface based on DB Tables
interface SignupWizardProps {
    subjects: Tables<'subjects'>[]
    plans: Tables<'plans'>[]
}

export function SignupWizard({ subjects = [], plans = [] }: SignupWizardProps) {
  const [step, setStep] = useState(1)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const router = useRouter()

  const form = useForm<SignupFormData>({
    resolver: zodResolver(completeSignupSchema),
    defaultValues: {
      subjects: [],
      planId: "basic",
      paymentMethod: "mpesa",
      terms: false,
    },
    mode: "onChange",
  })

  const { register, watch, setValue, formState: { errors }, trigger } = form
  
  const selectedSubjects = watch("subjects")
  const selectedPlanId = watch("planId")
  const selectedPlan = plans.find(p => p.id === selectedPlanId)
  
  const totalPrice = (selectedPlan?.price || 0) * selectedSubjects.length

  const nextStep = async () => {
    let valid = false
    if (step === 1) valid = await trigger(["fullName", "email", "password"])
    if (step === 2) valid = await trigger("subjects")
    if (step === 3) valid = await trigger("planId")
    
    if (valid) setStep(s => s + 1)
  }

  const prevStep = () => setStep(s => s - 1)

  const onSubmit = async (data: SignupFormData) => {
    setIsSubmitting(true)
    const res = await createFullStudentAccount(data)
    
    if (res?.error) {
      toast.error("Registration Failed", {
        description: res.error,
        className: "bg-red-50 text-red-600 border-red-200"
      })
      setIsSubmitting(false)
    } else {
      toast.success("Account Created!", {
        description: "Redirecting to your dashboard..."
      })
      router.push("/student")
    }
  }

  // Safety: If data fails to load from server
  if (subjects.length === 0 || plans.length === 0) {
      return <div className="text-center p-8 text-muted-foreground">Loading enrollment options...</div>
  }

  return (
    <div className="w-full max-w-2xl mx-auto bg-white p-6 rounded-xl shadow-2xl border border-brand-navy/10">
      
      {/* PROGRESS BAR */}
      <div className="flex justify-between mb-8 relative">
        <div className="absolute top-1/2 left-0 w-full h-1 bg-gray-100 -z-10" />
        <div 
            className="absolute top-1/2 left-0 h-1 bg-brand-teal -z-10 transition-all duration-300" 
            style={{ width: `${((step - 1) / 3) * 100}%` }}
        />
        {[1, 2, 3, 4].map((s) => (
          <div 
            key={s} 
            className={cn(
                "w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold border-2 bg-white transition-colors",
                step >= s ? "border-brand-teal text-brand-teal" : "border-gray-200 text-gray-400",
                step === s && "bg-brand-teal text-white border-brand-teal"
            )}
          >
            {s}
          </div>
        ))}
      </div>

      <form onSubmit={form.handleSubmit(onSubmit)}>
        <AnimatePresence mode="wait">
          
          {/* STEP 1: IDENTITY */}
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ x: 10, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -10, opacity: 0 }}
              className="space-y-4"
            >
              <h2 className="text-2xl font-bold text-brand-navy">Let's get started</h2>
              <p className="text-gray-500">Create your student account.</p>
              
              <div className="space-y-2">
                <Label>Full Name</Label>
                <Input {...register("fullName")} placeholder="John Doe" />
                {errors.fullName && <p className="text-red-500 text-sm">{errors.fullName.message}</p>}
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input {...register("email")} type="email" placeholder="student@mockme.com" />
                {errors.email && <p className="text-red-500 text-sm">{errors.email.message}</p>}
              </div>
              <div className="space-y-2">
                <Label>Password</Label>
                <Input {...register("password")} type="password" />
                {errors.password && <p className="text-red-500 text-sm">{errors.password.message}</p>}
              </div>
            </motion.div>
          )}

          {/* STEP 2: SUBJECTS */}
          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ x: 10, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -10, opacity: 0 }}
              className="space-y-4"
            >
              <h2 className="text-2xl font-bold text-brand-navy">What are you studying?</h2>
              <p className="text-gray-500">Select the subjects you want to enroll in.</p>

              <div className="grid grid-cols-2 gap-4">
                {subjects.map((sub) => {
                  const isSelected = selectedSubjects.includes(sub.slug) // Use Slug for ID tracking
                  return (
                    <div 
                        key={sub.id}
                        className={cn(
                            "cursor-pointer p-4 rounded-lg border-2 flex items-center gap-3 transition-all",
                            isSelected ? "border-brand-teal bg-brand-teal/5" : "border-gray-100 hover:border-brand-yellow"
                        )}
                        onClick={() => {
                            const current = form.getValues("subjects")
                            const update = current.includes(sub.slug)
                                ? current.filter(s => s !== sub.slug)
                                : [...current, sub.slug]
                            setValue("subjects", update, { shouldValidate: true })
                        }}
                    >
                        {/* Placeholder Icon if no image in DB */}
                        <span className="text-2xl">{sub.image_url || "📚"}</span>
                        <span className="font-semibold text-brand-navy">{sub.name}</span>
                        {isSelected && <CheckCircle className="ml-auto w-5 h-5 text-brand-teal" />}
                    </div>
                  )
                })}
              </div>
              {errors.subjects && <p className="text-red-500 text-sm">{errors.subjects.message}</p>}
            </motion.div>
          )}

          {/* STEP 3: PLANS */}
          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ x: 10, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -10, opacity: 0 }}
              className="space-y-4"
            >
              <h2 className="text-2xl font-bold text-brand-navy">Choose your plan</h2>
              <p className="text-gray-500">How deep do you want to go?</p>

              <RadioGroup 
                onValueChange={(val) => setValue("planId", val as any, { shouldValidate: true })}
                defaultValue={selectedPlanId}
                className="grid grid-cols-1 gap-4"
              >
                {plans.map((plan) => (
                    <div key={plan.id}>
                        <RadioGroupItem value={plan.id} id={plan.id} className="peer sr-only" />
                        <Label
                            htmlFor={plan.id}
                            className={cn(
                                "flex items-center justify-between p-4 rounded-lg border-2 cursor-pointer hover:bg-gray-50",
                                selectedPlanId === plan.id ? "border-brand-navy bg-brand-navy/5" : "border-gray-200"
                            )}
                        >
                            <div>
                                <div className="font-bold text-lg text-brand-navy">{plan.name}</div>
                                <div className="text-gray-500 text-sm">Level {plan.hierarchy_level} Access</div>
                            </div>
                            <div className="font-bold text-brand-teal">
                                {plan.price === 0 ? "Free" : `KES ${plan.price.toLocaleString()}`}
                                <span className="text-xs text-gray-400 font-normal">/subject</span>
                            </div>
                        </Label>
                    </div>
                ))}
              </RadioGroup>
              {errors.planId && <p className="text-red-500 text-sm">{errors.planId.message}</p>}
            </motion.div>
          )}

          {/* STEP 4: CHECKOUT */}
          {step === 4 && (
            <motion.div
              key="step4"
              initial={{ x: 10, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -10, opacity: 0 }}
              className="space-y-6"
            >
              <h2 className="text-2xl font-bold text-brand-navy">Confirm & Pay</h2>
              
              <Card className="p-4 bg-gray-50 border-none">
                <div className="flex justify-between mb-2">
                    <span className="text-gray-600">Plan:</span>
                    <span className="font-medium">{selectedPlan?.name}</span>
                </div>
                <div className="flex justify-between mb-2">
                    <span className="text-gray-600">Subjects:</span>
                    <span className="font-medium">{selectedSubjects.length} selected</span>
                </div>
                <div className="border-t my-2 pt-2 flex justify-between text-lg font-bold text-brand-navy">
                    <span>Total Monthly:</span>
                    <span>KES {totalPrice.toLocaleString()}</span>
                </div>
              </Card>

              <div className="space-y-3">
                 <Label>Payment Method</Label>
                 <div className="grid grid-cols-2 gap-4">
                    <div 
                        className={cn("border p-4 rounded flex items-center gap-2 cursor-pointer", watch("paymentMethod") === "mpesa" ? "border-green-500 bg-green-50" : "")}
                        onClick={() => setValue("paymentMethod", "mpesa")}
                    >
                        <div className="font-bold text-green-700">M-PESA</div>
                    </div>
                    <div 
                        className={cn("border p-4 rounded flex items-center gap-2 cursor-pointer", watch("paymentMethod") === "card" ? "border-blue-500 bg-blue-50" : "")}
                        onClick={() => setValue("paymentMethod", "card")}
                    >
                        <CreditCard className="w-5 h-5" /> Card
                    </div>
                 </div>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox id="terms" onCheckedChange={(c) => setValue("terms", c === true, { shouldValidate: true })} />
                <label htmlFor="terms" className="text-sm text-gray-600">
                  I agree to the <span className="text-brand-teal underline">Terms and Conditions</span>
                </label>
              </div>
              {errors.terms && <p className="text-red-500 text-sm">{errors.terms.message}</p>}

            </motion.div>
          )}

        </AnimatePresence>

        {/* NAVIGATION BUTTONS */}
        <div className="flex justify-between mt-8 pt-4 border-t">
            {step > 1 ? (
                <Button type="button" variant="outline" onClick={prevStep}>Back</Button>
            ) : (
                <div /> /* Spacer */
            )}

            {step < 4 ? (
                <Button type="button" className="bg-brand-navy" onClick={nextStep}>Next Step</Button>
            ) : (
                <Button type="submit" className="bg-brand-yellow text-brand-navy font-bold hover:bg-yellow-400" disabled={isSubmitting}>
                    {isSubmitting ? <Loader2 className="animate-spin mr-2" /> : null}
                    Confirm & Pay KES {totalPrice.toLocaleString()}
                </Button>
            )}
        </div>
      </form>
    </div>
  )
}