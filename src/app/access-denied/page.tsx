'use client'

import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { ShieldAlert, Frown, Home, ArrowLeft } from "lucide-react"

export default function AccessDenied() {
  const searchParams = useSearchParams()
  const reason = searchParams.get("reason")

  // Intelligent "Sarcasm Engine"
  const getContent = () => {
    switch (reason) {
      case "student_creeping":
        return {
          title: "Nice Try, Genius 🕵️‍♂️",
          message: "Trying to hack into the Faculty Lounge to change your grades? We respect the hustle, but no.",
          buttonText: "Back to Safety",
          buttonLink: "/student",
          icon: <ShieldAlert className="w-20 h-20 text-red-500 mb-4" />
        }
      case "teacher_guest":
        return {
          title: "Whoa there, Stranger 🛑",
          message: "This area is for certified Educators only. Unless you have a PhD in patience, you don't belong here.",
          buttonText: "Go Back Home",
          buttonLink: "/",
          icon: <Frown className="w-20 h-20 text-brand-yellow mb-4" />
        }
      default:
        return {
          title: "403 Forbidden",
          message: "You have wandered into the void.",
          buttonText: "Go Home",
          buttonLink: "/",
          icon: <ShieldAlert className="w-20 h-20 text-gray-400 mb-4" />
        }
    }
  }

  const content = getContent()

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="text-center max-w-md bg-white p-8 rounded-2xl shadow-2xl border-2 border-dashed border-gray-200">
        <div className="flex justify-center animate-bounce">
          {content.icon}
        </div>
        <h1 className="text-3xl font-bold text-brand-navy mb-3">{content.title}</h1>
        <p className="text-gray-500 mb-8 text-lg leading-relaxed">
          {content.message}
        </p>
        <Button asChild className="w-full bg-brand-navy hover:bg-brand-teal h-12 text-lg font-bold">
          <Link href={content.buttonLink}>
            <ArrowLeft className="mr-2 h-5 w-5" />
            {content.buttonText}
          </Link>
        </Button>
      </div>
    </div>
  )
}