import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { ArrowUpRight, Feather, Search } from 'lucide-react';
import { db } from '../db/vaultDb';

export const SyntaxAnthologyPage: React.FC = () => {
  const passages =
    useLiveQuery(
      () => db.syntaxPassages.orderBy('updatedAt').reverse().toArray(),
      []
    ) ?? [];

  const [query, setQuery] = useState('');
  const [trackFilter, setTrackFilter] = useState<'ALL' | 'EDB' | 'EST'>('ALL');

  const filtered = useMemo(() => {
    const q = query.trim().toLocaleLowerCase('tr-TR');
    return passages.filter((p) => {
      if (trackFilter !== 'ALL' && p.track !== trackFilter) return false;
      if (q) {
        const hay = `${p.cardCode} ${p.workTitle} ${p.creator} ${p.text} ${p.rhythmNote}`.toLocaleLowerCase(
          'tr-TR'
        );
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [passages, query, trackFilter]);

  return (
    <div className="max-w-5xl w-full mx-auto px-5 lg:px-8 py-8 space-y-8">
      <header className="border-b border-hairline pb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="swiss-label text-vermilion">
            05 // SENTAKS ANTOLOJİSİ ({filtered.length} PASAJ)
          </span>
          <h1 className="editorial-heading text-4xl mt-1">
            Klavye Kas Hafızası ve Cümle Ritmi Koleksiyonu
          </h1>
          <p className="text-xs text-ash mt-1 max-w-2xl">
            Edebiyat (EDB) ve Estetik (EST) söküm kartlarında kopyala-yapıştır kilidi altında harf harf yazılan tüm pasajlar burada toplanır.
          </p>
        </div>

        <Link
          to="/mufredat?track=EDB"
          className="editorial-btn bg-elevated hover:bg-subtle px-3.5 py-2 font-mono text-xs text-ink flex items-center gap-1.5"
        >
          <Feather className="w-3.5 h-3.5 text-vermilion" />
          <span>Edebiyat / Estetik Sökümü Aç</span>
        </Link>
      </header>

      <div className="border border-hairline bg-elevated p-4 flex flex-col sm:flex-row gap-3">
        <div className="flex-1 relative">
          <Search className="w-3.5 h-3.5 text-ash absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            id="anthology-search-input"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Pasaj metni, yazar, yapıt veya ritim notu ara..."
            className="w-full editorial-input pl-8 pr-3 py-2 text-xs"
          />
        </div>
        <div className="flex gap-1.5">
          {(['ALL', 'EDB', 'EST'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTrackFilter(t)}
              className={`editorial-btn px-3 py-2 font-mono text-xs ${
                trackFilter === t
                  ? 'bg-vermilion text-white border-vermilion'
                  : 'bg-canvas text-ash hover:text-ink'
              }`}
            >
              {t === 'ALL' ? 'TÜMÜ' : t}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="border border-hairline bg-elevated p-12 text-center space-y-3">
          <p className="font-mono text-xs text-ash">
            HENÜZ ELLE TRANSKRİBE EDİLMİŞ SENTAKS PASAJI BULUNMUYOR.
          </p>
          <p className="text-xs text-muted max-w-md mx-auto">
            Bir Edebiyat (örn. Annie Ernaux — Babamın Yeri) veya Estetik (örn. Tanizaki — Gölgeye Övgü) kartı açıp Sentaks Antolojisi yuvasına pasaj yazdığınızda otomatik olarak bu galeride yer alır.
          </p>
          <Link
            to="/sokum/edb-03"
            className="inline-block editorial-btn bg-vermilion text-white border-vermilion px-4 py-2 text-xs font-medium"
          >
            [EDB-03] Babamın Yeri Kartını Aç →
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="border border-hairline bg-elevated p-6 lg:p-8 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-3">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-vermilion">
                    [{item.cardCode}]
                  </span>
                  <span className="text-sm font-semibold text-ink">
                    {item.workTitle}
                  </span>
                  <span className="text-xs text-ash">
                    — {item.creator} ({item.year})
                  </span>
                </div>
                <span className="font-mono text-xs text-ash">
                  {item.pageOrSection || 'Sayfa belirtilmedi'}
                </span>
              </div>

              <blockquote className="monograph-prose text-xl lg:text-2xl text-ink leading-relaxed border-l-2 border-vermilion pl-5 py-1 whitespace-pre-line">
                “{item.text}”
              </blockquote>

              <div className="pt-2 flex flex-wrap items-center justify-between gap-3 text-xs">
                <p className="text-ash">
                  <strong className="font-mono uppercase text-ink mr-1.5">
                    Sentaks & Ritim Mekaniği:
                  </strong>
                  {item.rhythmNote || '—'}
                </p>

                <Link
                  to={`/arsiv/${item.cardId}`}
                  className="font-mono text-vermilion hover:underline flex items-center gap-1 shrink-0"
                >
                  <span>Karta Git</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
