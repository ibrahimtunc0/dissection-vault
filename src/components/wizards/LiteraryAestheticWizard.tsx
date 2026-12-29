import React, { useState } from 'react';
import { Lock, Plus, Trash2, Unlock } from 'lucide-react';
import { LiteraryModePayload, SyntaxPassageSlot } from '../../types/vault';
import { GuardedField } from './GuardedField';

interface LiteraryAestheticWizardProps {
  data: LiteraryModePayload;
  onChange: (next: LiteraryModePayload) => void;
}

export const LiteraryAestheticWizard: React.FC<LiteraryAestheticWizardProps> = ({
  data,
  onChange,
}) => {
  const [pasteWarningSlotId, setPasteWarningSlotId] = useState<string | null>(null);

  const update = <K extends keyof LiteraryModePayload>(
    key: K,
    value: LiteraryModePayload[K]
  ) => {
    onChange({ ...data, [key]: value });
  };

  const updatePassage = (index: number, patch: Partial<SyntaxPassageSlot>) => {
    const next = data.passages.map((p, i) => (i === index ? { ...p, ...patch } : p));
    update('passages', next);
  };

  const addPassageSlot = () => {
    if (data.passages.length >= 3) return;
    update('passages', [
      ...data.passages,
      {
        id: `slot-${Date.now()}`,
        text: '',
        pageOrSection: '',
        rhythmNote: '',
        pasteUnlocked: false,
      },
    ]);
  };

  const removePassageSlot = (index: number) => {
    if (data.passages.length <= 1) return;
    update(
      'passages',
      data.passages.filter((_, i) => i !== index)
    );
  };

  return (
    <div className="space-y-8">
      {/* Split-Pane Left Margin / Right Margin Desktop Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* SOL KENAR: Maddi Konum ve Kurumsal Röntgen */}
        <section className="border border-hairline bg-elevated p-5 space-y-5">
          <div className="border-b border-hairline pb-3">
            <span className="swiss-label text-vermilion">
              SOL KENAR // MADDİ KONUM VE KURUMSAL RÖNTGEN
            </span>
            <h3 className="editorial-heading text-2xl mt-0.5">
              Sınıfsal Zemin ve Söylenemeyen Boşluk
            </h3>
          </div>

          <GuardedField
            id="edb-moral-vs-material"
            label="1. Beyan vs. Maddi Bağımlılık"
            prompt="Karakterin/anlatıcının ağzından çıkan ahlaki veya duygusal gerekçe ne; arkasındaki nesnel sınıf konumu, rant, statü paniği veya kurumsal imtiyaz ne?"
            value={data.moralDeclarationVsMaterialBase}
            onChange={(v) => update('moralDeclarationVsMaterialBase', v)}
            placeholder="Söylenen vicdani/lirik mazeret ile maaş, mülkiyet, bürokratik sicil veya sınıf düşme korkusu arasındaki makas..."
            rows={5}
          />

          <GuardedField
            id="edb-macherey-gap"
            label="2. Söylenemeyen Boşluk (Macherey Testi)"
            prompt="Metin hangi maddi çelişkiyi konuşmaktan sistematik olarak kaçınıyor veya biçimsel olarak nerede tıkanıyor?"
            value={data.machereyUnsaidGap}
            onChange={(v) => update('machereyUnsaidGap', v)}
            placeholder="Anlatının kadraj dışına ittiği emek ilişkisi, sömürge zemini veya üslubun çatlak verdiği kırılma noktası..."
            rows={5}
          />
        </section>

        {/* SAĞ KENAR: Biçim, Sentaks ve Yüzey Mekaniği */}
        <section className="border border-hairline bg-elevated p-5 space-y-5">
          <div className="border-b border-hairline pb-3">
            <span className="swiss-label text-celadon">
              SAĞ KENAR // BİÇİM, SENTAKS VE YÜZEY MEKANİĞİ
            </span>
            <h3 className="editorial-heading text-2xl mt-0.5">
              Teknik Alet ve Tek Sayfa Mikro-Söküm
            </h3>
          </div>

          <GuardedField
            id="edb-technical-apparatus"
            label="1. Teknik Alet Analizi"
            prompt="Duyguyu veya gerilimi üreten somut mekanizma ne? (Cümle sentaksı/uzunluğu, anlatıcı mesafesi, ışık/gölge ve malzeme patinası, eksilti)."
            value={data.technicalApparatus}
            onChange={(v) => update('technicalApparatus', v)}
            placeholder="Örn: Yan cümleciksiz kuru parataks, serbest dolaylı söylem kayması, sıfatların kazınması, protokol tutanağı soğukluğu..."
            rows={5}
          />

          <div className="space-y-3 pt-1 border-t border-hairline">
            <div className="flex items-center justify-between gap-3">
              <label
                htmlFor="edb-micro-page"
                className="text-xs font-semibold tracking-wide text-ink"
              >
                2. Tek Sayfa Mikro-Söküm
              </label>
              <div className="flex items-center gap-2">
                <span className="swiss-label text-ash">SAYFA NO:</span>
                <input
                  id="edb-micro-page"
                  type="text"
                  value={data.microDissectionPage}
                  onChange={(e) => update('microDissectionPage', e.target.value)}
                  placeholder="s. 47"
                  className="w-24 editorial-input px-2.5 py-1 text-xs font-mono"
                />
              </div>
            </div>

            <GuardedField
              id="edb-micro-analysis"
              label="Seçilen Tek Sayfanın 4–5 Cümlelik Mekanik İşleyişi"
              prompt="Genel olay özeti yapmadan, yalnızca seçtiğiniz tek sayfanın paragraf, noktalama ve bakış ritminin nasıl çalıştığını sökün."
              value={data.microDissectionAnalysis}
              onChange={(v) => update('microDissectionAnalysis', v)}
              placeholder="Sayfanın ilk cümlesinin açtığı ritim, ortadaki kesme/eksilti ve son cümlenin vurduğu darbe..."
              rows={5}
            />
          </div>
        </section>
      </div>

      {/* Sentaks Antolojisi (El Yazısı / Klavye Kas Hafızası Modülü) */}
      <section className="border border-hairline bg-elevated p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-hairline pb-3">
          <div>
            <span className="swiss-label text-vermilion">
              KAS HAFIZASI MODÜLÜ // SENTAKS ANTOLOJİSİ (MAKS. 3 PASAJ)
            </span>
            <h3 className="editorial-heading text-2xl mt-0.5">
              Elle Pasaj Transkripsiyonu
            </h3>
            <p className="text-xs text-ash mt-1">
              Noktalama ve sözdizimsel ritmi içselleştirmek için pasaj kutusunda yapıştırma (paste) varsayılan olarak kilitlidir.
            </p>
          </div>
          {data.passages.length < 3 && (
            <button
              id="edb-add-passage-btn"
              type="button"
              onClick={addPassageSlot}
              className="editorial-btn bg-canvas hover:bg-subtle px-3 py-1.5 text-xs font-mono flex items-center gap-1.5 text-ink"
            >
              <Plus className="w-3.5 h-3.5 text-vermilion" />
              <span>PASAJ YUVASI EKLE ({data.passages.length}/3)</span>
            </button>
          )}
        </div>

        <div className="space-y-4">
          {data.passages.map((slot, idx) => (
            <div
              key={slot.id}
              className="bg-canvas border border-hairline p-4 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs text-vermilion font-semibold">
                  PASAJ #{idx + 1}
                </span>

                <div className="flex items-center gap-2">
                  <button
                    id={`passage-lock-toggle-${idx}`}
                    type="button"
                    onClick={() => {
                      updatePassage(idx, { pasteUnlocked: !slot.pasteUnlocked });
                      setPasteWarningSlotId(null);
                    }}
                    className={`editorial-btn px-2.5 py-1 font-mono text-[10px] flex items-center gap-1 ${
                      slot.pasteUnlocked
                        ? 'border-amber text-amber'
                        : 'border-hairline text-ash hover:text-ink'
                    }`}
                    title="Yapıştırma kilidini aç/kapat"
                  >
                    {slot.pasteUnlocked ? (
                      <>
                        <Unlock className="w-3 h-3" />
                        <span>YAPIŞTIRMA AÇIK (İSTİSNA)</span>
                      </>
                    ) : (
                      <>
                        <Lock className="w-3 h-3" />
                        <span>YAPIŞTIRMA KİLİTLİ (KAS HAFIZASI)</span>
                      </>
                    )}
                  </button>

                  {data.passages.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removePassageSlot(idx)}
                      className="text-ash hover:text-vermilion p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <textarea
                id={`passage-text-${idx}`}
                rows={4}
                value={slot.text}
                onPaste={(e) => {
                  if (!slot.pasteUnlocked) {
                    e.preventDefault();
                    setPasteWarningSlotId(slot.id);
                  }
                }}
                onChange={(e) => updatePassage(idx, { text: e.target.value })}
                placeholder="Pasajı noktalama işaretlerine dikkat ederek klavyeyle harf harf yazın..."
                className="w-full editorial-input px-3.5 py-2.5 monograph-prose text-base"
              />

              {pasteWarningSlotId === slot.id && !slot.pasteUnlocked && (
                <div className="border border-amber bg-amber/10 px-3 py-1.5 text-xs text-amber font-mono">
                  Yapıştırma engellendi — cümlenin nefes ve noktalama ekonomisini kavramak için pasajı kendiniz yazın (zorunluysa sağ üstteki kilidi açabilirsiniz).
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block swiss-label text-ash mb-1">SAYFA / KESİT</label>
                  <input
                    id={`passage-page-${idx}`}
                    type="text"
                    value={slot.pageOrSection}
                    onChange={(e) =>
                      updatePassage(idx, { pageOrSection: e.target.value })
                    }
                    placeholder="s. 112"
                    className="w-full editorial-input px-2.5 py-1.5 text-xs font-mono"
                  />
                </div>
                <div className="sm:col-span-3">
                  <GuardedField
                    id={`passage-rhythm-${idx}`}
                    label="Sentaks, Noktalama ve Ritim Notu"
                    value={slot.rhythmNote}
                    onChange={(v) => updatePassage(idx, { rhythmNote: v })}
                    placeholder="Noktalı virgül durakları, fiil kipi seçimi, sıfat eksiltisi..."
                    multiline={false}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
