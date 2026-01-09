import { SignupWizard } from "@/components/auth/SignupWizard"

export default function SignupPage() {
  return (
    <div className="py-8">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-brand-navy">Join MockMe</h1>
        <p className="text-muted-foreground">Master your subjects with the best.</p>
      </div>
      
      <SignupWizard />
    </div>
  )
}