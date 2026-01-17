import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import { Providers } from "@/components/Providers"; // Ensure this file exists

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Lexicognition",
  description: "AI-Powered Technical Audit & Viva Analysis",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased bg-[#F2E3C3]`}>
        <Providers>
          {/* Header/Navbar Layer */}
          <header className="fixed top-0 left-0 w-full z-50 pointer-events-none">
            <div className="max-w-7xl mx-auto px-6 md:px-12 py-8 flex justify-end">
              <div className="pointer-events-auto">
                <Navbar />
              </div>
            </div>
          </header>

          {/* Main Content Layer */}
          <main className="min-h-screen flex flex-col">
            {children}
          </main>
        </Providers>
      </body>
    </html>
  );
}