import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";
import { Toaster } from "@/components/ui/sonner" // Will add sonner next

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "EduFlow CRM",
  description: "Advanced Education Management System",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <Providers>
          {children}
          {/* <Toaster /> We will add this component soon */}
        </Providers>
      </body>
    </html>
  );
}
