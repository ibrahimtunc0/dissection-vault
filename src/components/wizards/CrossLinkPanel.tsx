import React, { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { AlertCircle, CheckCircle2, Link2, Flame, X } from 'lucide-react';
import { db } from '../../db/vaultDb';
import { DissectionCard, TypedCrossLink } from '../../types/vault';

interface CrossLinkPanelProps {
  currentCard: DissectionCard;
  onUpdateLinks: (
    somutlamaLink: TypedCrossLink | null,
    karsiAtesLink: TypedCrossLink | null
  ) => void;
}

interface LinkableTarget {
  id: string;
  code: string;
  title: string;
  creator: string;
  track: DissectionCard['track'];
}

const SingleLinkPicker: React.FC<{
  idPrefix: string;
  badgeLabel: string;
  title: string;
  description: string;
  accent: 'celadon' | 'vermilion';
  icon: React.ReactNode;
  value: TypedCrossLink | null | undefined;
  targets: LinkableTarget[];
  onChange: (next: TypedCrossLink | null) => void;
}> = ({
  idPrefix,
  badgeLabel,
  title,
  description,
  accent,
  icon,
  value,
  targets,
  onChange,
}) => {
  const [search, setSearch] = useState('');

  const filteredTargets = useMemo(() => {
    const q = search.trim().toLocaleLowerCase('tr-TR');
    if (!q) return targets.slice(0, 35);
    return targets
      .filter((t) =>
        `${t.code} ${t.title} ${t.creator} ${t.track}`
          .toLocaleLowerCase('tr-TR')
          .includes(q)
      )
      .slice(0, 35);
  }, [targets, search]);

  return (
    <div className="border border-hairline bg-elevated p-4 space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <span
            className={`swiss-label flex items-center gap-1.5 ${
              accent === 'vermilion' ? 'text-vermilion' : 'text-celadon'
            }`}
          >
            {icon}
            {badgeLabel}
          </span>
          <h4 className="text-sm font-semibold text-ink mt-1">{title}</h4>
          <p className="text-xs text-ash mt-0.5">{description}</p>
        </div>
        {value && (
          <button
            type="button"
            onClick={() => onChange(null)}
            className="text-ash hover:text-vermilion p-1"
            title="Bağlantıyı Kaldır"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {value ? (
        <div className="space-y-2.5 pt-1">
          <div className="px-3 py-2 bg-canvas border border-strong flex items-center justify-between gap-2">
            <div className="text-xs truncate">
              <span className="font-mono text-vermilion mr-1.5">[{value.targetCode}]</span>
              <span className="font-medium text-ink">{value.targetTitle}</span>
            </div>
            <span className="font-mono text-[10px] px-1.5 py-0.5 border border-hairline text-ash">
              {value.targetTrack}
            </span>
          </div>

          <div>
            <label
              htmlFor={`${idPrefix}-bridge-note`}
              className="block swiss-label text-ash mb-1"
            >
              BAĞLANTI MEKANİZMASI / ÇARPIŞMA NOTU
            </label>
            <input
              id={`${idPrefix}-bridge-note`}
              type="text"
              value={value.bridgeNote}
              onChange={(e) =>
                onChange({
                  ...value,
                  bridgeNote: e.target.value,
                })
              }
              placeholder="Örn: Kalecki'nin fabrika disiplini tezini Murtaza'nın bekçi vazifesinde somutlar..."
              className="w-full editorial-input px-3 py-2 text-xs"
            />
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          <input
            id={`${idPrefix}-search`}
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Müfredat veya arşivden eser ara ([EDB-09], Murtaza, Streeck...)"
            className="w-full editorial-input px-3 py-2 text-xs"
          />
          <select
            id={`${idPrefix}-select`}
            value=""
            onChange={(e) => {
              const found = targets.find((t) => t.id === e.target.value);
              if (!found) return;
              onChange({
                targetId: found.id,
                targetCode: found.code,
                targetTitle: found.title,
                targetTrack: found.track,
                bridgeNote: '',
              });
            }}
            className="w-full editorial-input px-3 py-2 text-xs"
          >
            <option value="">— Eşleşen hedef eseri seçin ({filteredTargets.length}) —</option>
            {filteredTargets.map((t) => (
              <option key={t.id} value={t.id}>
                [{t.code}] {t.title} — {t.creator}
              </option>
            ))}
          </select>
        </div>
      )}
    </div>
  );
};

export const CrossLinkPanel: React.FC<CrossLinkPanelProps> = ({
  currentCard,
  onUpdateLinks,
}) => {
  const curriculum = useLiveQuery(() => db.curriculum.toArray(), []) ?? [];
  const cards = useLiveQuery(() => db.cards.toArray(), []) ?? [];

  const targets = useMemo<LinkableTarget[]>(() => {
    const map = new Map<string, LinkableTarget>();
    for (const item of curriculum) {
      if (item.id === currentCard.curriculumId) continue;
      map.set(item.id, {
        id: item.id,
        code: item.code,
        title: item.title,
        creator: item.creator,
        track: item.track,
      });
    }
    for (const card of cards) {
      if (card.id === currentCard.id) continue;
      const key = card.curriculumId ?? card.id;
      if (!map.has(key)) {
        map.set(key, {
          id: key,
          code: card.code,
          title: card.title,
          creator: card.creator,
          track: card.track,
        });
      }
    }
    return Array.from(map.values());
  }, [curriculum, cards, currentCard.curriculumId, currentCard.id]);

  const isOrphan = !currentCard.somutlamaLink || !currentCard.karsiAtesLink;

  return (
    <section className="border-t border-hairline pt-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="swiss-label text-ash">ÇİFT BAĞLANTI ZORUNLULUĞU // AĞ TOPOLOJİSİ</span>
          <h3 className="editorial-heading text-2xl mt-0.5">
            Somutlama & Karşı-Ateş Köprüleri
          </h3>
        </div>

        {isOrphan ? (
          <div className="flex items-center gap-1.5 px-2.5 py-1 border border-amber text-amber font-mono text-[11px]">
            <AlertCircle className="w-3.5 h-3.5" />
            <span>YETİM KART (BAĞLANTI EKSİK)</span>
          </div>
        ) : (
          <div className="flex items-center gap-1.5 px-2.5 py-1 border border-celadon text-celadon font-mono text-[11px]">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>ÇİFT BAĞ TAMAMLANDI</span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <SingleLinkPicker
          idPrefix="link-somutlama"
          badgeLabel="BAĞ 01 // DÜZ ÇİZGİ"
          title="Somutlama / Çapraz Bağ"
          description="Kuramı somutlayan bir roman/film sahnesi veya biçimsel mekanizmayı taşıyan kardeş yapıt."
          accent="celadon"
          icon={<Link2 className="w-3.5 h-3.5" />}
          value={currentCard.somutlamaLink}
          targets={targets}
          onChange={(next) => onUpdateLinks(next, currentCard.karsiAtesLink ?? null)}
        />

        <SingleLinkPicker
          idPrefix="link-karsi-ates"
          badgeLabel="BAĞ 02 // KESİKLİ VERMİLYON"
          title="Karşı-Ateş Bağı (Tez ↔ Antitez)"
          description="Bu tezi zorlayan rakip açıklama, karşı-ateş metni veya zıt reji/üslup kutbu."
          accent="vermilion"
          icon={<Flame className="w-3.5 h-3.5" />}
          value={currentCard.karsiAtesLink}
          targets={targets}
          onChange={(next) => onUpdateLinks(currentCard.somutlamaLink ?? null, next)}
        />
      </div>
    </section>
  );
};
