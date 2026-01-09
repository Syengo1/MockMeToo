'use client'

import Link from "next/link"
import { login } from "../actions"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useTransition, useState } from "react"
import { Loader2 } from "lucide-react"

export default function LoginPage() {
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  // Wrapper to handle server action
  async function handleSubmit(formData: FormData) {
    setError(null)
    startTransition(async () => {
      const result = await login(formData)
      if (result?.error) {
        setError(result.error)
      }
    })
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2 text-center">
        <h1 className="text-3xl font-bold tracking-tight text-brand-navy">Welcome back</h1>
        <p className="text-sm text-muted-foreground">
          Enter your credentials to access your dashboard
        </p>
      </div>
      
      <form action={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" placeholder="student@example.com" required type="email" />
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Password</Label>
            <Link href="#" className="text-sm font-medium text-brand-teal hover:underline">
              Forgot password?
            </Link>
          </div>
          <Input id="password" name="password" required type="password" />
        </div>
        
        {error && (
            <div className="p-3 text-sm font-medium text-red-500 bg-red-50 rounded-md">
                {error}
            </div>
        )}

        <Button 
            className="w-full bg-brand-yellow text-brand-navy hover:bg-brand-yellow/90 font-bold" 
            type="submit" 
            disabled={isPending}
        >
          {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Sign In
        </Button>
      </form>
      
      <div className="text-center text-sm text-muted-foreground">
        Don&apos;t have an account?{" "}
        <Link href="/signup" className="font-medium text-brand-teal hover:underline">
          Sign up for free
        </Link>
      </div>
    </div>
  )
}