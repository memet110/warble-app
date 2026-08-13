import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { ModalProvider } from "@/components/providers/ModalProvider";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Warble",
  description: "Your Community. Your Space.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`dark ${inter.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-background text-foreground font-sans">
        <ModalProvider />
        {children}
      </body>
    </html>
  );
}
