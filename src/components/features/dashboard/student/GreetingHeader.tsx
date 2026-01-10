'use client' // Client component for time awareness
import { getSmartGreeting } from "@/lib/logic/greetings"
import { motion } from "framer-motion"

export function GreetingHeader({ name }: { name: string }) {
  const { headline, subline } = getSmartGreeting(name)

  return (
    <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
    >
      <h1 className="text-3xl md:text-4xl font-bold text-brand-navy tracking-tight">
        {headline} <span className="text-brand-yellow">👋</span>
      </h1>
      <p className="text-muted-foreground mt-2 text-lg font-medium">
        {subline}
      </p>
    </motion.div>
  )
}