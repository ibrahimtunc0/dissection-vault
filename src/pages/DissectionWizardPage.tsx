import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  Save,
  ShieldAlert,
  Stamp,
} from 'lucide-react';
import {
  createInitialCardFromCurriculum,
  db,
  saveDissectionCard,
} from '../db/vaultDb';
import { DissectionCard } from '../types/vault';
import {
  collectCardJokerViolations,
  JOKER_GUARDRAIL_MESSAGE,
} from '../utils/jokerLinter';
import { TheoryWizard } from '../components/wizards/TheoryWizard';
import { LiteraryAestheticWizard } from '../components/wizards/LiteraryAestheticWizard';
import { CinemaWizard } from '../components/wizards/CinemaWizard';
import { CrossLinkPanel } from '../components/wizards/CrossLinkPanel';

export const DissectionWizardPage: React.FC = () => {
  const { targetId } = useParams<{ targetId: string }>();
  const navigate = useNavigate();

  const [card, setCard] = useState<DissectionCard | null>(null);
  const [loading, setLoading] = useState(true);
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [lastSavedClock, setLastSavedClock] = useState<string>('');
  const [sealBanner, setSealBanner] = useState<string | null>(null);

  const initialLoadDone = useRef(false);
  const autosaveTimer = useRef<number | null>(null);

  useEffect(() => {
    let active = true;
    initialLoadDone.current = false;
    setLoading(true);

    (async () => {
      if (!targetId) {
        setLoading(false);
        return;
      }

      // targetId can be either a card.id ("card-kur-01") or curriculum.id ("kur-01")
      let foundCard =
        (await db.cards.get(targetId)) ??
        (await db.cards.get(`card-${targetId}`)) ??
        (await db.cards.where('curriculumId').equals(targetId).first());

      if (!foundCard) {
        const currItem = await db.curriculum.get(targetId);
        if (currItem) {
          foundCard = createInitialCardFromCurriculum(currItem);
          // Carry over any standalone quick scratchpad chips if present
          const scratch = await db.scratchpads.get(`scratch-${currItem.id}`);
          if (scratch && foundCard.cinemaData) {
            foundCard.cinemaData.scratchpadChips = scratch.chips;
          }
          await saveDissectionCard(foundCard);
        }
      }

      if (active) {
        setCard(foundCard ?? null);
        setLoading(false);
        setTimeout(() => {
          initialLoadDone.current = true;
        }, 50);
      }
    })();

    return () => {
      active = false;
    };
  }, [targetId]);

  // 1.5-second debounced autosave to Dexie IndexedDB
  useEffect(() => {
    if (!card || !initialLoadDone.current) return;

    setSaveState('saving');
    if (autosaveTimer.current) {
      window.clearTimeout(autosaveTimer.current);
    }

    autosaveTimer.current = window.setTimeout(async () => {
      await saveDissectionCard(card);
      setSaveState('saved');
      setLastSavedClock(
        new Date().toLocaleTimeString('tr-TR', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        })
      );
    }, 1500);

    return () => {
      if (autosaveTimer.current) {
        window.clearTimeout(autosaveTimer.current);
      }
    };
  }, [card]);

  // Collect all Joker Sıfat Yasağı violations for Mode B (EDB/EST) & Mode C (SİN/SİN-TR)
  const jokerViolations = useMemo(() => {
    if (!card || card.wizardMode === 'KUR') return [];
    if (card.literaryData) {
      const l = card.literaryData;
      return collectCardJokerViolations([
        l.moralDeclarationVsMaterialBase,
        l.machereyUnsaidGap,
        l.technicalApparatus,
        l.microDissectionAnalysis,
        ...l.passages.map((p) => p.rhythmNote),
      ]);
    }
    if (card.cinemaData) {
      const c = card.cinemaData;
      return collectCardJokerViolations([
        c.formalSpine,
        c.cameraBlockingFraming,
        c.cutAndDurationPressure,
        c.soundCounterpointHorsChamp,
        c.antiMelodramaEllipsis,
        c.muteBlockingGeometry,
        c.blindAcousticInventory,
      ]);
    }
    return [];
  }, [card]);

  const isBlockedByJoker =
    jokerViolations.length > 0 && !card?.jokerOverrideApproved;

  const handleManualDraftSave = async () => {
    if (!card) return;
    if (autosaveTimer.current) window.clearTimeout(autosaveTimer.current);
    await saveDissectionCard(card);
    setSaveState('saved');
    setLastSavedClock(
      new Date().toLocaleTimeString('tr-TR', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      })
    );
  };

  const handleSealCard = async () => {
    if (!card) return;
    if (isBlockedByJoker) {
      setSealBanner(
        `Mühürleme durduruldu: ${jokerViolations
          .map((v) => `"${v.matchedWord}"`)
          .join(', ')} tespit edildi. Lütfen joker sıfatları silin veya aşağıdan "Bilinçli İstisna" onayını işaretleyin.`
      );
      return;
    }

    if (autosaveTimer.current) window.clearTimeout(autosaveTimer.current);
    const sealed: DissectionCard = {
      ...card,
      cardStatus: 'Mühürlendi',
    };
    setCard(sealed);
    await saveDissectionCard(sealed);
    navigate(`/arsiv/${sealed.id}`);
  };

  if (loading) {
    return (
      <div className="p-8 font-mono text-xs text-ash">
        SÖKÜM PROTOKOLÜ YÜKLENİYOR...
      </div>
    );
  }

  if (!card) {
    return (
      <div className="p-8 space-y-4">
        <p className="font-mono text-sm text-vermilion">
          HEDEF ESER VEYA KART BULUNAMADI.
        </p>
        <Link
          to="/mufredat"
          className="inline-flex items-center gap-2 editorial-btn px-4 py-2 text-xs bg-elevated"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Müfredata Dön
        </Link>
      </div>
    );
  }

  const modeBadge =
    card.wizardMode === 'KUR'
      ? 'MOD A // KURAMSAL MEKANİZMA KARTI'
      : card.wizardMode === 'EDB_EST'
      ? 'MOD B // ÇİFT KENARLI EDEBİYAT & ESTETİK KARTI'
      : 'MOD C // SİNEMA & 20 DK SAHNE LABORATUVARI';

  return (
    <div className="flex-1 flex flex-col">
      {/* Sticky Top Protocol Bar */}
      <header className="sticky top-0 z-20 bg-elevated/95 backdrop-blur border-b border-hairline px-5 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="editorial-btn p-2 bg-canvas text-ash hover:text-ink shrink-0"
            title="Geri"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-semibold text-vermilion">
                [{card.code}]
              </span>
              <span className="swiss-label text-ash">{modeBadge}</span>
              <span
                className={`font-mono text-[10px] px-1.5 py-0.5 border ${
                  card.cardStatus === 'Mühürlendi'
                    ? 'border-celadon text-celadon'
                    : 'border-amber text-amber'
                }`}
              >
                {card.cardStatus.toLocaleUpperCase('tr-TR')}
              </span>
            </div>
            <h1 className="editorial-heading text-xl lg:text-2xl truncate mt-0.5">
              {card.title}{' '}
              <span className="text-ash font-sans text-xs font-normal">
                — {card.creator} ({card.year})
              </span>
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Autosave Telemetry */}
          <span className="font-mono text-[11px] text-ash mr-1">
            {saveState === 'saving'
              ? 'OTOMATİK KAYDEDİLİYOR...'
              : lastSavedClock
              ? `KAYDEDİLDİ · ${lastSavedClock}`
              : 'YEREL INDEXEDDB HAZIR'}
          </span>

          <Link
            to={`/arsiv/${card.id}`}
            className="editorial-btn bg-canvas hover:bg-subtle px-3 py-2 text-xs flex items-center gap-1.5 text-ink"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Monografi Görünümü</span>
          </Link>

          <button
            id="wizard-save-draft-btn"
            type="button"
            onClick={() => void handleManualDraftSave()}
            className="editorial-btn bg-canvas hover:bg-subtle px-3 py-2 text-xs flex items-center gap-1.5 text-ink"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Taslak Kaydet</span>
          </button>

          <button
            id="wizard-seal-card-btn"
            type="button"
            onClick={() => void handleSealCard()}
            className="editorial-btn bg-vermilion text-white border-vermilion hover:opacity-90 px-4 py-2 text-xs font-medium flex items-center gap-1.5"
          >
            <Stamp className="w-3.5 h-3.5" />
            <span>Kartı Mühürle</span>
          </button>
        </div>
      </header>

      {/* Main Dissection Canvas */}
      <div className="max-w-6xl w-full mx-auto px-5 lg:px-8 py-6 space-y-8">
        {/* Global Joker Sıfat Yasağı Summary & Override Bar */}
        {jokerViolations.length > 0 && (
          <div
            data-testid="wizard-joker-guardrail-banner"
            className="border border-vermilion bg-vermilion/10 p-4 space-y-2.5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-mono text-xs text-vermilion font-semibold">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>
                  JOKER SIFAT YASAĞI AKTİF ({jokerViolations.length} İHLAL):{' '}
                  {jokerViolations.map((v) => v.matchedWord).join(', ')}
                </span>
              </div>

              <button
                id="wizard-joker-override-btn"
                type="button"
                onClick={() => {
                  setSealBanner(null);
                  setCard((prev) =>
                    prev
                      ? {
                          ...prev,
                          jokerOverrideApproved: !prev.jokerOverrideApproved,
                        }
                      : prev
                  );
                }}
                className={`editorial-btn px-3 py-1 font-mono text-[11px] ${
                  card.jokerOverrideApproved
                    ? 'bg-amber text-black border-amber font-semibold'
                    : 'bg-canvas text-ink border-vermilion hover:bg-subtle'
                }`}
              >
                {card.jokerOverrideApproved
                  ? '✓ BİLİNÇLİ İSTİSNA ONAYLANDI'
                  : 'Bilinçli İstisna (Mühürlemeye İzin Ver)'}
              </button>
            </div>
            <p className="text-xs text-ink/90">{JOKER_GUARDRAIL_MESSAGE}</p>
          </div>
        )}

        {sealBanner && (
          <div className="border border-amber bg-amber/10 px-4 py-3 text-xs text-amber flex items-center gap-2 font-mono">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{sealBanner}</span>
          </div>
        )}

        {/* Mode-Specific Dissection Form */}
        {card.wizardMode === 'KUR' && card.theoryData && (
          <TheoryWizard
            data={card.theoryData}
            onChange={(theoryData) => setCard({ ...card, theoryData })}
          />
        )}

        {card.wizardMode === 'EDB_EST' && card.literaryData && (
          <LiteraryAestheticWizard
            data={card.literaryData}
            onChange={(literaryData) => setCard({ ...card, literaryData })}
          />
        )}

        {card.wizardMode === 'SIN' && card.cinemaData && (
          <CinemaWizard
            data={card.cinemaData}
            onChange={(cinemaData) => setCard({ ...card, cinemaData })}
          />
        )}

        {/* Dual Cross-Linking Section */}
        <CrossLinkPanel
          currentCard={card}
          onUpdateLinks={(somutlamaLink, karsiAtesLink) =>
            setCard({ ...card, somutlamaLink, karsiAtesLink })
          }
        />

        {/* Bottom Action Strip */}
        <div className="border-t border-hairline pt-5 pb-10 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-ash font-mono">
            <CheckCircle2 className="w-4 h-4 text-celadon" />
            <span>KAPALI KİTAP AKTİF GERİ ÇAĞIRMA PROTOKOLÜ // 1.5SN OTOMATİK KAYIT</span>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => void handleManualDraftSave()}
              className="editorial-btn bg-elevated hover:bg-subtle px-4 py-2 text-xs text-ink"
            >
              Taslak Olarak Bırak
            </button>
            <button
              id="wizard-bottom-seal-btn"
              type="button"
              onClick={() => void handleSealCard()}
              className="editorial-btn bg-vermilion text-white border-vermilion hover:opacity-90 px-5 py-2 text-xs font-medium"
            >
              Kartı Mühürle & Arşive Kaldır →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
