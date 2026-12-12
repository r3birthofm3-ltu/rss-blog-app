'use client';

import { createContext, useContext, useEffect, useState } from 'react';

type Theme = 'light' | 'dark' | 'system';

const ThemeContext = createContext<{
  theme: Theme;
  resolvedTheme: 'light' | 'dark';
  setTheme: (t: Theme) => void;
}>({ theme: 'system', resolvedTheme: 'light', setTheme: () => {} });

export default function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>('system');
  const [resolvedTheme, setResolvedTheme] = useState<'light' | 'dark'>('light');

  // Restore saved preference on mount via cookies/localStorage
  useEffect(() => {
    const cookieTheme = document.cookie.split('; ').find(row => row.startsWith('theme='))
    ?.split('=')[1] as Theme | undefined;

    const stored = (localStorage.getItem('theme') as Theme | null) || cookieTheme;

     if (stored) { setThemeState(stored); }}, []);

  // Apply resolved theme to <html>
  useEffect(() => {
    const actual = theme === 'system'
    ? window.matchMedia('(prefers-color-scheme: dark)').matches
          ? 'dark' : 'light' : theme;

    setResolvedTheme(actual);
    document.documentElement.setAttribute('data-bs-theme', actual);

    localStorage.setItem('theme', theme);
    document.cookie = `theme=${theme}; path=/; max-age=2592000`; // 1 month
  }, [theme]);

  // Sync theme across tabs
  useEffect(() => {
    const handler = () => {
      const newTheme = localStorage.getItem('theme') as Theme | null;
      if (newTheme) setThemeState(newTheme);
    };
    window.addEventListener('storage', handler);
    return () => window.removeEventListener('storage', handler);
  }, []);

  const setTheme = (t: Theme) => {
    setThemeState(t);
    window.localStorage.setItem('theme', t);
  };

  return (
    <ThemeContext.Provider value={{ theme, resolvedTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);