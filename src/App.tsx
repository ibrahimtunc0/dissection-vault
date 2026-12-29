import React, { useEffect, useState } from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { UIProvider } from './context/UIContext';
import { ensureCurriculumSeeded } from './db/vaultDb';
import { AppShell } from './components/layout/AppShell';
import { CommandPalette } from './components/layout/CommandPalette';
import { QuickScratchpadModal } from './components/modals/QuickScratchpadModal';
import { NewWorkModal } from './components/modals/NewWorkModal';
import { DashboardPage } from './pages/DashboardPage';
import { CurriculumPage } from './pages/CurriculumPage';
import { DissectionWizardPage } from './pages/DissectionWizardPage';
import { VaultPage } from './pages/VaultPage';
import { MonographReaderPage } from './pages/MonographReaderPage';
import { ConstellationGraphPage } from './pages/ConstellationGraphPage';
import { SyntaxAnthologyPage } from './pages/SyntaxAnthologyPage';
import { SprezzaturaDrillPage } from './pages/SprezzaturaDrillPage';
import { SyncSettingsPage } from './pages/SyncSettingsPage';

export const App: React.FC = () => {
  const [seeded, setSeeded] = useState(false);

  useEffect(() => {
    let active = true;
    ensureCurriculumSeeded()
      .then(() => {
        if (active) setSeeded(true);
      })
      .catch((err) => {
        console.error('Veritabanı başlatma hatası:', err);
        if (active) setSeeded(true);
      });
    return () => {
      active = false;
    };
  }, []);

  if (!seeded) {
    return (
      <div className="min-h-screen bg-canvas text-ink flex items-center justify-center">
        <div className="font-mono text-xs tracking-widest text-ash">
          MERCEK // ARŞİV VERİTABANI HAZIRLANIYOR...
        </div>
      </div>
    );
  }

  return (
    <UIProvider>
      <HashRouter>
        <AppShell>
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/mufredat" element={<CurriculumPage />} />
            <Route path="/sokum/:targetId" element={<DissectionWizardPage />} />
            <Route path="/arsiv" element={<VaultPage />} />
            <Route path="/arsiv/:cardId" element={<MonographReaderPage />} />
            <Route path="/ag" element={<ConstellationGraphPage />} />
            <Route path="/antoloji" element={<SyntaxAnthologyPage />} />
            <Route path="/prova" element={<SprezzaturaDrillPage />} />
            <Route path="/ayarlar" element={<SyncSettingsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AppShell>
        <CommandPalette />
        <QuickScratchpadModal />
        <NewWorkModal />
      </HashRouter>
    </UIProvider>
  );
};

export default App;
