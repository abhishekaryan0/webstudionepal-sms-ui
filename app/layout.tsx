import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { AppDataProvider } from "@/lib/mock-data/store";
import { AuthProvider } from "@/lib/auth-context";
import { AppShell } from "@/components/layout/app-shell";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

export const metadata: Metadata = {
  title: "Revox Telecom | Wholesale SMS Connectivity & Switching Platform",
  description: "Revox Telecom - Enterprise B2B Wholesale SMS Gateway, Carrier Interconnect & Switching Super Admin Console",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} font-sans antialiased bg-slate-50 text-slate-900`}
      >
        <AuthProvider>
          <AppDataProvider>
            <AppShell>{children}</AppShell>
          </AppDataProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
