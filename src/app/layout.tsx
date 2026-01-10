import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google"; // Close match to Neue Montreal
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { SiteHeader } from "@/components/layout/SiteHeader"
import { ThemeProvider } from "@/components/providers/theme-provider"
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
      <body className={cn("min-h-screen bg-background font-sans antialiased", fontSans.variable)}>
        {/* Wrap in ThemeProvider if using next-themes */}
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
            
            <div className="relative flex min-h-screen flex-col pb-16 md:pb-0"> 
               {/* ^^^ PADDING BOTTOM ADDED (pb-16) for Mobile so content isn't hidden behind the bottom nav */}
               
               {/* The Smart Header */}
               <SiteHeader />
               
               <main className="flex-1">
                 {children}
               </main>
            </div>
            
            <Toaster position="top-center" richColors />
            
        </ThemeProvider>
      </body>
    </html>
  );
}