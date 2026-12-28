import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { PopupProvider } from "./components/PopupProvider";
import { OwlBotProvider } from "./components/OwlBotContext";
import QuizRushOwlBot from "./components/QuizRushOwlBot";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "QuizRush — Platform Belajar & Kuis Interaktif",
  description:
    "Platform pembelajaran gamifikasi, ruang kelas digital, dan evaluasi kuis interaktif untuk jenjang SD, SMP, SMA, Perguruan Tinggi, dan Public.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <html
      lang="id"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <PopupProvider>
          <OwlBotProvider>
            {children}
            <Suspense fallback={null}>
              <QuizRushOwlBot />
            </Suspense>
          </OwlBotProvider>
        </PopupProvider>
      </body>
    </html>
  );
}
