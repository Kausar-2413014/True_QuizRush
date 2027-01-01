import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { Inter, JetBrains_Mono, Outfit } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "./components/ThemeProvider";
import { PopupProvider } from "./components/PopupProvider";
import { OwlBotProvider } from "./components/OwlBotContext";
import QuizRushOwlBot from "./components/QuizRushOwlBot";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "QuizRush — Platform Belajar & Kuis Interaktif",
  description:
    "Platform pembelajaran gamifikasi, ruang kelas digital, dan evaluasi kuis interaktif untuk jenjang SD, SMP, SMA, Perguruan Tinggi, dan Public.",
};

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('quizrush_theme');var r=document.documentElement;if(t==='light'){r.classList.remove('dark');r.style.colorScheme='light';}else{r.classList.add('dark');r.style.colorScheme='dark';}}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`dark ${inter.variable} ${outfit.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col bg-canvas text-text-primary font-sans selection:bg-accent/25 selection:text-text-primary transition-colors duration-200">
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
      </body>
    </html>
  );
}
