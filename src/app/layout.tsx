import type { Metadata, Viewport } from "next";
import ServiceWorker from "@/components/ServiceWorker";
import SyncAgent from "@/components/SyncAgent";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "SWM DSA · SQL 수련장",
  description: "SW마에스트로 1·2차 코딩테스트 대비 Python DSA · SQL 실전 수련장",
  applicationName: "SWM DSA · SQL",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "DSA · SQL", statusBarStyle: "black-translucent" },
  icons: {
    icon: [{ url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#1c1917",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        {children}
        <ServiceWorker />
        <SyncAgent />
      </body>
    </html>
  );
}
