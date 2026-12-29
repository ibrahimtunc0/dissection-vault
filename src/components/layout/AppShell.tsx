import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  Archive,
  BookOpenText,
  Compass,
  Feather,
  Menu,
  Moon,
  Network,
  Plus,
  Search,
  Settings,
  Sun,
  Timer,
  X,
} from 'lucide-react';
import { db, isOrphanCard } from '../../db/vaultDb';
import { useUI } from '../../context/UIContext';

interface NavItem {
  index: string;
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string | number;
  alert?: boolean;
}

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const {
    theme,
    toggleTheme,
    setCommandPaletteOpen,
    setNewWorkModalOpen,
  } = useUI();

  const cards = useLiveQuery(() => db.cards.toArray(), []) ?? [];
  const passagesCount = useLiveQuery(() => db.syntaxPassages.count(), []) ?? 0;

  const orphanCount = cards.filter(isOrphanCard).length;

  const navItems: NavItem[] = [
    { index: '01', to: '/', label: 'Komuta Merkezi', icon: Compass },
    { index: '02', to: '/mufredat', label: 'Müfredat & İnfaz Sırası', icon: BookOpenText },
    {
      index: '03',
      to: '/arsiv',
      label: 'Söküm Arşivi',
      icon: Archive,
      badge: cards.length > 0 ? cards.length : undefined,
    },
    {
      index: '04',
      to: '/ag',
      label: 'Çapraz Ağ',
      icon: Network,
      badge: orphanCount > 0 ? `${orphanCount} YETİM` : undefined,
      alert: orphanCount > 0,
    },
    {
      index: '05',
      to: '/antoloji',
      label: 'Sentaks Antolojisi',
      icon: Feather,
      badge: passagesCount > 0 ? passagesCount : undefined,
    },
    { index: '06', to: '/prova', label: '60sn Sprezzatura Provası', icon: Timer },
    { index: '07', to: '/ayarlar', label: 'Senkronizasyon & Ayarlar', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col lg:flex-row">
      <div className="film-grain-overlay" aria-hidden="true" />

      {/* Mobile Top Masthead */}
      <header className="lg:hidden no-print sticky top-0 z-30 bg-elevated border-b border-hairline px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="inline-block w-2.5 h-2.5 bg-vermilion" />
          <span className="editorial-heading text-xl tracking-tight">MERCEK</span>
          <span className="swiss-label text-ash">// ARŞİV</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            id="mobile-cmd-k-btn"
            type="button"
            onClick={() => setCommandPaletteOpen(true)}
            className="editorial-btn p-2 bg-canvas text-ash hover:text-ink"
            aria-label="Komut Paleti"
          >
            <Search className="w-4 h-4" />
          </button>
          <button
            id="mobile-menu-toggle"
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="editorial-btn p-2 bg-canvas text-ink"
            aria-label="Menüyü Aç/Kapat"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Left Swiss Structural Rail */}
      <aside
        className={`no-print fixed inset-y-0 left-0 z-40 w-64 bg-elevated border-r border-hairline flex flex-col justify-between transform transition-transform duration-150 lg:translate-x-0 lg:static lg:w-64 lg:shrink-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          {/* Masthead */}
          <div className="p-5 border-b border-hairline">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="inline-block w-2.5 h-2.5 bg-vermilion shrink-0" />
                <span className="editorial-heading text-2xl tracking-tight text-ink">
                  MERCEK
                </span>
              </div>
              <span className="font-mono text-[10px] tracking-widest text-ash border border-hairline px-1.5 py-0.5">
                v1.0
              </span>
            </div>
            <p className="swiss-label text-ash mt-1.5">
              Söküm ve Biçim Arşivi
            </p>
          </div>

          {/* Quick Search / Command Palette Trigger */}
          <div className="p-3 border-b border-hairline space-y-2">
            <button
              id="rail-command-palette-btn"
              type="button"
              onClick={() => {
                setMobileOpen(false);
                setCommandPaletteOpen(true);
              }}
              className="w-full editorial-btn bg-canvas hover:bg-subtle px-3 py-2 flex items-center justify-between text-xs text-ash hover:text-ink"
            >
              <span className="flex items-center gap-2">
                <Search className="w-3.5 h-3.5" />
                <span>Arşivde Ara...</span>
              </span>
              <kbd className="font-mono text-[10px] border border-hairline px-1.5 py-0.5 text-ash">
                ⌘K
              </kbd>
            </button>

            <button
              id="rail-new-dissection-btn"
              type="button"
              onClick={() => {
                setMobileOpen(false);
                setNewWorkModalOpen(true);
              }}
              className="w-full editorial-btn bg-vermilion text-white border-vermilion hover:opacity-90 px-3 py-2 flex items-center justify-center gap-2 text-xs font-medium tracking-wide"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>YENİ ESER / SÖKÜM</span>
            </button>
          </div>

          {/* Primary Navigation */}
          <nav className="py-2" aria-label="Ana Gezinme">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.to === '/'
                  ? location.pathname === '/'
                  : location.pathname.startsWith(item.to);

              return (
                <NavLink
                  key={item.to}
                  id={`nav-link-${item.index}`}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className={`group flex items-center justify-between px-4 py-2.5 text-xs border-l-2 transition-colors ${
                    isActive
                      ? 'border-l-vermilion bg-subtle text-ink font-medium'
                      : 'border-l-transparent text-ash hover:text-ink hover:bg-subtle/50'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <span className="font-mono text-[10px] text-muted group-hover:text-ash">
                      {item.index}
                    </span>
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </span>

                  {item.badge !== undefined && (
                    <span
                      className={`font-mono text-[10px] px-1.5 py-0.5 border ${
                        item.alert
                          ? 'border-amber text-amber'
                          : 'border-hairline text-ash'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Bottom Theme & Colophon */}
        <div className="p-4 border-t border-hairline space-y-3">
          <button
            id="theme-toggle-btn"
            type="button"
            onClick={toggleTheme}
            className="w-full editorial-btn bg-canvas hover:bg-subtle px-3 py-2 flex items-center justify-between text-xs text-ink"
          >
            <span className="flex items-center gap-2">
              {theme === 'darkroom' ? (
                <Moon className="w-3.5 h-3.5 text-vermilion" />
              ) : (
                <Sun className="w-3.5 h-3.5 text-vermilion" />
              )}
              <span>
                {theme === 'darkroom' ? 'Karanlık Oda' : 'Monografi Kâğıdı'}
              </span>
            </span>
            <span className="font-mono text-[10px] text-ash uppercase">DEĞİŞTİR</span>
          </button>

          <div className="text-[10px] font-mono text-muted leading-relaxed">
            <div>YEREL-ÖNCELİKLİ INDEXEDDB</div>
            <div>SIFIR ARKA UÇ // AKTİF GERİ ÇAĞIRMA</div>
          </div>
        </div>
      </aside>

      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/60 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Main Content Canvas */}
      <main className="flex-1 min-w-0 flex flex-col">
        {children}
      </main>
    </div>
  );
};
