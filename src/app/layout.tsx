import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google"; // Close match to Neue Montreal
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { cn } from "@/lib/utils";
import { Toaster } from "@/components/ui/sonner"

// Initialize the font
const fontSans = Plus_Jakarta_Sans({ 
  subsets: ["latin"],
  variable: "--font-sans",
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "MockMe | Master Your Subjects",
  description: "The premier subscription-based learning platform for Math, Physics, Biology, and Chemistry.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={cn(
          "min-h-screen bg-background font-sans antialiased",
          fontSans.variable
        )}
      >
        <div className="relative flex min-h-screen flex-col">
          {/* The Smart Navbar sits at the top */}
          <Navbar />
          
          {/* Main Content Area */}
          <main className="flex-1">
            {children}
          </main>
          
          {/* Simple Footer (Placeholder for now) */}
          <footer className="border-t py-6 md:py-0">
            <div className="container flex flex-col items-center justify-between gap-4 md:h-24 md:flex-row">
              <p className="text-center text-sm leading-loose text-muted-foreground md:text-left">
                © 2026 MockMe Inc. All rights reserved.
              </p>
            </div>
          </footer>
        </div>

        <Toaster position="top-center" richColors />
      </body>
    </html>
  );
}