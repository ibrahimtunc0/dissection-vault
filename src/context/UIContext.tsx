import React, { createContext, useContext, useEffect, useState } from 'react';
import { ThemeMode } from '../types/vault';

interface UIContextValue {
  theme: ThemeMode;
  toggleTheme: () => void;
  setTheme: (mode: ThemeMode) => void;
  isCommandPaletteOpen: boolean;
  setCommandPaletteOpen: (open: boolean) => void;
  isQuickScratchpadOpen: boolean;
  setQuickScratchpadOpen: (open: boolean) => void;
  isNewWorkModalOpen: boolean;
  setNewWorkModalOpen: (open: boolean) => void;
}

const UIContext = createContext<UIContextValue | undefined>(undefined);

const THEME_STORAGE_KEY = 'mercek_theme_mode';

export const UIProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    return saved === 'monograph' ? 'monograph' : 'darkroom';
  });

  const [isCommandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [isQuickScratchpadOpen, setQuickScratchpadOpen] = useState(false);
  const [isNewWorkModalOpen, setNewWorkModalOpen] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  }, [theme]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const setTheme = (mode: ThemeMode) => setThemeState(mode);
  const toggleTheme = () =>
    setThemeState((prev) => (prev === 'darkroom' ? 'monograph' : 'darkroom'));

  return (
    <UIContext.Provider
      value={{
        theme,
        toggleTheme,
        setTheme,
        isCommandPaletteOpen,
        setCommandPaletteOpen,
        isQuickScratchpadOpen,
        setQuickScratchpadOpen,
        isNewWorkModalOpen,
        setNewWorkModalOpen,
      }}
    >
      {children}
    </UIContext.Provider>
  );
};

export function useUI(): UIContextValue {
  const ctx = useContext(UIContext);
  if (!ctx) throw new Error('useUI must be used inside UIProvider');
  return ctx;
}
