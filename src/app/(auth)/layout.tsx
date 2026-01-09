export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-screen w-full">
      {/* LEFT: Form Area */}
      <div className="flex w-full flex-col justify-center px-8 lg:w-1/2 lg:px-12">
        <div className="mx-auto w-full max-w-sm">
            {children}
        </div>
      </div>

      {/* RIGHT: Branding Area (Hidden on mobile) */}
      <div className="hidden w-1/2 bg-brand-navy lg:flex flex-col items-center justify-center p-12 text-white relative overflow-hidden">
        {/* Decorative Circle */}
        <div className="absolute top-10 right-10 h-32 w-32 rounded-full bg-brand-yellow opacity-20 blur-2xl"></div>
        <div className="absolute bottom-10 left-10 h-40 w-40 rounded-full bg-brand-teal opacity-20 blur-2xl"></div>

        <div className="z-10 max-w-lg text-center">
            <h2 className="text-3xl font-bold mb-4 font-sans">
                "Learning is the only thing the mind never exhausts."
            </h2>
            <p className="text-brand-yellow font-medium">— Start your streak today.</p>
        </div>
      </div>
    </div>
  )
}