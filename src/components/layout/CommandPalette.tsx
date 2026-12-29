import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { ArrowRight, CornerDownLeft, Search, X } from 'lucide-react';
import { db } from '../../db/vaultDb';
import { useUI } from '../../context/UIContext';
import { downloadJsonBackup } from '../../services/exporters';

interface PaletteAction {
  id: string;
  category: 'GEZİNME' | 'EYLEM' | 'ARŞİV KARTI' | 'MÜFREDAT ESERİ';
  code?: string;
  title: string;
  subtitle?: string;
  onSelect: () => void;
}

export const CommandPalette: React.FC = () => {
  const {
    isCommandPaletteOpen,
    setCommandPaletteOpen,
    toggleTheme,
    setQuickScratchpadOpen,
    setNewWorkModalOpen,
  } = useUI();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const curriculum = useLiveQuery(() => db.curriculum.toArray(), []) ?? [];
  const cards = useLiveQuery(() => db.cards.toArray(), []) ?? [];

  useEffect(() => {
    if (isCommandPaletteOpen) {
      setQuery('');
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [isCommandPaletteOpen]);

  const allActions = useMemo<PaletteAction[]>(() => {
    const close = () => setCommandPaletteOpen(false);

    const staticActions: PaletteAction[] = [
      {
        id: 'nav-home',
        category: 'GEZİNME',
        code: '01',
        title: 'Komuta Merkezi',
        subtitle: 'Faz ilerlemesi, taslaklar ve yetim kart uyarıları',
        onSelect: () => {
          close();
          navigate('/');
        },
      },
      {
        id: 'nav-curr',
        category: 'GEZİNME',
        code: '02',
        title: 'Müfredat & İnfaz Sırası',
        subtitle: '4 hatlı okuma ve izleme protokolü',
        onSelect: () => {
          close();
          navigate('/mufredat');
        },
      },
      {
        id: 'nav-vault',
        category: 'GEZİNME',
        code: '03',
        title: 'Söküm Arşivi',
        subtitle: 'Mühürlenen kartlar ve monografi okuyucu',
        onSelect: () => {
          close();
          navigate('/arsiv');
        },
      },
      {
        id: 'nav-graph',
        category: 'GEZİNME',
        code: '04',
        title: 'Çapraz Ağ Haritası',
        subtitle: 'Somutlama ve Karşı-Ateş takımyıldız grafiği',
        onSelect: () => {
          close();
          navigate('/ag');
        },
      },
      {
        id: 'nav-anthology',
        category: 'GEZİNME',
        code: '05',
        title: 'Sentaks Antolojisi',
        subtitle: 'Elle yazılmış edebi ve estetik pasajlar',
        onSelect: () => {
          close();
          navigate('/antoloji');
        },
      },
      {
        id: 'nav-drill',
        category: 'GEZİNME',
        code: '06',
        title: '60sn Sprezzatura Provası',
        subtitle: 'Kapalı kitap sözlü sıkıştırma ve ses kaydı',
        onSelect: () => {
          close();
          navigate('/prova');
        },
      },
      {
        id: 'nav-sync',
        category: 'GEZİNME',
        code: '07',
        title: 'Senkronizasyon & Ayarlar',
        subtitle: 'GitHub bulut senkronu, JSON ve Obsidian ZIP çıktısı',
        onSelect: () => {
          close();
          navigate('/ayarlar');
        },
      },
      {
        id: 'act-new',
        category: 'EYLEM',
        code: '+ESER',
        title: 'Yeni Özel Eser Ekle & Söküme Başla',
        subtitle: 'Müfredata kendi kitabını, makaleni veya filmini ekle',
        onSelect: () => {
          close();
          setNewWorkModalOpen(true);
        },
      },
      {
        id: 'act-scratchpad',
        category: 'EYLEM',
        code: 'TC',
        title: 'Kör Zaman Kodu Defterini Aç',
        subtitle: 'Karanlık izleme esnasında hızlı dakika notu al',
        onSelect: () => {
          close();
          setQuickScratchpadOpen(true);
        },
      },
      {
        id: 'act-theme',
        category: 'EYLEM',
        code: 'TEMA',
        title: 'Temayı Değiştir (Karanlık Oda ↔ Monografi Kâğıdı)',
        onSelect: () => {
          toggleTheme();
          close();
        },
      },
      {
        id: 'act-backup',
        category: 'EYLEM',
        code: 'JSON',
        title: 'Tam Arşiv JSON Yedeğini İndir',
        onSelect: () => {
          void downloadJsonBackup();
          close();
        },
      },
    ];

    const cardActions: PaletteAction[] = cards.map((c) => ({
      id: `card-${c.id}`,
      category: 'ARŞİV KARTI',
      code: c.code,
      title: c.title,
      subtitle: `${c.creator} (${c.year}) · ${c.cardStatus}`,
      onSelect: () => {
        close();
        navigate(`/arsiv/${c.id}`);
      },
    }));

    const currActions: PaletteAction[] = curriculum.map((item) => ({
      id: `curr-${item.id}`,
      category: 'MÜFREDAT ESERİ',
      code: item.code,
      title: `Söküme Başla: ${item.title}`,
      subtitle: `${item.creator} (${item.year}) · Faz ${item.phase} · ${item.role}`,
      onSelect: () => {
        close();
        navigate(`/sokum/${item.id}`);
      },
    }));

    return [...staticActions, ...cardActions, ...currActions];
  }, [
    cards,
    curriculum,
    navigate,
    setCommandPaletteOpen,
    setNewWorkModalOpen,
    setQuickScratchpadOpen,
    toggleTheme,
  ]);

  const filtered = useMemo(() => {
    const q = query.trim().toLocaleLowerCase('tr-TR');
    if (!q) return allActions.slice(0, 18);
    return allActions
      .filter((a) => {
        const hay = `${a.code ?? ''} ${a.title} ${a.subtitle ?? ''} ${a.category}`.toLocaleLowerCase(
          'tr-TR'
        );
        return hay.includes(q);
      })
      .slice(0, 24);
  }, [allActions, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  if (!isCommandPaletteOpen) return null;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      setCommandPaletteOpen(false);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (filtered.length ? (prev + 1) % filtered.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) =>
        filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0
      );
    } else if (e.key === 'Enter' && filtered[activeIndex]) {
      e.preventDefault();
      filtered[activeIndex].onSelect();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 flex items-start justify-center pt-16 px-4"
      onClick={() => setCommandPaletteOpen(false)}
    >
      <div
        className="w-full max-w-2xl bg-elevated border border-strong shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        {/* Search Input Bar */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-hairline bg-canvas">
          <Search className="w-4 h-4 text-vermilion shrink-0" />
          <input
            id="command-palette-input"
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Eser, yazar, yönetmen, arşiv kodu ([KUR-01], [SİN-TR-01]) veya komut ara..."
            className="flex-1 bg-transparent text-sm text-ink placeholder:text-muted focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setCommandPaletteOpen(false)}
            className="text-ash hover:text-ink p-1"
            aria-label="Kapat"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results */}
        <div className="max-h-[420px] overflow-y-auto divide-y divide-hairline">
          {filtered.length === 0 ? (
            <div className="px-6 py-10 text-center text-xs font-mono text-ash">
              EŞLEŞEN KAYIT VEYA KOMUT BULUNAMADI.
            </div>
          ) : (
            filtered.map((item, idx) => {
              const selected = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={item.onSelect}
                  className={`w-full text-left px-4 py-2.5 flex items-center justify-between gap-3 transition-colors ${
                    selected ? 'bg-subtle text-ink' : 'text-ink/90 hover:bg-subtle/60'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] px-1.5 py-0.5 border border-hairline text-ash shrink-0">
                        {item.category}
                      </span>
                      {item.code && (
                        <span className="font-mono text-xs text-vermilion shrink-0">
                          [{item.code}]
                        </span>
                      )}
                      <span className="text-sm font-medium truncate">{item.title}</span>
                    </div>
                    {item.subtitle && (
                      <p className="text-xs text-ash truncate mt-0.5">{item.subtitle}</p>
                    )}
                  </div>
                  <ArrowRight
                    className={`w-3.5 h-3.5 shrink-0 ${
                      selected ? 'text-vermilion' : 'text-muted'
                    }`}
                  />
                </button>
              );
            })
          )}
        </div>

        {/* Footer Hints */}
        <div className="px-4 py-2 bg-canvas border-t border-hairline flex items-center justify-between text-[11px] font-mono text-ash">
          <span>↑↓ SEÇİM · ENTER ÇALIŞTIR · ESC KAPAT</span>
          <span className="flex items-center gap-1">
            <CornerDownLeft className="w-3 h-3" /> SÖKÜM PROTOKOLÜ
          </span>
        </div>
      </div>
    </div>
  );
};
