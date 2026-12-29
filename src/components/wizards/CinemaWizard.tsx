import React, { useState } from 'react';
import { EarOff, EyeOff, Film, Trash2 } from 'lucide-react';
import { CinemaModePayload, TimecodeChip } from '../../types/vault';
import {
  calculateSceneMetrics,
  formatSecondsToTimecode,
  parseScratchpadLine,
} from '../../utils/timecode';
import { GuardedField } from './GuardedField';

interface CinemaWizardProps {
  data: CinemaModePayload;
  onChange: (next: CinemaModePayload) => void;
}

export const CinemaWizard: React.FC<CinemaWizardProps> = ({ data, onChange }) => {
  const [scratchInput, setScratchInput] = useState('');

  const update = <K extends keyof CinemaModePayload>(
    key: K,
    value: CinemaModePayload[K]
  ) => {
    onChange({ ...data, [key]: value });
  };

  const handleScratchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const chip = parseScratchpadLine(scratchInput);
    if (!chip) return;
    setScratchInput('');
    update('scratchpadChips', [...data.scratchpadChips, chip]);
  };

  const applyChipToSceneLab = (chip: TimecodeChip) => {
    const endFormatted = formatSecondsToTimecode(chip.rawSeconds + 180);
    onChange({
      ...data,
      labSceneTitle: chip.note,
      labStartTime: chip.formattedTimecode,
      labEndTime: endFormatted,
    });
  };

  const removeChip = (id: string) => {
    update(
      'scratchpadChips',
      data.scratchpadChips.filter((c) => c.id !== id)
    );
  };

  const metrics = calculateSceneMetrics(
    data.labStartTime,
    data.labEndTime,
    data.muteCutCount
  );

  return (
    <div className="space-y-8">
      {/* 1. Kör Zaman Kodu Defteri (Dark Viewing Scratchpad) */}
      <section className="border border-[#2A2926] bg-[#0D0D0C] text-[#E6E2D8] p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#2A2926] pb-3">
          <div>
            <span className="font-mono text-[11px] tracking-widest uppercase text-[#D94E34] flex items-center gap-1.5">
              <Film className="w-3.5 h-3.5" />
              MODÜL 01 // KÖR ZAMAN KODU DEFTERİ (KARANLIK İZLEME NOTU)
            </span>
            <h3 className="editorial-heading text-2xl mt-0.5 text-[#E6E2D8]">
              Anlık Dakika & Motif İşaretleyici
            </h3>
            <p className="text-xs text-[#8E8B82] mt-0.5">
              İzlerken <code className="font-mono text-[#E6E2D8]">22 kapı eşiği</code> yazıp Enter’a basın. Etikete tıkladığınızda aşağıdaki 20 Dakikalık Sahne Laboratuvarı otomatik dolar.
            </p>
          </div>
        </div>

        <form onSubmit={handleScratchSubmit} className="flex gap-2">
          <input
            id="sin-scratchpad-input"
            type="text"
            value={scratchInput}
            onChange={(e) => setScratchInput(e.target.value)}
            placeholder="Örn: 22 kapı eşiği   veya   00:48:10 yağmur altında çerçeveli suret"
            className="flex-1 bg-[#161614] border border-[#2A2926] px-3 py-2 font-mono text-xs text-[#E6E2D8] placeholder:text-[#5F5C55] focus:outline-none focus:border-[#D94E34]"
          />
          <button
            id="sin-scratchpad-add-btn"
            type="submit"
            className="px-4 py-2 bg-[#D94E34] text-white font-mono text-xs uppercase tracking-wider hover:opacity-90"
          >
            İŞARETLE
          </button>
        </form>

        {data.scratchpadChips.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-1">
            {data.scratchpadChips.map((chip) => (
              <div
                key={chip.id}
                className="inline-flex items-center border border-[#3E3C37] bg-[#161614] text-xs"
              >
                <button
                  type="button"
                  onClick={() => applyChipToSceneLab(chip)}
                  className="px-2.5 py-1.5 flex items-center gap-1.5 hover:bg-[#1E1D1A] text-left"
                  title="Tıkla ve 20 Dakikalık Sahne Laboratuvarına aktar"
                >
                  <span className="font-mono text-[#D94E34]">
                    [{chip.formattedTimecode}]
                  </span>
                  <span className="text-[#E6E2D8]">{chip.note}</span>
                </button>
                <button
                  type="button"
                  onClick={() => removeChip(chip.id)}
                  className="px-2 py-1.5 border-l border-[#2A2926] text-[#8E8B82] hover:text-[#D94E34]"
                  aria-label="Zaman kodunu sil"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 2. 5 Reji Parametresi */}
      <section className="border border-hairline bg-elevated p-5 space-y-5">
        <div className="border-b border-hairline pb-3">
          <span className="swiss-label text-vermilion">MODÜL 02 // 5 REJİ PARAMETRESİ</span>
          <h3 className="editorial-heading text-2xl mt-0.5">
            Mizansen, Süre Basıncı ve Kadraj Dışı Analizi
          </h3>
        </div>

        <GuardedField
          id="sin-formal-spine"
          label="1. Biçimsel Omurga (Tek Cümle)"
          prompt="Olay örgüsünü anlatmadan, filmin tüm mizansen ve kurgu tercihlerini örgütleyen biçimsel yasayı tek cümlede tanımlayın."
          value={data.formalSpine}
          onChange={(v) => update('formalSpine', v)}
          placeholder="Örn: Sınıf mesafesini diyalogla değil, kapı eşikleri ve kesilmeyen sabit orta planların yarattığı fiziksel sıkışmayla kurmak..."
          rows={2}
        />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <GuardedField
            id="sin-camera-blocking"
            label="2. Kamera Yüksekliği, Mesafesi & İç Çerçeveleme / Blokaj"
            prompt="Kapı kasaları, pencere doğramaları, aynalar, derin vs. sığ odak ve bedenlerin mekân içi yerleşimi."
            value={data.cameraBlockingFraming}
            onChange={(v) => update('cameraBlockingFraming', v)}
            placeholder="Kamera göz hizasında mı, tatami seviyesinde mi? Hangi mimari dikeyler karakterleri birbirinden bölüyor?"
            rows={4}
          />

          <GuardedField
            id="sin-cut-pressure"
            label="3. Kesme Noktası (Cut) ve Süre Basıncı (Temps Mort)"
            prompt="Aksiyon bittikten sonra kesilmeyen plan, geciktirilmiş kesme veya ölü zaman (temps mort) nasıl çalışıyor?"
            value={data.cutAndDurationPressure}
            onChange={(v) => update('cutAndDurationPressure', v)}
            placeholder="Karakter kadrajdan çıktıktan sonra kameranın boş duvarda/kapıda bekleme süresi ve yarattığı ritmik basınç..."
            rows={4}
          />

          <GuardedField
            id="sin-sound-hors-champ"
            label="4. Ses-Görüntü Kontrpuanı ve Kadraj Dışı Alan (Hors-Champ)"
            prompt="Müziğin susturulması, oda tınısı, çerçeve dışından sızan ses (acousmêtre) görüntüyle nasıl çarpışıyor?"
            value={data.soundCounterpointHorsChamp}
            onChange={(v) => update('soundCounterpointHorsChamp', v)}
            placeholder="Diegetik dışı müziğin reddi, merdiven boşluğu ayak sesi, uzaktaki gemi/trafik uğultusu..."
            rows={4}
          />

          <GuardedField
            id="sin-anti-melodrama"
            label="5. Duygusal Şantajdan Kaçış Hamlesi (Eksilti)"
            prompt="Standart bir melodram veya festival klişesi bu sahneyi nasıl çekerdi; bu yönetmen hangi fazlalığı kesip atmış?"
            value={data.antiMelodramaEllipsis}
            onChange={(v) => update('antiMelodramaEllipsis', v)}
            placeholder="Ağlayan yüz yakın planı ve yaylı müzik yerine kameranın sırt açısında kalması veya krizi kesmeyle atlaması..."
            rows={4}
          />
        </div>
      </section>

      {/* 3. 20 Dakikalık Geri Sarma Laboratuvarı (Mute & Blind Test) */}
      <section className="border border-strong bg-elevated p-5 space-y-5">
        <div className="border-b border-hairline pb-3">
          <span className="swiss-label text-celadon">
            MODÜL 03 // 20 DAKİKALIK GERİ SARMA LABORATUVARI
          </span>
          <h3 className="editorial-heading text-2xl mt-0.5">
            Kilit Sahne: Sessiz İzleme (Mute) & Gözü Kapalı Dinleme (Blind)
          </h3>
          <p className="text-xs text-ash mt-1">
            2–4 dakikalık tek bir kilit sahneyi seçin: önce sesi tamamen kapatıp kesmeleri sayın, ardından gözünüzü kapatıp diyalog dışı akustik katmanları envanterleyin.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 bg-canvas border border-hairline p-3.5">
          <div className="md:col-span-2">
            <label htmlFor="sin-lab-title" className="block swiss-label text-ash mb-1">
              SEÇİLEN KİLİT SAHNE
            </label>
            <input
              id="sin-lab-title"
              type="text"
              value={data.labSceneTitle}
              onChange={(e) => update('labSceneTitle', e.target.value)}
              placeholder="Örn: Boş köşkte çerçeveli fotoğrafa bakış sekansı"
              className="w-full editorial-input px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label htmlFor="sin-lab-start" className="block swiss-label text-ash mb-1">
              BAŞLANGIÇ (SS:DD:SN)
            </label>
            <input
              id="sin-lab-start"
              type="text"
              value={data.labStartTime}
              onChange={(e) => update('labStartTime', e.target.value)}
              placeholder="00:22:00"
              className="w-full editorial-input px-3 py-2 text-xs font-mono"
            />
          </div>
          <div>
            <label htmlFor="sin-lab-end" className="block swiss-label text-ash mb-1">
              BİTİŞ (SS:DD:SN)
            </label>
            <input
              id="sin-lab-end"
              type="text"
              value={data.labEndTime}
              onChange={(e) => update('labEndTime', e.target.value)}
              placeholder="00:25:00"
              className="w-full editorial-input px-3 py-2 text-xs font-mono"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Test 1: Mute */}
          <div className="bg-canvas border border-hairline p-4 space-y-4">
            <div className="flex items-center justify-between border-b border-hairline pb-2.5">
              <span className="swiss-label text-vermilion flex items-center gap-1.5">
                <EarOff className="w-3.5 h-3.5" />
                TEST 1 — SESSİZ İZLEME (MUTE)
              </span>
              {metrics.avgShotLength !== null && (
                <span className="font-mono text-xs px-2 py-0.5 border border-vermilion text-vermilion">
                  OPS: {metrics.avgShotLength.toFixed(1)} sn/plan
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="sin-mute-cuts" className="block swiss-label text-ash mb-1">
                  TOPLAM KESME (CUT) SAYISI
                </label>
                <input
                  id="sin-mute-cuts"
                  type="number"
                  min={0}
                  value={data.muteCutCount}
                  onChange={(e) =>
                    update('muteCutCount', Math.max(0, Number(e.target.value) || 0))
                  }
                  className="w-full editorial-input px-3 py-2 text-sm font-mono tabular-nums"
                />
              </div>
              <div className="border border-hairline bg-elevated px-3 py-2 flex flex-col justify-center">
                <span className="swiss-label text-ash">ORTALAMA PLAN SÜRESİ</span>
                <span className="font-mono text-base font-semibold text-ink tabular-nums mt-0.5">
                  {metrics.avgShotLength !== null
                    ? `${metrics.avgShotLength.toFixed(1)} sn (${metrics.durationSeconds} sn / ${
                        data.muteCutCount + 1
                      } plan)`
                    : 'Geçerli süre girin'}
                </span>
              </div>
            </div>

            <GuardedField
              id="sin-mute-geometry"
              label="Görsel Blokaj ve Vektör Geometrisi"
              prompt="Sesi kapattığınızda yalnızca bedenlerin hareketi, bakış eksenleri ve kadraj bölünmesi ne anlatıyor?"
              value={data.muteBlockingGeometry}
              onChange={(v) => update('muteBlockingGeometry', v)}
              placeholder="Sol ön plandaki dikey kolon, karakterin eşiği geçemeyişi, bakış yönü kesişmeleri..."
              rows={4}
            />
          </div>

          {/* Test 2: Blind */}
          <div className="bg-canvas border border-hairline p-4 space-y-4">
            <div className="flex items-center justify-between border-b border-hairline pb-2.5">
              <span className="swiss-label text-celadon flex items-center gap-1.5">
                <EyeOff className="w-3.5 h-3.5" />
                TEST 2 — GÖZÜ KAPALI DİNLEME (BLIND)
              </span>
              <span className="font-mono text-[10px] text-ash">AKUSTİK ENVANTER</span>
            </div>

            <GuardedField
              id="sin-blind-acoustics"
              label="Diyalog Dışı Akustik Katman Envanteri"
              prompt="Ekranı görmeden dinlediğinizde hangi katmanlar duyuluyor? (Oda tınısı, rüzgâr/yağmur dokusu, mekanik uğultu, adım ritmi, sessizlik eşikleri)."
              value={data.blindAcousticInventory}
              onChange={(v) => update('blindAcousticInventory', v)}
              placeholder="1. Katman: Boş ahşap odanın yankısı · 2. Katman: Camda düzensiz yağmur · 3. Katman: Diyalog kesildiğinde yükselen saat/rüzgâr sesi..."
              rows={7}
            />
          </div>
        </div>
      </section>
    </div>
  );
};
