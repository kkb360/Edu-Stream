import type {
  GlossaryCategory,
  GlossaryTerm,
  PromptBuilderOptions,
  StoryboardScene,
  VerificationCheckId,
  VerificationDecision,
  VerificationSummary,
} from '../types/livingBridge';
import {
  BASE_ANIMATION_PROMPT,
  STORYBOARD_SCENES,
  STORYBOARD_TOTAL_SECONDS,
  VERIFICATION_CHECKS,
} from './livingBridgeData';

export const BRIDGE_SCHEMA_LIMITS = {
  TITLE_MIN: 2,
  TITLE_MAX: 140,
  AI_SIGNAL_MIN: 5,
  AI_SIGNAL_MAX: 1200,
  OBSERVATION_MAX: 1200,
  LANGUAGE_NOTE_MAX: 600,
  TERM_PHRASE_MIN: 2,
  TERM_PHRASE_MAX: 160,
  TERM_MEANING_MIN: 5,
  TERM_MEANING_MAX: 600,
  TERM_MISSES_MAX: 600,
} as const;

export function generateBridgeDocId(prefix: string): string {
  const safePrefix = prefix.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 12) || 'br';
  const rand = Math.random().toString(36).slice(2, 8);
  return `${safePrefix}_${Date.now()}_${rand}`;
}

export function computeVerificationSummary(
  checkedIds: VerificationCheckId[],
  contextRiskFlag: boolean
): VerificationSummary {
  const uniqueChecked = new Set(checkedIds);
  const allIds = VERIFICATION_CHECKS.map((c) => c.id);
  const missingCheckIds = allIds.filter((id) => !uniqueChecked.has(id));
  const completedChecks = allIds.length - missingCheckIds.length;
  const recommendsPause = contextRiskFlag || missingCheckIds.length > 0;

  let guidanceLabel = 'All human checks complete — ready to decide together.';
  if (contextRiskFlag && missingCheckIds.length > 0) {
    guidanceLabel =
      'Context mismatch flagged and checks remain open — pause to consult before acting.';
  } else if (contextRiskFlag) {
    guidanceLabel =
      'Context mismatch flagged — pausing or overriding the AI signal is recommended.';
  } else if (missingCheckIds.length > 0) {
    guidanceLabel = `${missingCheckIds.length} human ${missingCheckIds.length === 1 ? 'check' : 'checks'} remaining before verifying.`;
  }

  return {
    completedChecks,
    totalChecks: allIds.length,
    missingCheckIds,
    recommendsPause,
    guidanceLabel,
  };
}

export function validateVerificationInput(params: {
  scenarioTitle: string;
  aiSignal: string;
  decision: VerificationDecision;
  humanObservation: string;
  checkedIds: VerificationCheckId[];
  contextRiskFlag: boolean;
}): { valid: boolean; error?: string } {
  const title = params.scenarioTitle.trim();
  const signal = params.aiSignal.trim();
  const obs = params.humanObservation.trim();

  if (title.length < BRIDGE_SCHEMA_LIMITS.TITLE_MIN) {
    return { valid: false, error: 'Add a short scenario title (at least 2 characters).' };
  }
  if (signal.length < BRIDGE_SCHEMA_LIMITS.AI_SIGNAL_MIN) {
    return { valid: false, error: 'Describe the AI signal or suggestion (at least 5 characters).' };
  }
  if (obs.length === 0) {
    return {
      valid: false,
      error: 'Record your living human observation before logging a decision.',
    };
  }
  if (
    params.decision === 'verify' &&
    params.checkedIds.length < VERIFICATION_CHECKS.length
  ) {
    return {
      valid: false,
      error:
        'Complete all 4 human discernment checks before verifying — or choose "Pause & Ask Elder".',
    };
  }
  if (params.decision === 'verify' && params.contextRiskFlag) {
    return {
      valid: false,
      error:
        'A context mismatch is flagged. Choose "Pause & Ask Elder" or "Override AI Signal" instead.',
    };
  }

  return { valid: true };
}

