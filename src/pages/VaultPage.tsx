import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  AlertTriangle,
  Eye,
  LayoutGrid,
  List,
  PenSquare,
  Search,
} from 'lucide-react';
import { METHOD_CARDS } from '../data/methodCards';
import { db, isOrphanCard } from '../db/vaultDb';
import { TrackCode } from '../types/vault';

export const VaultPage: React.FC = () => {
  const cards =
    useLiveQuery(() => db.cards.orderBy('updatedAt').reverse().toArray(), []) ?? [];

  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [query, setQuery] = useState('');
  const [trackFilter, setTrackFilter] = useState<'ALL' | TrackCode>('ALL');
  const [methodFilter, setMethodFilter] = useState<string>('ALL');
  const [onlyOrphans, setOnlyOrphans] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLocaleLowerCase('tr-TR');
    return cards.filter((c) => {
      if (trackFilter !== 'ALL' && c.track !== trackFilter) return false;
      if (onlyOrphans && !isOrphanCard(c)) return false;
      if (methodFilter !== 'ALL') {
        const selectedMethods = c.theoryData?.selectedMethodCardIds ?? [];
        if (!selectedMethods.includes(methodFilter)) return false;
      }
      if (q) {
        const hay = [
          c.code,
          c.title,
          c.creator,
          c.areaTag,
          c.theoryData?.steelmanThesis,
          c.literaryData?.moralDeclarationVsMaterialBase,
          c.literaryData?.technicalApparatus,
          c.cinemaData?.formalSpine,
        ]
          .filter(Boolean)
          .join(' ')
          .toLocaleLowerCase('tr-TR');
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [cards, query, trackFilter, methodFilter, onlyOrphans]);

  return (
    <div className="max-w-6xl w-full mx-auto px-5 lg:px-8 py-8 space-y-6">
      <header className="border-b border-hairline pb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="swiss-label text-vermilion">
            03 // SÖKÜM ARŞİVİ ({filtered.length} KAYIT)
          </span>
          <h1 className="editorial-heading text-4xl mt-1">
            Mühürlenen Kartlar ve Taslak Dosyaları
          </h1>
        </div>

        <div className="flex items-center gap-1 border border-hairline bg-elevated p-1">
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            className={`px-2.5 py-1.5 text-xs flex items-center gap-1.5 ${
              viewMode === 'grid' ? 'bg-subtle text-ink font-medium' : 'text-ash'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>Kart</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('table')}
            className={`px-2.5 py-1.5 text-xs flex items-center gap-1.5 ${
              viewMode === 'table' ? 'bg-subtle text-ink font-medium' : 'text-ash'
            }`}
          >
            <List className="w-3.5 h-3.5" />
            <span>Tablo</span>
          </button>
        </div>
      </header>

      {/* Search & Filters */}
      <section className="border border-hairline bg-elevated p-4 grid grid-cols-1 md:grid-cols-4 gap-3">
        <div className="md:col-span-2 relative">
          <Search className="w-3.5 h-3.5 text-ash absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            id="vault-search-input"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tez, biçimsel omurga, yazar, yönetmen veya kod ara..."
            className="w-full editorial-input pl-8 pr-3 py-2 text-xs"
          />
        </div>

        <select
          value={trackFilter}
          onChange={(e) => setTrackFilter(e.target.value as 'ALL' | TrackCode)}
          className="editorial-input px-2.5 py-2 text-xs"
        >
          <option value="ALL">Tüm Hatlar</option>
          <option value="KUR">KUR — Kuram</option>
          <option value="EDB">EDB — Edebiyat</option>
          <option value="EST">EST — Estetik</option>
          <option value="SİN">SİN — Dünya Sineması</option>
          <option value="SİN-TR">SİN-TR — Türkiye Sineması</option>
        </select>

        <div className="flex gap-2">
          <select
            value={methodFilter}
            onChange={(e) => setMethodFilter(e.target.value)}
            className="flex-1 editorial-input px-2.5 py-2 text-xs"
          >
            <option value="ALL">Yöntem Kartı (Tümü)</option>
            {METHOD_CARDS.map((mc) => (
              <option key={mc.id} value={mc.id}>
                [{mc.id}] {mc.title}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setOnlyOrphans((v) => !v)}
            className={`editorial-btn px-2.5 py-2 font-mono text-[11px] shrink-0 ${
              onlyOrphans
                ? 'border-amber text-amber bg-amber/10'
                : 'bg-canvas text-ash'
            }`}
          >
            YETİM
          </button>
        </div>
      </section>

      {filtered.length === 0 ? (
        <div className="border border-hairline bg-elevated p-12 text-center space-y-3">
          <p className="font-mono text-xs text-ash">
            ARŞİVDE GÖSTERİLECEK SÖKÜM KARTI BULUNAMADI.
          </p>
          <Link
            to="/mufredat"
            className="inline-block editorial-btn bg-vermilion text-white border-vermilion px-4 py-2 text-xs font-medium"
          >
            Müfredattan Söküm Başlat →
          </Link>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((card) => {
            const orphan = isOrphanCard(card);
            const summaryLine =
              card.theoryData?.steelmanThesis ||
              card.literaryData?.moralDeclarationVsMaterialBase ||
              card.cinemaData?.formalSpine ||
              'Henüz özet omurga girilmedi.';

            return (
              <article
                key={card.id}
                className="border border-hairline bg-elevated p-5 flex flex-col justify-between gap-4 hover:border-strong transition-colors"
              >
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-vermilion">
                        [{card.code}]
                      </span>
                      <span
                        className={`font-mono text-[10px] px-1.5 py-0.5 border ${
                          card.cardStatus === 'Mühürlendi'
                            ? 'border-celadon text-celadon'
                            : 'border-amber text-amber'
                        }`}
                      >
                        {card.cardStatus.toLocaleUpperCase('tr-TR')}
                      </span>
                      {card.recallSharpness && (
                        <span className="font-mono text-[10px] px-1.5 py-0.5 border border-hairline text-ash">
                          PROVA: {card.recallSharpness.toLocaleUpperCase('tr-TR')}
                        </span>
                      )}
                    </div>

                    {orphan && (
                      <span className="font-mono text-[10px] text-amber flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" />
                        YETİM KART
                      </span>
                    )}
                  </div>

                  <div>
                    <h2 className="editorial-heading text-2xl text-ink">
                      {card.title}
                    </h2>
                    <p className="text-xs text-ash">
                      {card.creator} ({card.year}) · {card.areaTag}
                    </p>
                  </div>

                  <p className="text-xs text-ink/90 leading-relaxed line-clamp-3 border-l-2 border-hairline pl-3">
                    {summaryLine}
                  </p>
                </div>

                <div className="pt-3 border-t border-hairline flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] text-muted">
                    {new Date(card.updatedAt).toLocaleDateString('tr-TR')}
                  </span>

                  <div className="flex items-center gap-2">
                    <Link
                      to={`/sokum/${card.curriculumId ?? card.id}`}
                      className="editorial-btn bg-canvas hover:bg-subtle px-2.5 py-1.5 font-mono text-xs text-ash hover:text-ink flex items-center gap-1"
                    >
                      <PenSquare className="w-3 h-3" />
                      <span>Düzenle</span>
                    </Link>
                    <Link
                      to={`/arsiv/${card.id}`}
                      className="editorial-btn bg-canvas hover:bg-vermilion hover:text-white hover:border-vermilion px-3 py-1.5 font-mono text-xs text-ink flex items-center gap-1"
                    >
                      <Eye className="w-3 h-3" />
                      <span>Monografi</span>
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="border border-hairline bg-elevated overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-strong bg-canvas font-mono text-[10px] uppercase text-ash">
                <th className="py-2.5 px-3">KOD</th>
                <th className="py-2.5 px-3">BAŞLIK & YARATICI</th>
                <th className="py-2.5 px-3">HAT / FAZ</th>
                <th className="py-2.5 px-3">DURUM</th>
                <th className="py-2.5 px-3">AĞ BAĞI</th>
                <th className="py-2.5 px-3 text-right">İŞLEM</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline">
              {filtered.map((card) => {
                const orphan = isOrphanCard(card);
                return (
                  <tr key={card.id} className="hover:bg-subtle/40">
                    <td className="py-2.5 px-3 font-mono text-vermilion font-semibold whitespace-nowrap">
                      [{card.code}]
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="font-medium text-ink">{card.title}</div>
                      <div className="text-ash">
                        {card.creator} ({card.year})
                      </div>
                    </td>
                    <td className="py-2.5 px-3 font-mono whitespace-nowrap">
                      {card.track} · Faz {card.phase}
                    </td>
                    <td className="py-2.5 px-3 font-mono whitespace-nowrap">
                      {card.cardStatus}
                    </td>
                    <td className="py-2.5 px-3 font-mono whitespace-nowrap">
                      {orphan ? (
                        <span className="text-amber">Yetim Kart</span>
                      ) : (
                        <span className="text-celadon">Çift Bağ</span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-right whitespace-nowrap space-x-2">
                      <Link
                        to={`/sokum/${card.curriculumId ?? card.id}`}
                        className="font-mono text-ash hover:text-ink underline"
                      >
                        Düzenle
                      </Link>
                      <Link
                        to={`/arsiv/${card.id}`}
                        className="font-mono text-vermilion hover:underline"
                      >
                        Oku →
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
