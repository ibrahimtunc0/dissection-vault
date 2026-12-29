import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { ArrowRight, Plus, RotateCcw, Search } from 'lucide-react';
import { db } from '../db/vaultDb';
import { TRACK_META } from '../data/seedCurriculum';
import { useUI } from '../context/UIContext';
import {
  CurriculumRole,
  CurriculumStatus,
  PhaseNumber,
  TrackCode,
} from '../types/vault';

const TRACK_FILTERS: Array<{ value: 'ALL' | TrackCode; label: string }> = [
  { value: 'ALL', label: 'Tüm Hatlar' },
  { value: 'KUR', label: 'KUR · Kuram & İktisat' },
  { value: 'EDB', label: 'EDB · Materyalist Edebiyat' },
  { value: 'EST', label: 'EST · Estetik & Üslup' },
  { value: 'SİN', label: 'SİN · Dünya Sineması' },
  { value: 'SİN-TR', label: 'SİN-TR · Türkiye Sineması' },
];

export const CurriculumPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { setNewWorkModalOpen } = useUI();

  const initialTrack = (searchParams.get('track') as TrackCode | null) ?? 'ALL';
  const initialPhase = searchParams.get('phase')
    ? (Number(searchParams.get('phase')) as PhaseNumber)
    : 'ALL';

  const [trackFilter, setTrackFilter] = useState<'ALL' | TrackCode>(initialTrack);
  const [phaseFilter, setPhaseFilter] = useState<'ALL' | PhaseNumber>(initialPhase);
  const [statusFilter, setStatusFilter] = useState<'ALL' | CurriculumStatus>('ALL');
  const [roleFilter, setRoleFilter] = useState<'ALL' | CurriculumRole>('ALL');
  const [query, setQuery] = useState('');

  const curriculum = useLiveQuery(() => db.curriculum.toArray(), []) ?? [];

  const filtered = useMemo(() => {
    const q = query.trim().toLocaleLowerCase('tr-TR');
    return curriculum
      .filter((item) => {
        if (trackFilter !== 'ALL' && item.track !== trackFilter) return false;
        if (phaseFilter !== 'ALL' && item.phase !== phaseFilter) return false;
        if (statusFilter !== 'ALL' && item.status !== statusFilter) return false;
        if (roleFilter !== 'ALL' && item.role !== roleFilter) return false;
        if (q) {
          const hay = `${item.code} ${item.title} ${item.creator} ${item.year} ${
            item.areaTag
          } ${item.focusNote ?? ''}`.toLocaleLowerCase('tr-TR');
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        const trackOrder: TrackCode[] = ['KUR', 'EDB', 'EST', 'SİN', 'SİN-TR'];
        const tDiff = trackOrder.indexOf(a.track) - trackOrder.indexOf(b.track);
        if (tDiff !== 0) return tDiff;
        if (a.phase !== b.phase) return a.phase - b.phase;
        return a.phaseOrder - b.phaseOrder;
      });
  }, [curriculum, trackFilter, phaseFilter, statusFilter, roleFilter, query]);

  // Group filtered items by Track -> Phase
  const grouped = useMemo(() => {
    const groups: Array<{
      key: string;
      track: TrackCode;
      phase: PhaseNumber;
      items: typeof filtered;
    }> = [];
    const map = new Map<string, (typeof groups)[number]>();

    for (const item of filtered) {
      const key = `${item.track}-P${item.phase}`;
      let g = map.get(key);
      if (!g) {
        g = { key, track: item.track, phase: item.phase, items: [] };
        map.set(key, g);
        groups.push(g);
      }
      g.items.push(item);
    }
    return groups;
  }, [filtered]);

  const resetFilters = () => {
    setTrackFilter('ALL');
    setPhaseFilter('ALL');
    setStatusFilter('ALL');
    setRoleFilter('ALL');
    setQuery('');
    setSearchParams({});
  };

  return (
    <div className="max-w-6xl w-full mx-auto px-5 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <header className="border-b border-hairline pb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="swiss-label text-vermilion">
            02 // MÜFREDAT VE İNFAZ SIRASI ({filtered.length} / {curriculum.length} ESER)
          </span>
          <h1 className="editorial-heading text-4xl mt-1">
            4 Hatlı Okuma ve Biçimsel İzleme Protokolü
          </h1>
        </div>

        <button
          id="curriculum-add-custom-btn"
          type="button"
          onClick={() => setNewWorkModalOpen(true)}
          className="editorial-btn bg-vermilion text-white border-vermilion hover:opacity-90 px-4 py-2 text-xs font-medium flex items-center gap-2"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Özel Eser Ekle</span>
        </button>
      </header>

      {/* Filter Control Bar */}
      <section className="border border-hairline bg-elevated p-4 space-y-3">
        {/* Track Tabs */}
        <div className="flex flex-wrap gap-1.5">
          {TRACK_FILTERS.map((tf) => (
            <button
              key={tf.value}
              id={`filter-track-${tf.value}`}
              type="button"
              onClick={() => setTrackFilter(tf.value)}
              className={`editorial-btn px-3 py-1.5 font-mono text-xs ${
                trackFilter === tf.value
                  ? 'bg-vermilion text-white border-vermilion'
                  : 'bg-canvas text-ash hover:text-ink'
              }`}
            >
              {tf.label}
            </button>
          ))}
        </div>

        {/* Secondary Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 pt-1">
          <div className="lg:col-span-2 relative">
            <Search className="w-3.5 h-3.5 text-ash absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              id="curriculum-search-input"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Başlık, yazar/yönetmen, alan etiketi veya kod ara..."
              className="w-full editorial-input pl-8 pr-3 py-2 text-xs"
            />
          </div>

          <select
            id="curriculum-phase-select"
            value={phaseFilter}
            onChange={(e) =>
              setPhaseFilter(
                e.target.value === 'ALL'
                  ? 'ALL'
                  : (Number(e.target.value) as PhaseNumber)
              )
            }
            className="editorial-input px-2.5 py-2 text-xs"
          >
            <option value="ALL">Tüm Fazlar (Faz 1–4)</option>
            <option value={1}>Faz 1</option>
            <option value={2}>Faz 2</option>
            <option value={3}>Faz 3</option>
            <option value={4}>Faz 4</option>
          </select>

          <select
            id="curriculum-status-select"
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as 'ALL' | CurriculumStatus)
            }
            className="editorial-input px-2.5 py-2 text-xs"
          >
            <option value="ALL">Tüm Durumlar</option>
            <option value="Bekliyor">Bekliyor</option>
            <option value="İşleniyor">İşleniyor (Taslak)</option>
            <option value="Mühürlendi">Mühürlendi</option>
          </select>

          <div className="flex gap-2">
            <select
              id="curriculum-role-select"
              value={roleFilter}
              onChange={(e) =>
                setRoleFilter(e.target.value as 'ALL' | CurriculumRole)
              }
              className="flex-1 editorial-input px-2.5 py-2 text-xs"
            >
              <option value="ALL">Tüm Roller</option>
              <option value="Temel">Temel</option>
              <option value="Karşı-Ateş">Karşı-Ateş</option>
              <option value="Çifte Gösterim">Çifte Gösterim</option>
            </select>

            <button
              type="button"
              onClick={resetFilters}
              className="editorial-btn px-2.5 py-2 bg-canvas text-ash hover:text-ink"
              title="Filtreleri Sıfırla"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* Curriculum Groups */}
      {grouped.length === 0 ? (
        <div className="border border-hairline bg-elevated p-10 text-center font-mono text-xs text-ash">
          SEÇİLEN FİLTRELERE UYGUN ESER BULUNAMADI.
        </div>
      ) : (
        <div className="space-y-8">
          {grouped.map((group) => {
            const meta = TRACK_META[group.track];
            return (
              <section key={group.key} className="space-y-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-strong pb-2">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="inline-block w-2 h-2"
                      style={{ backgroundColor: meta.colorHex }}
                    />
                    <h2 className="editorial-heading text-2xl text-ink">
                      {meta.fullTitle}
                    </h2>
                  </div>
                  <span className="font-mono text-xs text-vermilion">
                    {meta.phaseSubtitles[group.phase]}
                  </span>
                </div>

                <div className="border border-hairline bg-elevated divide-y divide-hairline">
                  {group.items.map((item) => {
                    const roleBadgeStyle =
                      item.role === 'Karşı-Ateş'
                        ? 'border-vermilion text-vermilion'
                        : item.role === 'Çifte Gösterim'
                        ? 'border-amber text-amber'
                        : 'border-hairline text-ash';

                    const statusBadgeStyle =
                      item.status === 'Mühürlendi'
                        ? 'border-celadon text-celadon bg-celadon/10'
                        : item.status === 'İşleniyor'
                        ? 'border-amber text-amber bg-amber/10'
                        : 'border-hairline text-muted';

                    return (
                      <div
                        key={item.id}
                        className="p-4 hover:bg-subtle/40 transition-colors flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                      >
                        <div className="space-y-1 min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs font-semibold text-vermilion">
                              [{item.code}]
                            </span>
                            <span
                              className={`font-mono text-[10px] px-1.5 py-0.5 border ${roleBadgeStyle}`}
                            >
                              {item.role.toLocaleUpperCase('tr-TR')}
                            </span>
                            <span
                              className={`font-mono text-[10px] px-1.5 py-0.5 border ${statusBadgeStyle}`}
                            >
                              {item.status.toLocaleUpperCase('tr-TR')}
                            </span>
                            <span className="font-mono text-[11px] text-ash">
                              {item.extent}
                            </span>
                            <span className="text-[11px] text-ash">
                              · {item.areaTag}
                            </span>
                          </div>

                          <h3 className="text-base font-semibold text-ink">
                            {item.title}{' '}
                            <span className="font-normal text-ash text-sm">
                              — {item.creator} ({item.year})
                            </span>
                          </h3>

                          {item.focusNote && (
                            <p className="text-xs text-ash leading-relaxed max-w-3xl">
                              {item.focusNote}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          {item.status === 'Mühürlendi' && (
                            <Link
                              to={`/arsiv/card-${item.id}`}
                              className="editorial-btn bg-canvas hover:bg-subtle px-3 py-2 font-mono text-xs text-ink"
                            >
                              Monografi
                            </Link>
                          )}
                          <Link
                            id={`start-dissection-${item.id}`}
                            to={`/sokum/${item.id}`}
                            className={`editorial-btn px-3.5 py-2 font-mono text-xs flex items-center gap-1.5 ${
                              item.status === 'Bekliyor'
                                ? 'bg-canvas hover:bg-vermilion hover:text-white hover:border-vermilion text-ink'
                                : 'bg-vermilion text-white border-vermilion hover:opacity-90'
                            }`}
                          >
                            <span>
                              {item.status === 'Bekliyor'
                                ? 'Söküme Başla'
                                : item.status === 'İşleniyor'
                                ? 'Söküme Devam Et'
                                : 'Kartı Düzenle'}
                            </span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
};
