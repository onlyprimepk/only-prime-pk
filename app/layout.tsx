import type { Metadata, Viewport } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import { MotionConfig } from "framer-motion";
import { ToastProvider } from "@/components/ui/Toast";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  weight: ["500", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "ONLY PRIME PK — Your Private Digital Vault",
    template: "%s | ONLY PRIME PK",
  },
  description:
    "Store, manage, and protect your photos, videos, documents, and archives with private Supabase Storage, Row Level Security, and expiring signed URLs.",
  applicationName: "ONLY PRIME PK",
};

export const viewport: Viewport = {
  themeColor: "#030616",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${jakarta.variable}`} data-theme="dark">
      <body className="font-sans antialiased bg-void text-ink">
        <MotionConfig reducedMotion="user">
          <ToastProvider>{children}</ToastProvider>
        </MotionConfig>
      </body>
    </html>
  );
}
