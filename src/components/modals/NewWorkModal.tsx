import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X } from 'lucide-react';
import { useUI } from '../../context/UIContext';
import { db } from '../../db/vaultDb';
import {
  CurriculumItem,
  CurriculumRole,
  PhaseNumber,
  TrackCode,
} from '../../types/vault';

export const NewWorkModal: React.FC = () => {
  const { isNewWorkModalOpen, setNewWorkModalOpen } = useUI();
  const navigate = useNavigate();

  const [track, setTrack] = useState<TrackCode>('KUR');
  const [phase, setPhase] = useState<PhaseNumber>(1);
  const [role, setRole] = useState<CurriculumRole>('Temel');
  const [title, setTitle] = useState('');
  const [creator, setCreator] = useState('');
  const [year, setYear] = useState('2024');
  const [extent, setExtent] = useState('45 s.');
  const [areaTag, setAreaTag] = useState('');
  const [focusNote, setFocusNote] = useState('');

  if (!isNewWorkModalOpen) return null;

  const resetForm = () => {
    setTitle('');
    setCreator('');
    setYear('2024');
    setExtent('45 s.');
    setAreaTag('');
    setFocusNote('');
  };

  const handleSave = async (launchWizard: boolean) => {
    if (!title.trim() || !creator.trim()) return;

    const sameTrackItems = await db.curriculum.where('track').equals(track).toArray();
    const nextNum = sameTrackItems.length + 1;
    const code = `${track}-${String(nextNum).padStart(2, '0')}`;
    const id = `custom-${track.toLocaleLowerCase('tr-TR')}-${Date.now()}`;

    const newItem: CurriculumItem = {
      id,
      code,
      track,
      phase,
      phaseOrder: sameTrackItems.filter((i) => i.phase === phase).length + 1,
      title: title.trim(),
      creator: creator.trim(),
      year: year.trim() || '—',
      extent: extent.trim() || '—',
      areaTag: areaTag.trim() || 'Özel Seçki',
      role,
      status: 'Bekliyor',
      focusNote: focusNote.trim() || undefined,
      isCustom: true,
      createdAt: new Date().toISOString(),
    };

    await db.curriculum.put(newItem);
    resetForm();
    setNewWorkModalOpen(false);

    if (launchWizard) {
      navigate(`/sokum/${newItem.id}`);
    } else {
      navigate('/mufredat');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
      onClick={() => setNewWorkModalOpen(false)}
    >
      <div
        className="w-full max-w-xl bg-elevated border border-strong p-6 space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between border-b border-hairline pb-3">
          <div>
            <span className="swiss-label text-vermilion">MÜFREDAT GENİŞLETME</span>
            <h2 className="editorial-heading text-2xl mt-0.5">
              Yeni Eser Kaydı & Söküm Başlatıcı
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setNewWorkModalOpen(false)}
            className="text-ash hover:text-ink p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block swiss-label text-ash mb-1">HAT (TRACK)</label>
            <select
              id="new-work-track"
              value={track}
              onChange={(e) => {
                const nextTrack = e.target.value as TrackCode;
                setTrack(nextTrack);
                if (nextTrack === 'SİN' || nextTrack === 'SİN-TR') {
                  setExtent('105 dk.');
                } else {
                  setExtent('45 s.');
                }
              }}
              className="w-full editorial-input px-2.5 py-2 text-xs"
            >
              <option value="KUR">KUR — Kuram & Politik İktisat</option>
              <option value="EDB">EDB — Materyalist Edebiyat</option>
              <option value="EST">EST — Estetik & Üslup</option>
              <option value="SİN">SİN — Dünya Sineması</option>
              <option value="SİN-TR">SİN-TR — Türkiye Sineması</option>
            </select>
          </div>

          <div>
            <label className="block swiss-label text-ash mb-1">FAZ</label>
            <select
              id="new-work-phase"
              value={phase}
              onChange={(e) => setPhase(Number(e.target.value) as PhaseNumber)}
              className="w-full editorial-input px-2.5 py-2 text-xs"
            >
              <option value={1}>Faz 1</option>
              <option value={2}>Faz 2</option>
              <option value={3}>Faz 3</option>
              <option value={4}>Faz 4</option>
            </select>
          </div>

          <div>
            <label className="block swiss-label text-ash mb-1">ROL</label>
            <select
              id="new-work-role"
              value={role}
              onChange={(e) => setRole(e.target.value as CurriculumRole)}
              className="w-full editorial-input px-2.5 py-2 text-xs"
            >
              <option value="Temel">Temel</option>
              <option value="Karşı-Ateş">Karşı-Ateş</option>
              <option value="Çifte Gösterim">Çifte Gösterim</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block swiss-label text-ash mb-1">ESER / FİLM BAŞLIĞI *</label>
            <input
              id="new-work-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Örn: Devlet ve Devrim / Kış Uykusu"
              className="w-full editorial-input px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block swiss-label text-ash mb-1">YAZAR / YÖNETMEN *</label>
            <input
              id="new-work-creator"
              type="text"
              value={creator}
              onChange={(e) => setCreator(e.target.value)}
              placeholder="Örn: V. İ. Lenin / Nuri Bilge Ceylan"
              className="w-full editorial-input px-3 py-2 text-xs"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block swiss-label text-ash mb-1">YIL</label>
            <input
              id="new-work-year"
              type="text"
              value={year}
              onChange={(e) => setYear(e.target.value)}
              className="w-full editorial-input px-3 py-2 text-xs font-mono"
            />
          </div>
          <div>
            <label className="block swiss-label text-ash mb-1">SAYFA / SÜRE</label>
            <input
              id="new-work-extent"
              type="text"
              value={extent}
              onChange={(e) => setExtent(e.target.value)}
              placeholder="120 s. veya 114 dk."
              className="w-full editorial-input px-3 py-2 text-xs font-mono"
            />
          </div>
          <div>
            <label className="block swiss-label text-ash mb-1">ALAN ETİKETİ</label>
            <input
              id="new-work-area"
              type="text"
              value={areaTag}
              onChange={(e) => setAreaTag(e.target.value)}
              placeholder="Örn: Sınıf Rantı & Mizansen"
              className="w-full editorial-input px-3 py-2 text-xs"
            />
          </div>
        </div>

        <div>
          <label className="block swiss-label text-ash mb-1">ODAK / OKUMA NOTU (İSTEĞE BAĞLI)</label>
          <textarea
            id="new-work-focus"
            rows={2}
            value={focusNote}
            onChange={(e) => setFocusNote(e.target.value)}
            placeholder="Bu metin veya filmde özellikle hangi mekanizma sökülecek?"
            className="w-full editorial-input px-3 py-2 text-xs"
          />
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2 pt-3 border-t border-hairline">
          <button
            type="button"
            onClick={() => void handleSave(false)}
            disabled={!title.trim() || !creator.trim()}
            className="editorial-btn px-3.5 py-2 text-xs text-ink bg-canvas hover:bg-subtle disabled:opacity-40"
          >
            Müfredata Ekle
          </button>
          <button
            id="new-work-save-and-start"
            type="button"
            onClick={() => void handleSave(true)}
            disabled={!title.trim() || !creator.trim()}
            className="editorial-btn px-4 py-2 text-xs font-medium bg-vermilion text-white border-vermilion hover:opacity-90 disabled:opacity-40"
          >
            Ekle & Söküme Başla →
          </button>
        </div>
      </div>
    </div>
  );
};
