import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { SupabaseProvider } from "@/components/providers";
import { Toaster } from "sonner";

const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const serif = Instrument_Serif({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://qofound.sandeepkumar-eeri98.workers.dev";

const TITLE = "Qofound — Where great companies find their first believers";
const DESCRIPTION =
  "An open program for pre-funding founders. Build an evidence-backed Company Passport, document your progress in public, and get discovered by the people who believe in you first.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: TITLE,
    template: "%s · Qofound",
  },
  description: DESCRIPTION,
  applicationName: "Qofound",
  keywords: [
    "Qofound",
    "Company Passport",
    "early-stage startups",
    "pre-seed founders",
    "first believers",
    "Belief Capital",
    "open source",
  ],
  openGraph: {
    type: "website",
    siteName: "Qofound",
    title: TITLE,
    description: DESCRIPTION,
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
  },
};

export const viewport: Viewport = {
  themeColor: "#0E3B2C",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${geist.variable} ${geistMono.variable} ${serif.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <SupabaseProvider>
          <Navbar />
          <main className="flex-1 w-full">{children}</main>
          <Footer />
          <Toaster position="bottom-right" richColors />
        </SupabaseProvider>
      </body>
    </html>
  );
}
