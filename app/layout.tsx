import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
<<<<<<< HEAD
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { PopupProvider } from "./components/PopupProvider";
import { OwlBotProvider } from "./components/OwlBotContext";
=======
import { Plus_Jakarta_Sans, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { PopupProvider } from "./components/PopupProvider";
import { OwlBotProvider } from "./components/OwlBotContext";
import { ThemeProvider } from "./components/ThemeContext";
>>>>>>> b21b9b5 (KACAU)
import QuizRushOwlBot from "./components/QuizRushOwlBot";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-heading",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
});

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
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
      className={`${plusJakarta.variable} ${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
<<<<<<< HEAD
      <body className="min-h-full flex flex-col">
        <PopupProvider>
          <OwlBotProvider>
            {children}
            <Suspense fallback={null}>
              <QuizRushOwlBot />
            </Suspense>
          </OwlBotProvider>
        </PopupProvider>
=======
      <body className="min-h-full flex flex-col bg-[#112A46] text-[#F2F6FB]">
        <ThemeProvider>
          <PopupProvider>
            <OwlBotProvider>
              {children}
              <Suspense fallback={null}>
                <QuizRushOwlBot />
              </Suspense>
            </OwlBotProvider>
          </PopupProvider>
        </ThemeProvider>
>>>>>>> b21b9b5 (KACAU)
      </body>
    </html>
  );
}
