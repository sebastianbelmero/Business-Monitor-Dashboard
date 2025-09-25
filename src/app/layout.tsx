import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { SessionProviderWrapper } from "@/components/session-provider";
import { AppSidebar } from "@/components/app-sidebar";
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { ThemeProvider } from "@/components/theme-provider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Business Monitor - Dashboard",
  description: "Monitor new businesses on Google Maps with real-time analytics and insights",
  keywords: ["business monitoring", "Google Maps", "analytics", "dashboard"],
  authors: [{ name: "Business Monitor Team" }],
  openGraph: {
    title: "Business Monitor",
    description: "Monitor new businesses on Google Maps with real-time analytics",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <SessionProviderWrapper>
            <SidebarProvider>
              <div className="flex h-screen w-full">
                <AppSidebar />
                <SidebarInset className="flex-1">
                  <div className="flex flex-col h-full">
                    <header className="flex h-14 items-center gap-4 border-b bg-background px-4 lg:h-[60px] lg:px-6">
                      <SidebarTrigger />
                      <div className="w-full flex-1">
                        <h1 className="text-lg font-semibold md:text-2xl">
                          Business Monitor
                        </h1>
                      </div>
                    </header>
                    <main className="flex-1 overflow-auto p-4 lg:p-6">
                      {children}
                    </main>
                  </div>
                </SidebarInset>
              </div>
            </SidebarProvider>
            <Toaster />
          </SessionProviderWrapper>
        </ThemeProvider>
      </body>
    </html>
  );
}
