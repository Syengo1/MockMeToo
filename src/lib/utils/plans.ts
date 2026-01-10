import { Database } from "@/types/supabase"

// Define the hierarchy explicitly for type safety
export const PLAN_LEVELS = {
  FREE: 0,
  BASIC: 1,
  STANDARD: 2,
  PREMIUM: 3,
} as const

// The Theme Configuration
// We use a const assertion 'as const' to make TS understand these are specific strings, not just any string.
export const PLAN_THEME = {
  [PLAN_LEVELS.FREE]: {
    color: "bg-gray-500",
    label: "Free Tier",
    description: "Limited access active.",
    icon: "gray" // logic marker
  },
  [PLAN_LEVELS.BASIC]: {
    color: "bg-blue-500",
    label: "Basic",
    description: "Core access enabled.",
    icon: "blue"
  },
  [PLAN_LEVELS.STANDARD]: {
    color: "bg-brand-teal",
    label: "Standard",
    description: "Standard access enabled.",
    icon: "teal"
  },
  [PLAN_LEVELS.PREMIUM]: {
    color: "bg-brand-purple",
    label: "Premium",
    description: "Full VIP access enabled.",
    icon: "purple"
  },
} as const

// Helper to get theme safely (falls back to Free if level is unknown)
export function getPlanTheme(level: number | null | undefined) {
  const safeLevel = level ?? 0
  // @ts-ignore - we know the keys match the numbers
  return PLAN_THEME[safeLevel] || PLAN_THEME[0]
}