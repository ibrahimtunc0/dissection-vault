import Dexie, { Table } from 'dexie';
import { SEED_CURRICULUM, getWizardModeForTrack } from '../data/seedCurriculum';
import {
  CurriculumItem,
  DissectionCard,
  StandaloneScratchpad,
  SyntaxPassageRecord,
  VaultExportBundle,
} from '../types/vault';

export class MercekVaultDB extends Dexie {
  curriculum!: Table<CurriculumItem, string>;
  cards!: Table<DissectionCard, string>;
  syntaxPassages!: Table<SyntaxPassageRecord, string>;
  scratchpads!: Table<StandaloneScratchpad, string>;

  constructor() {
    super('MercekSokumArsiviDB');
    this.version(1).stores({
      curriculum: 'id, code, track, phase, status, role, phaseOrder',
      cards: 'id, curriculumId, code, track, wizardMode, cardStatus, recallSharpness, updatedAt',
      syntaxPassages: 'id, cardId, cardCode, track, updatedAt',
      scratchpads: 'id, curriculumId, updatedAt',
    });
  }
}

export const db = new MercekVaultDB();

let seedPromise: Promise<void> | null = null;

export function ensureCurriculumSeeded(): Promise<void> {
  if (!seedPromise) {
    seedPromise = (async () => {
      const existingCount = await db.curriculum.count();
      if (existingCount === 0) {
        await db.curriculum.bulkPut(SEED_CURRICULUM);
        return;
      }
      // Backfill any newly added canonical seed items without overwriting user status changes
      const existingIds = new Set(await db.curriculum.toCollection().primaryKeys());
      const missing = SEED_CURRICULUM.filter((item) => !existingIds.has(item.id));
      if (missing.length > 0) {
        await db.curriculum.bulkPut(missing);
      }
    })();
  }
  return seedPromise;
}

export function createInitialCardFromCurriculum(item: CurriculumItem): DissectionCard {
  const wizardMode = getWizardModeForTrack(item.track);
  const now = new Date().toISOString();

  const base: DissectionCard = {
    id: `card-${item.id}`,
    curriculumId: item.id,
    code: item.code,
    track: item.track,
    wizardMode,
    phase: item.phase,
    title: item.title,
    creator: item.creator,
    year: item.year,
    extent: item.extent,
    areaTag: item.areaTag,
    role: item.role,
    cardStatus: 'Taslak',
    jokerOverrideApproved: false,
    somutlamaLink: null,
    karsiAtesLink: null,
    createdAt: now,
    updatedAt: now,
  };

  if (wizardMode === 'KUR') {
    base.theoryData = {
      standardExplanation: '',
      targetAnomaly: '',
      steelmanThesis: '',
      scopePeriod: '',
      scopeGeographyInstitution: '',
      scopeClassActor: '',
      fairRepresentationCheck: false,
      causalNodes: [
        { id: 'node-a', code: 'A', label: '' },
        { id: 'node-b', code: 'B', label: '' },
        { id: 'node-c', code: 'C', label: '' },
      ],
      causalEdges: [
        { fromId: 'node-a', toId: 'node-b', mechanism: '' },
        { fromId: 'node-b', toId: 'node-c', mechanism: '' },
      ],
      openPremises: '',
      hiddenPremise: '',
      hiddenPremiseMandatory: '',
      selectedMethodCardIds: [],
      methodCardNotes: {},
      empiricalAmmoCase: '',
      measurementCaveat: '',
      strongestCounterObjection: '',
      falsificationCriterion: '',
      epistemicStatus: 'Destekleniyor',
    };
  } else if (wizardMode === 'EDB_EST') {
    base.literaryData = {
      moralDeclarationVsMaterialBase: '',
      machereyUnsaidGap: '',
      technicalApparatus: '',
      microDissectionPage: '',
      microDissectionAnalysis: '',
      passages: [
        {
          id: 'slot-1',
          text: '',
          pageOrSection: '',
          rhythmNote: '',
          pasteUnlocked: false,
        },
      ],
    };
  } else {
    base.cinemaData = {
      scratchpadChips: [],
      formalSpine: '',
      cameraBlockingFraming: '',
      cutAndDurationPressure: '',
      soundCounterpointHorsChamp: '',
      antiMelodramaEllipsis: '',
      labSceneTitle: '',
      labStartTime: '00:20:00',
      labEndTime: '00:23:00',
      muteCutCount: 8,
      muteBlockingGeometry: '',
      blindAcousticInventory: '',
    };
  }

  return base;
}

