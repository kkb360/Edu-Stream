export type BridgeLanguage = 'en' | 'st' | 'zu' | 'all';

export type VerificationDecision = 'verify' | 'pause_consult' | 'override';

export type VerificationCheckId =
  | 'living_observation'
  | 'context_fit'
  | 'language_nuance'
  | 'mutual_stewardship';

export interface VerificationCheckDefinition {
  id: VerificationCheckId;
  label: string;
  question: string;
  guidance: string;
  sourceQuote: string;
}

export interface VerificationScenario {
  id: string;
  title: string;
  domain: 'Infant Care' | 'Language & Translation' | 'Community Stewardship';
  aiSignal: string;
  aiConfidenceNote: string;
  humanContext: string;
  suggestedLanguageNote: string;
  warningFlag: string;
}

export interface VerificationRecord {
  id: string;
  ownerUid?: string;
  scenarioTitle: string;
  aiSignal: string;
  decision: VerificationDecision;
  checkedIds: VerificationCheckId[];
  humanObservation: string;
  languageNote: string;
  languageCode: Exclude<BridgeLanguage, 'all'>;
  contextRiskFlag: boolean;
  createdAtIso: string;
  syncedToCloud?: boolean;
}

export interface VerificationSummary {
  completedChecks: number;
  totalChecks: number;
  missingCheckIds: VerificationCheckId[];
  recommendsPause: boolean;
  guidanceLabel: string;
}

export type GlossaryCategory =
  | 'Epistemology'
  | 'Discernment'
  | 'Infant Care'
  | 'Governance';

export interface GlossaryTerm {
  id: string;
  ownerUid?: string;
  category: GlossaryCategory;
  en: string;
  st: string; // Sesotho / Sepedi
  zu: string; // isiZulu
  meaning: string;
  aiMisses: string;
  isBuiltIn?: boolean;
  createdAtIso?: string;
  syncedToCloud?: boolean;
}

export interface StoryboardScene {
  id: string;
  number: number;
  title: string;
  startSec: number;
  endSec: number;
  timingLabel: string;
  imageUrl: string;
  imageAlt: string;
  visualDirection: string;
  voiceover: {
    en: string;
    st: string;
    zu: string;
  };
  collaborationTakeaway: string;
}

export interface PromptBuilderOptions {
  includeEmbroidery: boolean;
  includeBotanicalFloor: boolean;
  crystalStance: 'confident_outsider' | 'pause_ring' | 'listening_harmony';
  lightingMood: 'star_white' | 'twilight_gold';
}

export interface InsightSection {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  points: {
    heading: string;
    body: string;
    quote?: string;
  }[];
}
