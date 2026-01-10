'use client'

import { cn } from "@/lib/utils"
import { Check } from "lucide-react"

// In production, pass these as props from the database
interface Subject {
  id: string
  name: string
  slug: string
}

export function SubjectSelector({ 
  subjects, 
  selectedId, 
  onSelect 
}: { 
  subjects: Subject[], 
  selectedId: string | null, 
  onSelect: (id: string) => void 
}) {
  return (
    <div className="space-y-4">
        <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
            1. Select Subject Context
        </label>
        <div className="grid gap-3">
            {subjects.map((sub) => {
                const isSelected = selectedId === sub.id
                return (
                    <div 
                        key={sub.id}
                        onClick={() => onSelect(sub.id)}
                        className={cn(
                            "p-4 rounded-lg border-2 cursor-pointer transition-all flex items-center justify-between hover:bg-gray-50",
                            isSelected 
                                ? "border-brand-navy bg-brand-navy/5" 
                                : "border-gray-200"
                        )}
                    >
                        <span className={cn("font-bold capitalize", isSelected ? "text-brand-navy" : "text-gray-600")}>
                            {sub.name}
                        </span>
                        {isSelected && <Check className="w-5 h-5 text-brand-teal" />}
                    </div>
                )
            })}
        </div>
    </div>
  )
}