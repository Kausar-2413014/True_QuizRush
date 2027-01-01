'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

export type QuizRushTheme = 'dark' | 'light';

const THEME_STORAGE_KEY = 'quizrush_theme';

interface ThemeContextValue {
  theme: QuizRushTheme;
  isLight: boolean;
  setTheme: (next: QuizRushTheme) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: 'dark',
  isLight: false,
  setTheme: () => {},
  toggleTheme: () => {},
});

function readStoredTheme(): QuizRushTheme {
  if (typeof window === 'undefined') return 'dark';
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    return saved === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<QuizRushTheme>('dark');

  useEffect(() => {
    const initial = readStoredTheme();
    document.documentElement.setAttribute('data-theme', initial);
    const timer = setTimeout(() => {
      setThemeState(initial);
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const setTheme = useCallback((next: QuizRushTheme) => {
    setThemeState(next);
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-theme', next);
    }
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch {
        // Abaikan jika storage tidak tersedia
      }
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => {
      const next: QuizRushTheme = prev === 'dark' ? 'light' : 'dark';
      if (typeof document !== 'undefined') {
        document.documentElement.setAttribute('data-theme', next);
      }
      if (typeof window !== 'undefined') {
        try {
          window.localStorage.setItem(THEME_STORAGE_KEY, next);
        } catch {
          // Abaikan jika storage tidak tersedia
        }
      }
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({
      theme,
      isLight: theme === 'light',
      setTheme,
      toggleTheme,
    }),
    [theme, setTheme, toggleTheme],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
