import React from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  PenSquare,
  Printer,
  Timer,
  Trash2,
} from 'lucide-react';
import { METHOD_CARDS } from '../data/methodCards';
import { db, deleteDissectionCard, isOrphanCard } from '../db/vaultDb';
import { calculateSceneMetrics } from '../utils/timecode';

export const MonographReaderPage: React.FC = () => {
  const { cardId } = useParams<{ cardId: string }>();
  const navigate = useNavigate();

  const card = useLiveQuery(
    async () => (cardId ? (await db.cards.get(cardId)) ?? null : null),
    [cardId]
  );

  if (card === undefined) {
    return <div className="p-8 font-mono text-xs text-ash">MONOGRAFİ YÜKLENİYOR...</div>;
  }

  if (card === null) {
    return (
      <div className="p-8 space-y-4">
        <p className="font-mono text-sm text-vermilion">ARŞİV KARTI BULUNAMADI.</p>
        <Link
          to="/arsiv"
          className="inline-flex items-center gap-2 editorial-btn px-4 py-2 text-xs bg-elevated"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Arşive Dön
        </Link>
      </div>
    );
  }

  const orphan = isOrphanCard(card);

  const handleDelete = async () => {
    if (!window.confirm(`"[${card.code}] ${card.title}" söküm kartı silinsin mi?`)) {
      return;
    }
    await deleteDissectionCard(card.id);
    navigate('/arsiv');
  };

  return (
    <div className="max-w-4xl w-full mx-auto px-5 lg:px-10 py-8 space-y-8 print-monograph">
      {/* Top Toolbar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 border-b border-hairline pb-4">
        <Link
          to="/arsiv"
          className="inline-flex items-center gap-1.5 font-mono text-xs text-ash hover:text-ink"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>SÖKÜM ARŞİVİ</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to={`/prova?card=${card.id}`}
            className="editorial-btn bg-elevated hover:bg-subtle px-3 py-1.5 font-mono text-xs text-ink flex items-center gap-1.5"
          >
            <Timer className="w-3.5 h-3.5 text-celadon" />
            <span>60sn Provaya Al</span>
          </Link>

          <button
            type="button"
            onClick={() => window.print()}
            className="editorial-btn bg-elevated hover:bg-subtle px-3 py-1.5 font-mono text-xs text-ink flex items-center gap-1.5"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Yazdır / Monografi PDF</span>
          </button>

          <Link
            to={`/sokum/${card.curriculumId ?? card.id}`}
            className="editorial-btn bg-vermilion text-white border-vermilion hover:opacity-90 px-3.5 py-1.5 font-mono text-xs flex items-center gap-1.5"
          >
            <PenSquare className="w-3.5 h-3.5" />
            <span>Düzenle</span>
          </Link>

          <button
            type="button"
            onClick={() => void handleDelete()}
            className="editorial-btn bg-canvas hover:border-vermilion hover:text-vermilion p-1.5 text-ash"
            title="Kartı Sil"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Monograph Title Block */}
      <header className="border-b-2 border-strong pb-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="font-mono text-sm font-semibold text-vermilion">
              [{card.code}]
            </span>
            <span className="swiss-label text-ash">
              HAT: {card.track} · FAZ {card.phase} · {card.role}
            </span>
          </div>
          <div className="flex items-center gap-2">
            {orphan && (
              <span className="font-mono text-[11px] px-2 py-0.5 border border-amber text-amber flex items-center gap-1">
                <AlertTriangle className="w-3 h-3" />
                YETİM KART (BAĞLANTI EKSİK)
              </span>
            )}
            <span className="font-mono text-[11px] px-2 py-0.5 border border-strong text-ink">
              {card.cardStatus.toLocaleUpperCase('tr-TR')}
            </span>
          </div>
        </div>

        <h1 className="editorial-heading text-4xl lg:text-5xl text-ink">
          {card.title}
        </h1>
        <p className="text-base text-ash">
          <strong className="text-ink font-medium">{card.creator}</strong> ({card.year}) ·{' '}
          <span className="font-mono text-xs">{card.extent}</span> · <em>{card.areaTag}</em>
        </p>
      </header>

      {/* Mode A Reader */}
      {card.theoryData && (
        <div className="space-y-8">
          <section className="space-y-2">
            <span className="swiss-label text-vermilion">01 // ÇELİKLEŞTİRİLMİŞ ANA TEZ (STEELMAN)</span>
            <blockquote className="border-l-2 border-vermilion pl-4 py-1 monograph-prose text-xl text-ink">
              {card.theoryData.steelmanThesis || '—'}
            </blockquote>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs">
              <div className="border border-hairline bg-elevated p-3">
                <span className="swiss-label text-ash block">DÖNEM</span>
                <span className="text-ink mt-1 block">{card.theoryData.scopePeriod || '—'}</span>
              </div>
              <div className="border border-hairline bg-elevated p-3">
                <span className="swiss-label text-ash block">COĞRAFYA / KURUM</span>
                <span className="text-ink mt-1 block">
                  {card.theoryData.scopeGeographyInstitution || '—'}
                </span>
              </div>
              <div className="border border-hairline bg-elevated p-3">
                <span className="swiss-label text-ash block">SINIF / AKTÖR</span>
                <span className="text-ink mt-1 block">{card.theoryData.scopeClassActor || '—'}</span>
              </div>
            </div>
          </section>

          <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="border border-hairline bg-elevated p-4 space-y-1.5">
              <span className="swiss-label text-ash">HEDEFLENEN STANDART AÇIKLAMA</span>
              <p className="text-sm leading-relaxed text-ink">
                {card.theoryData.standardExplanation || '—'}
              </p>
            </div>
            <div className="border border-hairline bg-elevated p-4 space-y-1.5">
              <span className="swiss-label text-vermilion">AÇIKLANAMAYAN SOMUT ANOMALİ</span>
              <p className="text-sm leading-relaxed text-ink">
                {card.theoryData.targetAnomaly || '—'}
              </p>
            </div>
          </section>

          <section className="space-y-3">
            <span className="swiss-label text-vermilion">02 // NEDENSEL MEKANİZMA ZİNCİRİ</span>
            <div className="space-y-2">
              {card.theoryData.causalNodes.map((node, idx) => (
                <React.Fragment key={node.id}>
                  <div className="border border-hairline bg-elevated p-3.5 flex items-center gap-3">
                    <span className="font-mono text-xs font-semibold px-2 py-1 border border-vermilion text-vermilion">
                      {node.code}
                    </span>
                    <span className="text-sm text-ink">{node.label || '—'}</span>
                  </div>
                  {idx < card.theoryData!.causalNodes.length - 1 && (
                    <div className="pl-6 py-1 flex items-center gap-2 font-mono text-xs text-celadon">
                      <ArrowRight className="w-3.5 h-3.5 text-vermilion" />
                      <span>
                        Mekanizma / Kısıt:{' '}
                        <strong className="text-ink font-normal">
                          {card.theoryData!.causalEdges[idx]?.mechanism || '—'}
                        </strong>
                      </span>
                    </div>
                  )}
                </React.Fragment>
              ))}
            </div>
          </section>

          <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="border border-hairline bg-elevated p-4 space-y-1.5">
              <span className="swiss-label text-ash">AÇIK ÖNCÜLLER</span>
              <p className="text-sm leading-relaxed">{card.theoryData.openPremises || '—'}</p>
            </div>
            <div className="border border-hairline bg-elevated p-4 space-y-1.5">
              <span className="swiss-label text-amber">
                GİZLİ ÖNCÜL ({card.theoryData.hiddenPremiseMandatory || 'Statü seçilmedi'})
              </span>
              <p className="text-sm leading-relaxed">{card.theoryData.hiddenPremise || '—'}</p>
            </div>
          </section>

          {card.theoryData.selectedMethodCardIds.length > 0 && (
            <section className="space-y-3">
              <span className="swiss-label text-ash">UYGULANAN YÖNTEM KARTLARI</span>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {card.theoryData.selectedMethodCardIds.map((mId) => {
                  const def = METHOD_CARDS.find((m) => m.id === mId);
                  return (
                    <div key={mId} className="border border-hairline bg-elevated p-4 space-y-1.5">
                      <div className="font-mono text-xs text-vermilion font-semibold">
                        [{mId}] {def?.title}
                      </div>
                      <p className="text-xs text-ink leading-relaxed">
                        {card.theoryData!.methodCardNotes[mId] || def?.shortDesc}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="border border-hairline bg-elevated p-4 space-y-1.5">
              <span className="swiss-label text-celadon">AMPİRİK CEPHANE & ÖLÇÜM İHTİYATI</span>
              <p className="text-sm leading-relaxed">{card.theoryData.empiricalAmmoCase || '—'}</p>
              {card.theoryData.measurementCaveat && (
                <p className="text-xs text-ash pt-2 border-t border-hairline">
                  İhtiyat: {card.theoryData.measurementCaveat}
                </p>
              )}
            </div>
            <div className="border border-hairline bg-elevated p-4 space-y-1.5">
              <span className="swiss-label text-vermilion">
                ÖZ-ÇÜRÜTME · EPİSTEMİK STATÜ: {card.theoryData.epistemicStatus.toUpperCase()}
              </span>
              <p className="text-sm leading-relaxed">
                {card.theoryData.strongestCounterObjection || '—'}
              </p>
              {card.theoryData.falsificationCriterion && (
                <p className="text-xs text-ash pt-2 border-t border-hairline">
                  Yanlışlama Verisi: {card.theoryData.falsificationCriterion}
                </p>
              )}
            </div>
          </section>
        </div>
      )}

      {/* Mode B Reader */}
      {card.literaryData && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <section className="border border-hairline bg-elevated p-5 space-y-4">
              <span className="swiss-label text-vermilion">
                SOL KENAR // MADDİ KONUM VE KURUMSAL RÖNTGEN
              </span>
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wide text-ash">
                  Beyan vs. Maddi Bağımlılık
                </h3>
                <p className="text-sm leading-relaxed mt-1 whitespace-pre-line">
                  {card.literaryData.moralDeclarationVsMaterialBase || '—'}
                </p>
              </div>
              <div className="pt-3 border-t border-hairline">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-ash">
                  Söylenemeyen Boşluk (Macherey Testi)
                </h3>
                <p className="text-sm leading-relaxed mt-1 whitespace-pre-line">
                  {card.literaryData.machereyUnsaidGap || '—'}
                </p>
              </div>
            </section>

            <section className="border border-hairline bg-elevated p-5 space-y-4">
              <span className="swiss-label text-celadon">
                SAĞ KENAR // BİÇİM, SENTAKS VE YÜZEY MEKANİĞİ
              </span>
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wide text-ash">
                  Teknik Alet Analizi
                </h3>
                <p className="text-sm leading-relaxed mt-1 whitespace-pre-line">
                  {card.literaryData.technicalApparatus || '—'}
                </p>
              </div>
              <div className="pt-3 border-t border-hairline">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-ash">
                  Tek Sayfa Mikro-Söküm ({card.literaryData.microDissectionPage || 's. ?'})
                </h3>
                <p className="text-sm leading-relaxed mt-1 whitespace-pre-line">
                  {card.literaryData.microDissectionAnalysis || '—'}
                </p>
              </div>
            </section>
          </div>

          {card.literaryData.passages.some((p) => p.text.trim()) && (
            <section className="space-y-4">
              <span className="swiss-label text-vermilion">SENTAKS ANTOLOJİSİ PASAJLARI</span>
              {card.literaryData.passages
                .filter((p) => p.text.trim())
                .map((p) => (
                  <div key={p.id} className="border border-hairline bg-elevated p-5 space-y-2">
                    <blockquote className="monograph-prose text-lg italic text-ink border-l-2 border-vermilion pl-4">
                      “{p.text}”
                    </blockquote>
                    <div className="flex flex-wrap items-center justify-between text-xs text-ash pt-1">
                      <span>Sentaks Notu: {p.rhythmNote || '—'}</span>
                      <span className="font-mono">{p.pageOrSection}</span>
                    </div>
                  </div>
                ))}
            </section>
          )}
        </div>
      )}

      {/* Mode C Reader */}
      {card.cinemaData && (
        <div className="space-y-8">
          <section className="space-y-2">
            <span className="swiss-label text-vermilion">BİÇİMSEL OMURGA</span>
            <blockquote className="border-l-2 border-vermilion pl-4 py-1 monograph-prose text-xl text-ink">
              {card.cinemaData.formalSpine || '—'}
            </blockquote>
          </section>

          <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="border border-hairline bg-elevated p-4 space-y-1">
              <span className="swiss-label text-ash">KAMERA YÜKSEKLİĞİ & İÇ ÇERÇEVELEME</span>
              <p className="text-sm leading-relaxed">
                {card.cinemaData.cameraBlockingFraming || '—'}
              </p>
            </div>
            <div className="border border-hairline bg-elevated p-4 space-y-1">
              <span className="swiss-label text-ash">KESME NOKTASI & SÜRE BASINCI (TEMPS MORT)</span>
              <p className="text-sm leading-relaxed">
                {card.cinemaData.cutAndDurationPressure || '—'}
              </p>
            </div>
            <div className="border border-hairline bg-elevated p-4 space-y-1">
              <span className="swiss-label text-ash">SES-GÖRÜNTÜ KONTRPUANI & HORS-CHAMP</span>
              <p className="text-sm leading-relaxed">
                {card.cinemaData.soundCounterpointHorsChamp || '—'}
              </p>
            </div>
            <div className="border border-hairline bg-elevated p-4 space-y-1">
              <span className="swiss-label text-vermilion">DUYGUSAL ŞANTAJDAN KAÇIŞ (EKSİLTİ)</span>
              <p className="text-sm leading-relaxed">
                {card.cinemaData.antiMelodramaEllipsis || '—'}
              </p>
            </div>
          </section>

          {(() => {
            const metrics = calculateSceneMetrics(
              card.cinemaData.labStartTime,
              card.cinemaData.labEndTime,
              card.cinemaData.muteCutCount
            );
            return (
              <section className="border border-strong bg-elevated p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-3">
                  <div>
                    <span className="swiss-label text-celadon">
                      20 DAKİKALIK SAHNE LABORATUVARI (MUTE & BLIND)
                    </span>
                    <h3 className="text-base font-semibold text-ink mt-0.5">
                      {card.cinemaData.labSceneTitle || 'Kilit Sahne'} (
                      <span className="font-mono text-xs text-vermilion">
                        {card.cinemaData.labStartTime} → {card.cinemaData.labEndTime}
                      </span>
                      )
                    </h3>
                  </div>
                  <div className="font-mono text-xs px-2.5 py-1 border border-hairline bg-canvas">
                    {card.cinemaData.muteCutCount} KESME · OPS:{' '}
                    {metrics.avgShotLength !== null
                      ? `${metrics.avgShotLength.toFixed(1)} sn`
                      : '—'}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="swiss-label text-ash block mb-1">
                      TEST 1: SESSİZ BLOKAJ GEOMETRİSİ
                    </span>
                    <p className="leading-relaxed">
                      {card.cinemaData.muteBlockingGeometry || '—'}
                    </p>
                  </div>
                  <div>
                    <span className="swiss-label text-ash block mb-1">
                      TEST 2: GÖZÜ KAPALI AKUSTİK ENVANTER
                    </span>
                    <p className="leading-relaxed">
                      {card.cinemaData.blindAcousticInventory || '—'}
                    </p>
                  </div>
                </div>
              </section>
            );
          })()}
        </div>
      )}

      {/* Dual Cross-Links Footer */}
      <footer className="border-t border-strong pt-6 space-y-3">
        <span className="swiss-label text-ash">ÇAPRAZ AĞ BAĞLANTILARI</span>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="border border-hairline bg-elevated p-4">
            <span className="swiss-label text-celadon block">SOMUTLAMA / ÇAPRAZ BAĞ</span>
            {card.somutlamaLink ? (
              <div className="mt-1.5 space-y-1">
                <Link
                  to={`/sokum/${card.somutlamaLink.targetId}`}
                  className="text-sm font-semibold text-ink hover:text-vermilion"
                >
                  [{card.somutlamaLink.targetCode}] {card.somutlamaLink.targetTitle}
                </Link>
                <p className="text-xs text-ash">{card.somutlamaLink.bridgeNote}</p>
              </div>
            ) : (
              <p className="text-xs text-amber font-mono mt-1">Eksik (Yetim Bağ)</p>
            )}
          </div>

          <div className="border border-hairline bg-elevated p-4">
            <span className="swiss-label text-vermilion block">KARŞI-ATEŞ BAĞI</span>
            {card.karsiAtesLink ? (
              <div className="mt-1.5 space-y-1">
                <Link
                  to={`/sokum/${card.karsiAtesLink.targetId}`}
                  className="text-sm font-semibold text-ink hover:text-vermilion"
                >
                  [{card.karsiAtesLink.targetCode}] {card.karsiAtesLink.targetTitle}
                </Link>
                <p className="text-xs text-ash">{card.karsiAtesLink.bridgeNote}</p>
              </div>
            ) : (
              <p className="text-xs text-amber font-mono mt-1">Eksik (Yetim Bağ)</p>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
};
