export type TrackCode = 'KUR' | 'EDB' | 'EST' | 'SİN' | 'SİN-TR';

export type WizardMode = 'KUR' | 'EDB_EST' | 'SIN';

export type PhaseNumber = 1 | 2 | 3 | 4;

export type CurriculumRole = 'Temel' | 'Karşı-Ateş' | 'Çifte Gösterim';

export type CurriculumStatus = 'Bekliyor' | 'İşleniyor' | 'Mühürlendi';

export type EpistemicStatus =
  | 'Gösterildi'
  | 'Destekleniyor'
  | 'Olası'
  | 'Belirsiz'
  | 'Reddedildi';

export type RecallSharpness = 'Keskin' | 'Takıldı' | 'Tekrar Gerekli';

export type ThemeMode = 'darkroom' | 'monograph';

export interface CurriculumItem {
  id: string; // e.g., "kur-01", "sin-tr-01", or custom uuid
  code: string; // e.g., "KUR-01", "EDB-04", "EST-02", "SİN-TR-01"
  track: TrackCode;
  phase: PhaseNumber;
  phaseOrder: number;
  title: string;
  creator: string; // Author or Director
  year: string;
  extent: string; // Page count or runtime, e.g., "12 s." or "88 dk."
  areaTag: string;
  role: CurriculumRole;
  status: CurriculumStatus;
  focusNote?: string;
  isCustom?: boolean;
  createdAt: string;
}

export interface MethodCardDefinition {
  id: string; // "YNT-01" .. "YNT-10"
  number: number;
  title: string;
  shortDesc: string;
  trapWarning: string;
  controlQuestions: string[];
}

export interface CausalNode {
  id: string;
  code: string; // "A", "B", "C", "D"...
  label: string;
}

export interface CausalEdge {
  fromId: string;
  toId: string;
  mechanism: string; // Mandatory arrow label: Mekanizma / Kurumsal Filtre / Teşvik
}

export interface TheoryModePayload {
  standardExplanation: string;
  targetAnomaly: string;
  steelmanThesis: string;
  scopePeriod: string;
  scopeGeographyInstitution: string;
  scopeClassActor: string;
  fairRepresentationCheck: boolean;
  causalNodes: CausalNode[];
  causalEdges: CausalEdge[];
  openPremises: string;
  hiddenPremise: string;
  hiddenPremiseMandatory: 'Zorunlu' | 'Olası Varsayım' | '';
  selectedMethodCardIds: string[]; // Max 2
  methodCardNotes: Record<string, string>;
  empiricalAmmoCase: string;
  measurementCaveat: string;
  strongestCounterObjection: string;
  falsificationCriterion: string;
  epistemicStatus: EpistemicStatus;
}

export interface SyntaxPassageSlot {
  id: string;
  text: string;
  pageOrSection: string;
  rhythmNote: string;
  pasteUnlocked?: boolean;
}

export interface LiteraryModePayload {
  moralDeclarationVsMaterialBase: string;
  machereyUnsaidGap: string;
  technicalApparatus: string;
  microDissectionPage: string;
  microDissectionAnalysis: string;
  passages: SyntaxPassageSlot[]; // Up to 3
}

export interface TimecodeChip {
  id: string;
  formattedTimecode: string; // e.g., "00:22:00"
  rawSeconds: number;
  note: string;
}

export interface CinemaModePayload {
  scratchpadChips: TimecodeChip[];
  formalSpine: string;
  cameraBlockingFraming: string;
  cutAndDurationPressure: string;
  soundCounterpointHorsChamp: string;
  antiMelodramaEllipsis: string;
  labSceneTitle: string;
  labStartTime: string; // e.g., "00:22:00"
  labEndTime: string; // e.g., "00:25:10"
  muteCutCount: number;
  muteBlockingGeometry: string;
  blindAcousticInventory: string;
}

export interface TypedCrossLink {
  targetId: string; // Matches either a CurriculumItem.id or DissectionCard.id
  targetCode: string;
  targetTitle: string;
  targetTrack: TrackCode;
  bridgeNote: string;
}

export interface DissectionCard {
  id: string;
  curriculumId?: string;
  code: string; // e.g., "KUR-01"
  track: TrackCode;
  wizardMode: WizardMode;
  phase: PhaseNumber;
  title: string;
  creator: string;
  year: string;
  extent: string;
  areaTag: string;
  role: CurriculumRole;
  cardStatus: 'Taslak' | 'Mühürlendi';
  jokerOverrideApproved?: boolean;

  // Mode-specific payloads
  theoryData?: TheoryModePayload;
  literaryData?: LiteraryModePayload;
  cinemaData?: CinemaModePayload;

  // Dual Cross-Linking Guardrail
  somutlamaLink?: TypedCrossLink | null;
  karsiAtesLink?: TypedCrossLink | null;

  // 60-Second Sprezzatura Recall metadata
  recallSharpness?: RecallSharpness;
  lastReviewedAt?: string;
  reviewCount?: number;

  createdAt: string;
  updatedAt: string;
}

export interface SyntaxPassageRecord {
  id: string;
  cardId: string;
  cardCode: string;
  workTitle: string;
  creator: string;
  year: string;
  track: TrackCode;
  text: string;
  pageOrSection: string;
  rhythmNote: string;
  updatedAt: string;
}

export interface StandaloneScratchpad {
  id: string; // 'quick-darkroom' or custom film title key
  filmTitle: string;
  curriculumId?: string;
  chips: TimecodeChip[];
  updatedAt: string;
}

export interface VaultExportBundle {
  schemaVersion: number;
  exportedAt: string;
  app: 'MERCEK_SOKUM_ARSIVI';
  curriculum: CurriculumItem[];
  cards: DissectionCard[];
  syntaxPassages: SyntaxPassageRecord[];
  scratchpads: StandaloneScratchpad[];
}

export interface GitHubSyncConfig {
  token: string;
  ownerRepo: string; // e.g., "kullanici/mercek-veri"
  branch: string; // default "main"
  filePath: string; // default "vault/mercek-vault.json"
  lastSyncedAt?: string;
}
