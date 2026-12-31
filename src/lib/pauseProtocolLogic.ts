import {
  PAUSE_PROTOCOL_STEPS,
  SEED_OVERRIDE_LOG,
  type AuthorityRoleType,
  type OverrideDecisionType,
  type OverrideLogEntry,
  type PauseStepId,
  type SignalOriginType,
} from './pauseProtocolData.ts';
import type { AppLanguage } from './i18n.tsx';

export const OVERRIDE_LOG_STORAGE_KEY = 'wachawi_pause_protocol_log_v1';

export const REQUIRED_STEP_ORDER: PauseStepId[] = [
  'disclose_origin',
  'verify_living_body',
  'translate_without_erasure',
  'layered_human_authority',
];

export interface OverrideDraftInput {
  originType: SignalOriginType;
  originSourceLabel: string;
  caseSummary: string;
  vernacularPhrase: string;
  languageUsed: AppLanguage;
  authorityRole: AuthorityRoleType;
  decision: OverrideDecisionType;
  overrideReason: string;
  completedSteps: PauseStepId[];
}

export function validateOverrideEntry(
  draft: OverrideDraftInput,
  lang: AppLanguage = 'en'
): string | null {
  if (draft.caseSummary.trim().length < 8) {
    return lang === 'zu'
      ? 'Bhala okungenani izinhlamvu eziyi-8 mayelana nesimo sesiguli noma isixwayiso.'
      : 'Enter at least 8 characters describing the case or AI alert.';
  }
  if (draft.overrideReason.trim().length < 6) {
    return lang === 'zu'
      ? 'Bhala isizathu esifushane sesinqumo sakho (izinhlamvu eziyi-6 noma ngaphezulu).'
      : 'Add a short reason for your decision (at least 6 characters).';
  }
  if (
    draft.decision === 'confirm_with_checks' &&
    !REQUIRED_STEP_ORDER.every((id) => draft.completedSteps.includes(id))
  ) {
    return lang === 'zu'
      ? 'Qeda zonke izinyathelo ezi-4 ngaphambi kokuqinisekisa uphawu lwe-AI.'
      : 'Complete all 4 Pause Protocol checks before confirming an AI signal.';
  }
  return null;
}

export function getProtocolCompletionCount(completedSteps: PauseStepId[]): number {
  const unique = new Set(completedSteps);
  return REQUIRED_STEP_ORDER.filter((id) => unique.has(id)).length;
}

export function loadOverrideLog(): OverrideLogEntry[] {
  if (typeof window === 'undefined') return SEED_OVERRIDE_LOG;
  try {
    const raw = window.localStorage.getItem(OVERRIDE_LOG_STORAGE_KEY);
    if (!raw) return SEED_OVERRIDE_LOG;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return SEED_OVERRIDE_LOG;
    return parsed as OverrideLogEntry[];
  } catch {
    return SEED_OVERRIDE_LOG;
  }
}

export function saveOverrideLog(entries: OverrideLogEntry[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      OVERRIDE_LOG_STORAGE_KEY,
      JSON.stringify(entries.slice(0, 50))
    );
  } catch {
    // keep working in memory if storage quota is full
  }
}

export function formatOverrideLogSummary(
  entries: OverrideLogEntry[],
  lang: AppLanguage = 'en'
): string {
  const header =
    lang === 'zu'
      ? 'WACHAWI — Irekhodi Lezinyathelo Ezi-4 Zokuma (Clinician Override Log)'
      : 'WACHAWI — 4-Step Pause Protocol & Clinician-Override Log';
  if (entries.length === 0) {
    return `${header}\n${lang === 'zu' ? 'Akukho okurekhodiwe okwamanje.' : 'No entries recorded yet.'}`;
  }
  const lines = entries.slice(0, 15).map((entry, idx) => {
    const stepCount = getProtocolCompletionCount(entry.completedSteps);
    const vern = entry.vernacularPhrase
      ? ` | Idiom: "${entry.vernacularPhrase}"`
      : '';
    return `${idx + 1}. [${entry.decision}] ${entry.originSourceLabel} (${stepCount}/${PAUSE_PROTOCOL_STEPS.length} steps) — ${entry.overrideReason}${vern}`;
  });
  return [header, ...lines].join('\n');
}
