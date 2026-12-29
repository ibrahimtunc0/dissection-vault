import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  Eye,
  Mic,
  MicOff,
  Play,
  RotateCcw,
  Shuffle,
  Square,
} from 'lucide-react';
import { db } from '../db/vaultDb';
import { DissectionCard, RecallSharpness } from '../types/vault';

export const SprezzaturaDrillPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const requestedCardId = searchParams.get('card');

  const cards = useLiveQuery(() => db.cards.toArray(), []) ?? [];

  // Prioritize cards needing review: Tekrar Gerekli -> Takıldı -> unreviewed -> Keskin
  const prioritizedCards = useMemo(() => {
    const weight = (s?: RecallSharpness) => {
      if (s === 'Tekrar Gerekli') return 0;
      if (s === 'Takıldı') return 1;
      if (!s) return 2;
      return 3;
    };
    return [...cards].sort((a, b) => weight(a.recallSharpness) - weight(b.recallSharpness));
  }, [cards]);

  const [selectedCardId, setSelectedCardId] = useState<string>('');
  const [remainingMs, setRemainingMs] = useState<number>(60000);
  const [isRunning, setIsRunning] = useState(false);
  const [isRevealed, setIsRevealed] = useState(false);
  const [micEnabled, setMicEnabled] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [micError, setMicError] = useState<string | null>(null);
  const [ratedFeedback, setRatedFeedback] = useState<RecallSharpness | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    if (requestedCardId && cards.some((c) => c.id === requestedCardId)) {
      setSelectedCardId(requestedCardId);
      return;
    }
    if (!selectedCardId && prioritizedCards.length > 0) {
      setSelectedCardId(prioritizedCards[0].id);
    }
  }, [requestedCardId, cards, prioritizedCards, selectedCardId]);

  const activeCard: DissectionCard | null =
    cards.find((c) => c.id === selectedCardId) ?? null;

  // High-precision 100ms tabular countdown
  useEffect(() => {
    if (!isRunning) return;
    const lastTick = { t: performance.now() };
    const interval = window.setInterval(() => {
      const now = performance.now();
      const delta = now - lastTick.t;
      lastTick.t = now;
      setRemainingMs((prev) => {
        const next = Math.max(0, prev - delta);
        if (next === 0) {
          setIsRunning(false);
          stopRecordingIfActive();
        }
        return next;
      });
    }, 100);

    return () => window.clearInterval(interval);
  }, [isRunning]);

  const stopRecordingIfActive = () => {
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== 'inactive'
    ) {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  };

  const startDrill = async () => {
    setRatedFeedback(null);
    setIsRevealed(false);
    setRemainingMs(60000);
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
      setAudioUrl(null);
    }

    if (micEnabled) {
      try {
        setMicError(null);
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const recorder = new MediaRecorder(stream);
        audioChunksRef.current = [];
        recorder.ondataavailable = (ev) => {
          if (ev.data.size > 0) audioChunksRef.current.push(ev.data);
        };
        recorder.onstop = () => {
          const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
          setAudioUrl(URL.createObjectURL(blob));
          stream.getTracks().forEach((tr) => tr.stop());
        };
        mediaRecorderRef.current = recorder;
        recorder.start();
        setIsRecording(true);
      } catch {
        setMicError(
          'Mikrofon erişimi alınamadı; sayaç sessiz prova modunda başlatıldı.'
        );
      }
    }

    setIsRunning(true);
  };

  const stopDrill = () => {
    setIsRunning(false);
    stopRecordingIfActive();
  };

  const resetDrill = () => {
    stopDrill();
    setRemainingMs(60000);
    setIsRevealed(false);
    setRatedFeedback(null);
  };

  const pickRandomCard = () => {
    if (cards.length <= 1) return;
    const others = cards.filter((c) => c.id !== selectedCardId);
    const pick = others[Math.floor(Math.random() * others.length)];
    if (pick) {
      resetDrill();
      setSelectedCardId(pick.id);
    }
  };

  const handleRateRecall = async (sharpness: RecallSharpness) => {
    setRatedFeedback(sharpness);
    if (!activeCard) return;
    await db.cards.update(activeCard.id, {
      recallSharpness: sharpness,
      lastReviewedAt: new Date().toISOString(),
      reviewCount: (activeCard.reviewCount ?? 0) + 1,
    });
  };

  const secondsDisplay = (remainingMs / 1000).toFixed(1);
  const progressPct = (remainingMs / 60000) * 100;
  const timerColor =
    remainingMs <= 5000
      ? 'text-vermilion'
      : remainingMs <= 15000
      ? 'text-amber'
      : 'text-ink';

  return (
    <div className="max-w-5xl w-full mx-auto px-5 lg:px-8 py-8 space-y-8">
      <header className="border-b border-hairline pb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="swiss-label text-vermilion">
            06 // 60 SANİYELİK SÖZLÜ SIKIŞTIRMA (SPREZZATURA PROVASI)
          </span>
          <h1 className="editorial-heading text-4xl mt-1">
            Kapalı Kitap Aktif Geri Çağırma
          </h1>
          <p className="text-xs text-ash mt-1">
            “Şey, aslında, bir bakıma” gibi dolgu kelimelere sığınmadan 60 saniye içinde nedensel zinciri veya sahne mekaniğini yüksek sesle kurun.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            id="drill-mic-toggle-btn"
            type="button"
            onClick={() => setMicEnabled((v) => !v)}
            className={`editorial-btn px-3 py-2 font-mono text-xs flex items-center gap-1.5 ${
              micEnabled
                ? 'border-vermilion text-vermilion bg-vermilion/10'
                : 'bg-elevated text-ash hover:text-ink'
            }`}
          >
            {micEnabled ? (
              <>
                <Mic className="w-3.5 h-3.5" />
                <span>MİKROFON KAYDI AÇIK</span>
              </>
            ) : (
              <>
                <MicOff className="w-3.5 h-3.5" />
                <span>MİKROFON KAPALI</span>
              </>
            )}
          </button>

          {cards.length > 1 && (
            <button
              id="drill-random-btn"
              type="button"
              onClick={pickRandomCard}
              className="editorial-btn bg-elevated hover:bg-subtle px-3 py-2 font-mono text-xs text-ink flex items-center gap-1.5"
            >
              <Shuffle className="w-3.5 h-3.5 text-vermilion" />
              <span>Rastgele Kart</span>
            </button>
          )}
        </div>
      </header>

      {/* Card Selector (or Calibration Mode if vault is empty) */}
      {cards.length > 0 && (
        <div className="border border-hairline bg-elevated p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <label htmlFor="drill-card-select" className="swiss-label text-ash shrink-0">
            PROVA HEDEF KARTI:
          </label>
          <select
            id="drill-card-select"
            value={selectedCardId}
            onChange={(e) => {
              resetDrill();
              setSelectedCardId(e.target.value);
            }}
            className="flex-1 editorial-input px-3 py-2 text-xs"
          >
            {prioritizedCards.map((c) => (
              <option key={c.id} value={c.id}>
                [{c.code}] {c.title} — {c.creator} ({c.cardStatus}
                {c.recallSharpness ? ` · Son Prova: ${c.recallSharpness}` : ''})
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Closed-Book Timer Stage */}
      <section className="border border-strong bg-elevated p-6 lg:p-10 space-y-6">
        <div className="text-center space-y-2">
          <span className="font-mono text-xs text-vermilion font-semibold">
            {activeCard
              ? `[${activeCard.code}] · ${activeCard.track} · FAZ ${activeCard.phase}`
              : '[KUR-01] · KALİBRASYON PROVASI'}
          </span>
          <h2 className="editorial-heading text-3xl lg:text-4xl text-ink">
            {activeCard
              ? `${activeCard.title} — ${activeCard.creator}`
              : 'Political Aspects of Full Employment — Michał Kalecki (1943)'}
          </h2>
          <p className="font-mono text-xs text-ash max-w-xl mx-auto pt-1">
            GÖREV: “60 saniyede nedensel zinciri / kilit sahne mekaniğini dolgu kelimesiz anlat.”
          </p>
        </div>

        {/* Bold Tabular Monospace 60.0s Countdown */}
        <div className="max-w-md mx-auto space-y-3 text-center">
          <div
            id="drill-timer-display"
            className={`font-mono text-6xl lg:text-7xl font-semibold tabular-nums tracking-tight ${timerColor}`}
          >
            {secondsDisplay}s
          </div>

          <div className="h-1.5 bg-canvas border border-hairline overflow-hidden">
            <div
              className="h-full bg-vermilion transition-all duration-100"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          {isRecording && (
            <div className="font-mono text-xs text-vermilion animate-pulse">
              ● SES KAYDEDİLİYOR — DOLGU KELİMELERE DİKKAT EDİN
            </div>
          )}

          {micError && (
            <div className="font-mono text-xs text-amber">{micError}</div>
          )}
        </div>

        {/* Timer Action Controls */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          {!isRunning ? (
            <button
              id="drill-start-btn"
              type="button"
              onClick={() => void startDrill()}
              className="editorial-btn bg-vermilion text-white border-vermilion hover:opacity-90 px-6 py-2.5 font-mono text-xs uppercase tracking-wider flex items-center gap-2"
            >
              <Play className="w-3.5 h-3.5" />
              <span>60sn Provayı Başlat</span>
            </button>
          ) : (
            <button
              id="drill-stop-btn"
              type="button"
              onClick={stopDrill}
              className="editorial-btn border-vermilion text-vermilion bg-canvas hover:bg-vermilion/10 px-6 py-2.5 font-mono text-xs uppercase tracking-wider flex items-center gap-2"
            >
              <Square className="w-3.5 h-3.5" />
              <span>Durdur</span>
            </button>
          )}

          <button
            id="drill-reset-btn"
            type="button"
            onClick={resetDrill}
            className="editorial-btn bg-canvas hover:bg-subtle px-4 py-2.5 font-mono text-xs text-ink flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Sıfırla</span>
          </button>

          <button
            id="drill-reveal-btn"
            type="button"
            onClick={() => {
              stopDrill();
              setIsRevealed((v) => !v);
            }}
            className="editorial-btn bg-canvas hover:bg-subtle px-4 py-2.5 font-mono text-xs text-ink flex items-center gap-1.5"
          >
            <Eye className="w-3.5 h-3.5 text-celadon" />
            <span>{isRevealed ? 'Yanıtları Gizle' : 'Kartı Aç & Karşılaştır'}</span>
          </button>
        </div>

        {/* Recorded Audio Playback */}
        {audioUrl && (
          <div className="max-w-lg mx-auto border border-hairline bg-canvas p-4 space-y-2">
            <span className="swiss-label text-celadon block">
              SES KAYDI GERİ DİNLEME (DOLGU KELİME DENETİMİ: “ŞEY, ASLINDA, BİR BAKIMA”)
            </span>
            <audio controls src={audioUrl} className="w-full h-9" />
          </div>
        )}
      </section>

      {/* Side-by-Side Written Card Reveal & Recall Rating */}
      {isRevealed && (
        <section className="border border-hairline bg-elevated p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline pb-4">
            <div>
              <span className="swiss-label text-celadon">YAZILI KART İLE YAN YANA KARŞILAŞTIRMA</span>
              <h3 className="editorial-heading text-2xl mt-0.5">
                Geri Çağırma Keskinliğini Puanla
              </h3>
            </div>

            <div className="flex flex-wrap gap-2">
              {(
                [
                  { label: 'Keskin', style: 'border-celadon text-celadon hover:bg-celadon hover:text-white' },
                  { label: 'Takıldı', style: 'border-amber text-amber hover:bg-amber hover:text-black' },
                  { label: 'Tekrar Gerekli', style: 'border-vermilion text-vermilion hover:bg-vermilion hover:text-white' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.label}
                  id={`rate-recall-${opt.label}`}
                  type="button"
                  onClick={() => void handleRateRecall(opt.label)}
                  className={`editorial-btn px-3.5 py-1.5 font-mono text-xs ${opt.style} ${
                    ratedFeedback === opt.label ? 'ring-1 ring-current font-semibold' : ''
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {ratedFeedback && (
            <div className="font-mono text-xs text-celadon">
              ✓ Geri çağırma keskinliği "{ratedFeedback}" olarak aralıklı tekrar kuyruğuna işlendi.
            </div>
          )}

          {activeCard ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              {activeCard.theoryData && (
                <>
                  <div className="border border-hairline bg-canvas p-4 space-y-1.5">
                    <span className="swiss-label text-vermilion">ÇELİKLEŞTİRİLMİŞ ANA TEZ</span>
                    <p>{activeCard.theoryData.steelmanThesis || '—'}</p>
                  </div>
                  <div className="border border-hairline bg-canvas p-4 space-y-1.5">
                    <span className="swiss-label text-celadon">NEDENSEL ZİNCİR (A → B → C)</span>
                    <ul className="space-y-1 text-xs font-mono">
                      {activeCard.theoryData.causalNodes.map((n, i) => (
                        <li key={n.id}>
                          [{n.code}] {n.label || '...'}{' '}
                          {activeCard.theoryData!.causalEdges[i]?.mechanism
                            ? `—(${activeCard.theoryData!.causalEdges[i].mechanism})→`
                            : ''}
                        </li>
                      ))}
                    </ul>
                  </div>
                </>
              )}

              {activeCard.literaryData && (
                <>
                  <div className="border border-hairline bg-canvas p-4 space-y-1.5">
                    <span className="swiss-label text-vermilion">BEYAN VS. MADDİ BAĞIMLILIK</span>
                    <p>{activeCard.literaryData.moralDeclarationVsMaterialBase || '—'}</p>
                  </div>
                  <div className="border border-hairline bg-canvas p-4 space-y-1.5">
                    <span className="swiss-label text-celadon">TEKNİK ALET & MİKRO-SÖKÜM</span>
                    <p>{activeCard.literaryData.technicalApparatus || '—'}</p>
                  </div>
                </>
              )}

              {activeCard.cinemaData && (
                <>
                  <div className="border border-hairline bg-canvas p-4 space-y-1.5">
                    <span className="swiss-label text-vermilion">BİÇİMSEL OMURGA</span>
                    <p>{activeCard.cinemaData.formalSpine || '—'}</p>
                  </div>
                  <div className="border border-hairline bg-canvas p-4 space-y-1.5">
                    <span className="swiss-label text-celadon">KİLİT SAHNE & EKSİLTİ</span>
                    <p>{activeCard.cinemaData.antiMelodramaEllipsis || '—'}</p>
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="border border-hairline bg-canvas p-4 space-y-2 text-xs text-ash">
              <p className="text-ink font-medium">
                Örnek Kalibrasyon İskeleti (Kalecki 1943):
              </p>
              <p>
                [A] Kamu harcamasıyla sürekli tam istihdam → (İşten atılma korkusunun aşınması ve fabrika içi pazarlık gücünün işçiye kayması) → [B] Sanayi patronları ile enflasyondan ürken rantiyelerin siyasi ittifakı → (Bütçe açığı tabusu ve "iş dünyası güveni" şantajı) → [C] Politik iş çevrimi ve kemer sıkma dönüşü.
              </p>
              <Link
                to="/sokum/kur-01"
                className="inline-block font-mono text-vermilion hover:underline pt-1"
              >
                Kendi Kalecki Kartınızı Yazmak İçin Tıklayın →
              </Link>
            </div>
          )}
        </section>
      )}
    </div>
  );
};
