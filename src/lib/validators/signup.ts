import { z } from "zod"

// 1. Account Details
export const accountSchema = z.object({
  fullName: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
})

// 2. Subjects (Must pick at least 1)
export const subjectSchema = z.object({
  subjects: z.array(z.string()).min(1, "Please select at least one subject"),
})

// 3. Plan & Payment
export const planSchema = z.object({
  planId: z.enum(["free", "basic", "standard", "premium"]),
  paymentMethod: z.enum(["mpesa", "card"]),
  
  // FIXED: Used .refine() instead of .literal() with errorMap
  terms: z.boolean().refine((val) => val === true, {
    message: "You must accept the terms and conditions",
  }),
})

// Combined Schema for the final submit
export const completeSignupSchema = accountSchema
  .merge(subjectSchema)
  .merge(planSchema)
  .refine((data) => {
    // LOGIC: Free plan limited to 1 subject
    if (data.planId === "free" && data.subjects.length > 1) {
      return false
    }
    return true
  }, {
    message: "The Free plan is limited to 1 subject. Please upgrade or deselect subjects.",
    path: ["planId"],
  })

export type SignupFormData = z.infer<typeof completeSignupSchema>