export function filterGlossaryTerms(
  terms: GlossaryTerm[],
  searchQuery: string,
  category: GlossaryCategory | 'all'
): GlossaryTerm[] {
  const q = searchQuery.trim().toLowerCase();
  return terms.filter((term) => {
    if (category !== 'all' && term.category !== category) return false;
    if (!q) return true;
    return (
      term.en.toLowerCase().includes(q) ||
      term.st.toLowerCase().includes(q) ||
      term.zu.toLowerCase().includes(q) ||
      term.meaning.toLowerCase().includes(q) ||
      term.aiMisses.toLowerCase().includes(q) ||
      term.category.toLowerCase().includes(q)
    );
  });
}

export function validateGlossaryTermInput(input: {
  en: string;
  st: string;
  zu: string;
  meaning: string;
  aiMisses: string;
}): { valid: boolean; error?: string } {
  const en = input.en.trim();
  const st = input.st.trim();
  const zu = input.zu.trim();
  const meaning = input.meaning.trim();

  if (en.length < BRIDGE_SCHEMA_LIMITS.TERM_PHRASE_MIN) {
    return { valid: false, error: 'Enter the English phrase (at least 2 characters).' };
  }
  if (st.length < 2 && zu.length < 2) {
    return {
      valid: false,
      error: 'Add at least one Sesotho/Sepedi or isiZulu translation to bridge languages.',
    };
  }
  if (meaning.length < BRIDGE_SCHEMA_LIMITS.TERM_MEANING_MIN) {
    return {
      valid: false,
      error: 'Describe the lived meaning clearly (at least 5 characters).',
    };
  }
  return { valid: true };
}

export function getActiveSceneForTime(
  currentSeconds: number,
  scenes: StoryboardScene[] = STORYBOARD_SCENES
): StoryboardScene {
  const clamped = Math.max(0, Math.min(currentSeconds, STORYBOARD_TOTAL_SECONDS));
  for (let i = scenes.length - 1; i >= 0; i--) {
    if (clamped >= scenes[i].startSec) {
      return scenes[i];
    }
  }
  return scenes[0];
}

export function formatStoryboardTime(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export function buildMasterPrompt(options: PromptBuilderOptions): string {
  const parts: string[] = [BASE_ANIMATION_PROMPT];

  if (options.lightingMood === 'star_white') {
    parts.push(
      'Set on a clean, luminous star-white minimalist stage' +
        (options.includeBotanicalFloor
          ? ' with subtle golden botanical filigree and glowing circuit-roots etched lightly across the floor.'
          : '.')
    );
  } else {
    parts.push(
      'Set on a deep midnight-indigo twilight stage illuminated by warm burnished gold rim light' +
        (options.includeBotanicalFloor
          ? ' with golden botanical filigree and fine circuit-roots glowing across the stone floor.'
          : '.')
    );
  }

  parts.push(
    options.includeEmbroidery
      ? 'In the center, a warm, expressive South African rural nurse in her early 30s with braided hair laced with subtle gold beads wears a crisp white tunic trimmed with delicate Ndebele geometric embroidery in matte gold and indigo, with a brass-accented stethoscope around her neck.'
      : 'In the center, a warm, expressive South African rural nurse in her early 30s with braided hair wears a clean white clinic tunic and a brass-accented stethoscope around her neck.'
  );

  parts.push(
    'Beside her sits a loving mother holding her small toddler wrapped in a soft terracotta-and-indigo woven blanket.'
  );

  if (options.crystalStance === 'confident_outsider') {
    parts.push(
      'Floating across from them is a translucent faceted cerulean crystal AI emissary displaying oversimplified holographic charts, northern-hemisphere silhouettes, and a spinning confidence gauge.'
    );
  } else if (options.crystalStance === 'pause_ring') {
    parts.push(
      'Luminous golden threads rise gently from the mother, child, and nurse to meet the soft blue hologram, forming a delicate geometric pause ring in mid-air before any decision is taken.'
    );
  } else {
    parts.push(
      'The crystal’s harsh blue glare softens into a warm, harmonious gold-and-cerulean glow, dissolving rigid charts into open listening wave rings that wait respectfully for living human judgment.'
    );
  }

  return parts.join(' ');
}