export async function saveDissectionCard(card: DissectionCard): Promise<void> {
  const now = new Date().toISOString();
  const updatedCard: DissectionCard = {
    ...card,
    updatedAt: now,
  };

  await db.transaction('rw', db.cards, db.curriculum, db.syntaxPassages, async () => {
    await db.cards.put(updatedCard);

    if (updatedCard.curriculumId) {
      const nextStatus = updatedCard.cardStatus === 'Mühürlendi' ? 'Mühürlendi' : 'İşleniyor';
      await db.curriculum.update(updatedCard.curriculumId, { status: nextStatus });
    }

    // Sync syntax anthology passages if Mode B (EDB / EST)
    if (updatedCard.literaryData) {
      await db.syntaxPassages.where('cardId').equals(updatedCard.id).delete();
      const validPassages: SyntaxPassageRecord[] = updatedCard.literaryData.passages
        .filter((p) => p.text.trim().length > 0)
        .map((p) => ({
          id: `${updatedCard.id}-${p.id}`,
          cardId: updatedCard.id,
          cardCode: updatedCard.code,
          workTitle: updatedCard.title,
          creator: updatedCard.creator,
          year: updatedCard.year,
          track: updatedCard.track,
          text: p.text.trim(),
          pageOrSection: p.pageOrSection.trim(),
          rhythmNote: p.rhythmNote.trim(),
          updatedAt: now,
        }));

      if (validPassages.length > 0) {
        await db.syntaxPassages.bulkPut(validPassages);
      }
    }
  });
}

export async function deleteDissectionCard(cardId: string): Promise<void> {
  await db.transaction('rw', db.cards, db.curriculum, db.syntaxPassages, async () => {
    const existing = await db.cards.get(cardId);
    await db.cards.delete(cardId);
    await db.syntaxPassages.where('cardId').equals(cardId).delete();
    if (existing?.curriculumId) {
      await db.curriculum.update(existing.curriculumId, { status: 'Bekliyor' });
    }
  });
}

export function isOrphanCard(card: DissectionCard): boolean {
  const hasSomutlama = Boolean(card.somutlamaLink && card.somutlamaLink.targetId);
  const hasKarsiAtes = Boolean(card.karsiAtesLink && card.karsiAtesLink.targetId);
  return !hasSomutlama || !hasKarsiAtes;
}

export async function exportFullVaultBundle(): Promise<VaultExportBundle> {
  const [curriculum, cards, syntaxPassages, scratchpads] = await Promise.all([
    db.curriculum.toArray(),
    db.cards.toArray(),
    db.syntaxPassages.toArray(),
    db.scratchpads.toArray(),
  ]);

  return {
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    app: 'MERCEK_SOKUM_ARSIVI',
    curriculum,
    cards,
    syntaxPassages,
    scratchpads,
  };
}

export async function importFullVaultBundle(bundle: VaultExportBundle): Promise<{
  cardsCount: number;
  curriculumCount: number;
}> {
  if (!bundle || !Array.isArray(bundle.cards) || !Array.isArray(bundle.curriculum)) {
    throw new Error('Geçersiz arşiv paketi formatı.');
  }

  await db.transaction(
    'rw',
    db.curriculum,
    db.cards,
    db.syntaxPassages,
    db.scratchpads,
    async () => {
      if (bundle.curriculum.length > 0) {
        await db.curriculum.bulkPut(bundle.curriculum);
      }
      if (bundle.cards.length > 0) {
        await db.cards.bulkPut(bundle.cards);
      }
      if (Array.isArray(bundle.syntaxPassages) && bundle.syntaxPassages.length > 0) {
        await db.syntaxPassages.bulkPut(bundle.syntaxPassages);
      }
      if (Array.isArray(bundle.scratchpads) && bundle.scratchpads.length > 0) {
        await db.scratchpads.bulkPut(bundle.scratchpads);
      }
    }
  );

  await ensureCurriculumSeeded();

  return {
    cardsCount: bundle.cards.length,
    curriculumCount: bundle.curriculum.length,
  };
}
