import type { Metadata, Viewport } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import { AppProvider } from "@/lib/store";
import { MobileShell } from "@/components/Layout";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
});

export const metadata: Metadata = {
  title: "ASANI Intelligence",
  description:
    "Private yacht intelligence system for trip memory, destination ratings, and planning.",
  applicationName: "ASANI Intelligence",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "ASANI",
  },
  formatDetection: {
    telephone: false,
  },
  manifest: "/manifest.json",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
  themeColor: "#0a1929",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`}>
      <body className="font-sans antialiased bg-navy-950 text-white">
        <AppProvider>
          <MobileShell>{children}</MobileShell>
        </AppProvider>
      </body>
    </html>
  );
}
