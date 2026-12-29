import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  AlertTriangle,
  ArrowRight,
  Film,
  Plus,
  Timer,
} from 'lucide-react';
import { db, isOrphanCard } from '../db/vaultDb';
import { TRACK_META } from '../data/seedCurriculum';
import { useUI } from '../context/UIContext';
import { TrackCode } from '../types/vault';

const DISPLAY_TRACK_GROUPS: Array<{
  label: string;
  codeBadge: string;
  tracks: TrackCode[];
  accentHex: string;
}> = [
  {
    label: 'Marksist Kuram & Politik İktisat',
    codeBadge: 'KUR',
    tracks: ['KUR'],
    accentHex: '#D94E34',
  },
  {
    label: 'Materyalist Edebiyat',
    codeBadge: 'EDB',
    tracks: ['EDB'],
    accentHex: '#D4943A',
  },
  {
    label: 'Artsy Estetik & Üslup',
    codeBadge: 'EST',
    tracks: ['EST'],
    accentHex: '#7F917C',
  },
  {
    label: 'Sinema (Dünya & Türkiye Kanonu)',
    codeBadge: 'SİN / SİN-TR',
    tracks: ['SİN', 'SİN-TR'],
    accentHex: '#94A3B8',
  },
];

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { setNewWorkModalOpen, setQuickScratchpadOpen } = useUI();

  const curriculum = useLiveQuery(() => db.curriculum.toArray(), []) ?? [];
  const cards = useLiveQuery(() => db.cards.orderBy('updatedAt').reverse().toArray(), []) ?? [];
  const passagesCount = useLiveQuery(() => db.syntaxPassages.count(), []) ?? 0;

  const sealedCards = cards.filter((c) => c.cardStatus === 'Mühürlendi');
  const draftCards = cards.filter((c) => c.cardStatus === 'Taslak');
  const orphanCards = cards.filter(isOrphanCard);

  // Pick next Faz 1 items per track that are still 'Bekliyor'
  const nextExecutionTargets = (['KUR', 'EDB', 'EST', 'SİN-TR'] as TrackCode[])
    .map((track) =>
      curriculum
        .filter((i) => i.track === track && i.status === 'Bekliyor')
        .sort((a, b) => a.phase - b.phase || a.phaseOrder - b.phaseOrder)[0]
    )
    .filter(Boolean);

  return (
    <div className="max-w-6xl w-full mx-auto px-5 lg:px-8 py-8 space-y-10">
      {/* Masthead & Quick-Launch Controls */}
      <header className="border-b border-hairline pb-6 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-2">
          <div className="swiss-label text-vermilion">
            01 // KOMUTA MERKEZİ · AKTİF GERİ ÇAĞIRMA PROTOKOLÜ
          </div>
          <h1 className="editorial-heading text-4xl lg:text-5xl text-ink">
            Söküm ve Biçim Arşivi
          </h1>
          <p className="text-sm text-ash max-w-2xl leading-relaxed">
            Pasif yıldız puanlaması ve boş övgü sıfatları yasaktır. Her yapıt nedensel mekanizma zincirine, maddi konum röntgenine veya 20 dakikalık sahne laboratuvarına indirgenerek mühürlenir.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            id="dashboard-new-dissection-btn"
            type="button"
            onClick={() => setNewWorkModalOpen(true)}
            className="editorial-btn bg-vermilion text-white border-vermilion hover:opacity-90 px-4 py-2.5 text-xs font-medium flex items-center gap-2"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Yeni Söküm</span>
          </button>

          <button
            id="dashboard-blind-timecode-btn"
            type="button"
            onClick={() => setQuickScratchpadOpen(true)}
            className="editorial-btn bg-elevated hover:bg-subtle px-4 py-2.5 text-xs font-medium text-ink flex items-center gap-2"
          >
            <Film className="w-3.5 h-3.5 text-vermilion" />
            <span>Kör Zaman Kodu</span>
          </button>

          <button
            id="dashboard-60s-drill-btn"
            type="button"
            onClick={() => navigate('/prova')}
            className="editorial-btn bg-elevated hover:bg-subtle px-4 py-2.5 text-xs font-medium text-ink flex items-center gap-2"
          >
            <Timer className="w-3.5 h-3.5 text-celadon" />
            <span>60sn Prova</span>
          </button>
        </div>
      </header>

      {/* Top Structural Metrics Bar */}
      <section className="grid grid-cols-2 lg:grid-cols-4 border border-hairline bg-elevated divide-y lg:divide-y-0 lg:divide-x divide-hairline">
        <div className="p-4">
          <span className="swiss-label text-ash">MÜFREDAT ENVANTERİ</span>
          <div className="font-mono text-2xl font-semibold text-ink tabular-nums mt-1">
            {curriculum.length}
          </div>
          <p className="text-xs text-ash mt-0.5">4 Hat · Faz 1–4 Kanon Seçkisi</p>
        </div>

        <div className="p-4">
          <span className="swiss-label text-celadon">MÜHÜRLENEN KARTLAR</span>
          <div className="font-mono text-2xl font-semibold text-ink tabular-nums mt-1">
            {sealedCards.length}
          </div>
          <p className="text-xs text-ash mt-0.5">Tamamlanmış Söküm Kaydı</p>
        </div>

        <div className="p-4">
          <span className="swiss-label text-amber">YETİM KART UYARISI</span>
          <div className="font-mono text-2xl font-semibold text-amber tabular-nums mt-1">
            {orphanCards.length}
          </div>
          <p className="text-xs text-ash mt-0.5">Çapraz / Karşı-Ateş Bağı Eksik</p>
        </div>

        <div className="p-4">
          <span className="swiss-label text-ash">SENTAKS ANTOLOJİSİ</span>
          <div className="font-mono text-2xl font-semibold text-ink tabular-nums mt-1">
            {passagesCount}
          </div>
          <p className="text-xs text-ash mt-0.5">Elle Yazılmış Pasaj Kaydı</p>
        </div>
      </section>

      {/* 4-Track Phase Progress Matrix */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <span className="swiss-label text-ash">HAT VE FAZ MATRİSİ</span>
            <h2 className="editorial-heading text-2xl mt-0.5">
              4 Hatlı Müfredat İlerlemesi
            </h2>
          </div>
          <Link
            to="/mufredat"
            className="font-mono text-xs text-vermilion hover:underline flex items-center gap-1"
          >
            <span>TÜM İNFAZ SIRASI</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {DISPLAY_TRACK_GROUPS.map((group) => {
            const items = curriculum.filter((i) => group.tracks.includes(i.track));
            const doneCount = items.filter((i) => i.status === 'Mühürlendi').length;
            const activeCount = items.filter((i) => i.status === 'İşleniyor').length;
            const pct = items.length > 0 ? Math.round((doneCount / items.length) * 100) : 0;

            // Current active phase = lowest phase that still has non-sealed items
            const currentPhase =
              ([1, 2, 3, 4] as const).find((p) =>
                items.some((i) => i.phase === p && i.status !== 'Mühürlendi')
              ) ?? 4;

            return (
              <div
                key={group.codeBadge}
                className="border border-hairline bg-elevated p-5 space-y-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span
                      className="font-mono text-xs font-semibold"
                      style={{ color: group.accentHex }}
                    >
                      [{group.codeBadge}]
                    </span>
                    <h3 className="text-sm font-semibold text-ink mt-0.5">
                      {group.label}
                    </h3>
                  </div>
                  <span className="font-mono text-xs px-2 py-0.5 border border-hairline text-ash">
                    AKTİF: FAZ {currentPhase}
                  </span>
                </div>

                {/* Progress Bar */}
                <div className="space-y-1.5">
                  <div className="h-1.5 bg-canvas border border-hairline overflow-hidden">
                    <div
                      className="h-full transition-all duration-300"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: group.accentHex,
                      }}
                    />
                  </div>
                  <div className="flex items-center justify-between font-mono text-[11px] text-ash tabular-nums">
                    <span>
                      {doneCount}/{items.length} MÜHÜRLENDİ ({pct}%)
                    </span>
                    <span>{activeCount} TASLAK</span>
                  </div>
                </div>

                {/* Phase breakdown pills */}
                <div className="grid grid-cols-4 gap-2 pt-1">
                  {([1, 2, 3, 4] as const).map((p) => {
                    const pItems = items.filter((i) => i.phase === p);
                    const pDone = pItems.filter((i) => i.status === 'Mühürlendi').length;
                    return (
                      <Link
                        key={p}
                        to={`/mufredat?track=${group.tracks[0]}&phase=${p}`}
                        className="border border-hairline bg-canvas hover:bg-subtle px-2 py-1.5 text-center"
                      >
                        <div className="font-mono text-[10px] text-ash">FAZ {p}</div>
                        <div className="font-mono text-xs text-ink tabular-nums mt-0.5">
                          {pDone}/{pItems.length}
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Active Drafts & Orphan Card Warnings */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Active Drafts */}
        <section className="border border-hairline bg-elevated p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-hairline pb-3">
            <div>
              <span className="swiss-label text-amber">MASADAKİ DOSYALAR</span>
              <h2 className="editorial-heading text-2xl mt-0.5">
                Açık Taslaklar ({draftCards.length})
              </h2>
            </div>
            <Link to="/arsiv" className="font-mono text-xs text-ash hover:text-ink">
              ARŞİV →
            </Link>
          </div>

          {draftCards.length === 0 ? (
            <p className="text-xs text-ash py-4">
              Açık taslak bulunmuyor. Aşağıdaki Faz 1 kuyruğundan veya Müfredat sekmesinden yeni bir söküm başlatın.
            </p>
          ) : (
            <div className="divide-y divide-hairline">
              {draftCards.slice(0, 5).map((draft) => (
                <div
                  key={draft.id}
                  className="py-3 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs text-vermilion">
                        [{draft.code}]
                      </span>
                      <span className="text-sm font-medium text-ink truncate">
                        {draft.title}
                      </span>
                    </div>
                    <p className="text-xs text-ash truncate mt-0.5">
                      {draft.creator} · Son kayıt:{' '}
                      {new Date(draft.updatedAt).toLocaleString('tr-TR')}
                    </p>
                  </div>
                  <Link
                    to={`/sokum/${draft.curriculumId ?? draft.id}`}
                    className="editorial-btn bg-canvas hover:bg-subtle px-3 py-1.5 font-mono text-xs text-ink shrink-0"
                  >
                    DEVAM ET →
                  </Link>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Orphan Card Guardrail Box */}
        <section className="border border-hairline bg-elevated p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-hairline pb-3">
            <div>
              <span className="swiss-label text-vermilion">AĞ BÜTÜNLÜĞÜ DENETİMİ</span>
              <h2 className="editorial-heading text-2xl mt-0.5">
                Yetim Kart Uyarıları ({orphanCards.length})
              </h2>
            </div>
            <Link to="/ag" className="font-mono text-xs text-ash hover:text-ink">
              ÇAPRAZ AĞ →
            </Link>
          </div>

          {orphanCards.length === 0 ? (
            <p className="text-xs text-ash py-4">
              Yetim kart yok. Arşivdeki tüm kartların hem Somutlama hem de Karşı-Ateş bağlantıları tamamlanmış durumda (veya henüz kart açılmadı).
            </p>
          ) : (
            <div className="divide-y divide-hairline">
              {orphanCards.slice(0, 5).map((card) => {
                const missingSomutlama = !card.somutlamaLink;
                const missingKarsi = !card.karsiAtesLink;
                return (
                  <div
                    key={card.id}
                    className="py-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <AlertTriangle className="w-3.5 h-3.5 text-amber shrink-0" />
                        <span className="font-mono text-xs text-vermilion">
                          [{card.code}]
                        </span>
                        <span className="text-sm font-medium text-ink truncate">
                          {card.title}
                        </span>
                      </div>
                      <p className="text-xs text-amber mt-0.5 font-mono">
                        Eksik:{' '}
                        {[
                          missingSomutlama ? 'Somutlama Bağı' : '',
                          missingKarsi ? 'Karşı-Ateş Bağı' : '',
                        ]
                          .filter(Boolean)
                          .join(' + ')}
                      </p>
                    </div>
                    <Link
                      to={`/sokum/${card.curriculumId ?? card.id}`}
                      className="editorial-btn border-amber text-amber hover:bg-amber/10 px-3 py-1.5 font-mono text-xs shrink-0"
                    >
                      BAĞLA →
                    </Link>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Next Execution Queue Across 4 Tracks */}
      <section className="space-y-4">
        <div>
          <span className="swiss-label text-ash">SIRADAKİ İNFAZ HEDEFLERİ</span>
          <h2 className="editorial-heading text-2xl mt-0.5">
            Hemen Söküme Başlanacak Kurucu Eserler
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {nextExecutionTargets.map((item) => {
            if (!item) return null;
            const meta = TRACK_META[item.track];
            return (
              <div
                key={item.id}
                className="border border-hairline bg-elevated p-4 flex flex-col justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="font-mono text-xs font-semibold"
                      style={{ color: meta.colorHex }}
                    >
                      [{item.code}] · FAZ {item.phase}
                    </span>
                    <span className="font-mono text-[10px] px-1.5 py-0.5 border border-hairline text-ash">
                      {item.extent}
                    </span>
                  </div>
                  <h3 className="text-base font-semibold text-ink">{item.title}</h3>
                  <p className="text-xs text-ash">
                    {item.creator} ({item.year}) — <em>{item.areaTag}</em>
                  </p>
                  {item.focusNote && (
                    <p className="text-xs text-ink/80 leading-relaxed pt-1">
                      {item.focusNote}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-hairline">
                  <span className="font-mono text-[10px] text-ash uppercase">
                    ROL: {item.role}
                  </span>
                  <Link
                    id={`quick-start-${item.id}`}
                    to={`/sokum/${item.id}`}
                    className="editorial-btn bg-canvas hover:bg-vermilion hover:text-white hover:border-vermilion px-3.5 py-1.5 font-mono text-xs text-ink flex items-center gap-1.5"
                  >
                    <span>Söküme Başla</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
