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

export const metadata: Metadata = {
  title: "VELMORA. | Everyday Beauty, Beautifully You",
  description:
    "Discover thoughtfully made makeup, skincare, haircare and bodycare at VELMORA. Beauty essentials for every shade, style and day.",
  openGraph: {
    title: "VELMORA. | Everyday Beauty, Beautifully You",
    description: "Beauty essentials made for every shade, every style and every day.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "VELMORA. | Everyday Beauty, Beautifully You",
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
