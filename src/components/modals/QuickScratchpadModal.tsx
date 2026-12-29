import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { ArrowUpRight, Film, Trash2, X } from 'lucide-react';
import { useUI } from '../../context/UIContext';
import {
  createInitialCardFromCurriculum,
  db,
  saveDissectionCard,
} from '../../db/vaultDb';
import { TimecodeChip } from '../../types/vault';
import { parseScratchpadLine } from '../../utils/timecode';

export const QuickScratchpadModal: React.FC = () => {
  const { isQuickScratchpadOpen, setQuickScratchpadOpen } = useUI();
  const navigate = useNavigate();

  const cinemaItems =
    useLiveQuery(
      () =>
        db.curriculum
          .filter((item) => item.track === 'SİN' || item.track === 'SİN-TR')
          .toArray(),
      []
    ) ?? [];

  const [selectedCurriculumId, setSelectedCurriculumId] = useState<string>('');
  const [lineInput, setLineInput] = useState('');
  const [chips, setChips] = useState<TimecodeChip[]>([]);

  useEffect(() => {
    if (!isQuickScratchpadOpen) return;
    if (!selectedCurriculumId && cinemaItems.length > 0) {
      setSelectedCurriculumId(cinemaItems[0].id);
    }
  }, [isQuickScratchpadOpen, cinemaItems, selectedCurriculumId]);

  useEffect(() => {
    if (!isQuickScratchpadOpen || !selectedCurriculumId) return;
    let active = true;
    (async () => {
      const existingCard = await db.cards.get(`card-${selectedCurriculumId}`);
      if (active && existingCard?.cinemaData?.scratchpadChips) {
        setChips(existingCard.cinemaData.scratchpadChips);
      } else {
        const scratch = await db.scratchpads.get(`scratch-${selectedCurriculumId}`);
        if (active) setChips(scratch?.chips ?? []);
      }
    })();
    return () => {
      active = false;
    };
  }, [isQuickScratchpadOpen, selectedCurriculumId]);

  if (!isQuickScratchpadOpen) return null;

  const persistChips = async (nextChips: TimecodeChip[]) => {
    setChips(nextChips);
    if (!selectedCurriculumId) return;
    const film = cinemaItems.find((f) => f.id === selectedCurriculumId);
    await db.scratchpads.put({
      id: `scratch-${selectedCurriculumId}`,
      curriculumId: selectedCurriculumId,
      filmTitle: film?.title ?? 'Film',
      chips: nextChips,
      updatedAt: new Date().toISOString(),
    });

    const existingCard = await db.cards.get(`card-${selectedCurriculumId}`);
    if (existingCard && existingCard.cinemaData) {
      await saveDissectionCard({
        ...existingCard,
        cinemaData: {
          ...existingCard.cinemaData,
          scratchpadChips: nextChips,
        },
      });
    }
  };

  const handleAddLine = async (e: React.FormEvent) => {
    e.preventDefault();
    const chip = parseScratchpadLine(lineInput);
    if (!chip) return;
    setLineInput('');
    await persistChips([...chips, chip]);
  };

  const handleRemoveChip = async (chipId: string) => {
    await persistChips(chips.filter((c) => c.id !== chipId));
  };

  const handleTransferToWizard = async () => {
    if (!selectedCurriculumId) return;
    const film = cinemaItems.find((f) => f.id === selectedCurriculumId);
    if (!film) return;

    const existingCard =
      (await db.cards.get(`card-${film.id}`)) ?? createInitialCardFromCurriculum(film);

    if (existingCard.cinemaData) {
      existingCard.cinemaData.scratchpadChips = chips;
    }
    await saveDissectionCard(existingCard);
    setQuickScratchpadOpen(false);
    navigate(`/sokum/${film.id}`);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
      onClick={() => setQuickScratchpadOpen(false)}
    >
      <div
        className="w-full max-w-xl bg-[#0D0D0C] text-[#E6E2D8] border border-[#3E3C37] p-6 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between border-b border-[#2A2926] pb-3">
          <div>
            <div className="font-mono text-[10px] tracking-widest uppercase text-[#D94E34] flex items-center gap-1.5">
              <Film className="w-3.5 h-3.5" />
              KÖR ZAMAN KODU DEFTERİ // KARANLIK ODA MODÜLÜ
            </div>
            <h2 className="editorial-heading text-2xl mt-1">
              Karanlıkta Hızlı Plan İşaretleme
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setQuickScratchpadOpen(false)}
            className="text-[#8E8B82] hover:text-[#E6E2D8] p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div>
          <label className="block swiss-label text-[#8E8B82] mb-1.5">
            HEDEF FİLM SEÇİMİ (SİN / SİN-TR)
          </label>
          <select
            id="quick-scratchpad-film-select"
            value={selectedCurriculumId}
            onChange={(e) => setSelectedCurriculumId(e.target.value)}
            className="w-full bg-[#161614] border border-[#2A2926] px-3 py-2 text-xs text-[#E6E2D8] focus:outline-none focus:border-[#D94E34]"
          >
            {cinemaItems.map((item) => (
              <option key={item.id} value={item.id}>
                [{item.code}] {item.title} — {item.creator} ({item.year})
              </option>
            ))}
          </select>
        </div>

        <form onSubmit={handleAddLine} className="space-y-2">
          <label className="block swiss-label text-[#8E8B82]">
            DAKİKA + MOTİF GİRİŞİ (ENTER İLE KAYDET)
          </label>
          <div className="flex gap-2">
            <input
              id="quick-scratchpad-input"
              type="text"
              value={lineInput}
              onChange={(e) => setLineInput(e.target.value)}
              placeholder="Örn: 22 kapı eşiği  veya  42:15 ayna yansıması"
              className="flex-1 bg-[#161614] border border-[#2A2926] px-3 py-2.5 font-mono text-xs text-[#E6E2D8] placeholder:text-[#5F5C55] focus:outline-none focus:border-[#D94E34]"
              autoFocus
            />
            <button
              type="submit"
              className="px-4 py-2 bg-[#D94E34] text-white font-mono text-xs uppercase tracking-wider hover:opacity-90"
            >
              EKLE
            </button>
          </div>
          <p className="text-[11px] text-[#8E8B82]">
            İpucu: <code className="font-mono text-[#E6E2D8]">22 kapı eşiği</code> yazıp
            Enter’a bastığınızda otomatik olarak{' '}
            <code className="font-mono text-[#D94E34]">[00:22:00] kapı eşiği</code> üretilir.
          </p>
        </form>

        <div className="min-h-[120px] max-h-[220px] overflow-y-auto border border-[#2A2926] bg-[#161614] p-3 space-y-2">
          {chips.length === 0 ? (
            <div className="text-xs font-mono text-[#5F5C55] py-8 text-center">
              HENÜZ ZAMAN KODU İŞARETLENMEDİ.
            </div>
          ) : (
            chips.map((chip) => (
              <div
                key={chip.id}
                className="flex items-center justify-between gap-2 px-2.5 py-1.5 bg-[#0D0D0C] border border-[#2A2926] text-xs"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="font-mono text-[#D94E34] shrink-0">
                    [{chip.formattedTimecode}]
                  </span>
                  <span className="truncate text-[#E6E2D8]">{chip.note}</span>
                </div>
                <button
                  type="button"
                  onClick={() => void handleRemoveChip(chip.id)}
                  className="text-[#8E8B82] hover:text-[#D94E34] p-1"
                  aria-label="Sil"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))
          )}
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-[#2A2926]">
          <span className="font-mono text-[11px] text-[#8E8B82]">
            {chips.length} İŞARETLİ PLAN
          </span>
          <button
            id="quick-scratchpad-open-lab-btn"
            type="button"
            onClick={() => void handleTransferToWizard()}
            className="px-4 py-2 border border-[#D94E34] text-[#D94E34] hover:bg-[#D94E34] hover:text-white font-mono text-xs uppercase tracking-wider flex items-center gap-1.5 transition-colors"
          >
            <span>20 DK SAHNE LABORATUVARINA AKTAR</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
