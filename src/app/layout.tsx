import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { SupabaseProvider } from "@/components/providers";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Qofound — Open infrastructure for early-stage companies",
  description:
    "Qofound is building open infrastructure for discovering, documenting and understanding companies seeking their first external capital.",
  keywords: [
    "Qofound",
    "Company Passport",
    "early-stage companies",
    "open source",
    "Belief Capital",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <SupabaseProvider>
          <Navbar />
          <main className="flex-1 w-full">{children}</main>
          <Footer />
        </SupabaseProvider>
      </body>
    </html>
  );
}
