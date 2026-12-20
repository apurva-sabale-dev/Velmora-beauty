import type { Metadata } from "next";
import { Cormorant_Garamond, Inter, Playfair_Display } from "next/font/google";
import { StoreProvider } from "@/context/store";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://velmora-beauty-two.vercel.app";
const SITE_TITLE = "VELMORA. | Everyday Beauty, Beautifully You";
const SHARE_DESCRIPTION =
  "Luxury makeup, skincare, haircare and bodycare for every shade, plus a Gemini-powered AI Beauty Studio for skin scans, routines and shade matching.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_TITLE,
  description:
    "Discover thoughtfully made makeup, skincare, haircare and bodycare at VELMORA. Beauty essentials for every shade, style and day.",
  applicationName: "VELMORA",
  keywords: ["Velmora", "beauty", "makeup", "skincare", "haircare", "bodycare", "AI beauty studio", "India"],
  openGraph: {
    title: SITE_TITLE,
    description: SHARE_DESCRIPTION,
    url: "/",
    siteName: "VELMORA",
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SHARE_DESCRIPTION,
  },
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${playfair.variable} ${cormorant.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col font-sans" suppressHydrationWarning>
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
