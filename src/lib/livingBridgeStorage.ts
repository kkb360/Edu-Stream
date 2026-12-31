import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  where,
} from 'firebase/firestore';
import type {
  BridgeLanguage,
  GlossaryCategory,
  GlossaryTerm,
  VerificationCheckId,
  VerificationDecision,
  VerificationRecord,
} from '../types/livingBridge';
import {
  db,
  handleFirestoreError,
  OperationType,
} from './googleAuth';
import {
  BRIDGE_SCHEMA_LIMITS,
  generateBridgeDocId,
} from './livingBridgeLogic';

const VERIFICATION_LOG_KEY = 'wachawi_living_verifications_v1';
const CUSTOM_TERMS_KEY = 'wachawi_bridge_terms_v1';

function trimToMax(value: string, max: number): string {
  return value.trim().slice(0, max);
}

// ---------- LocalStorage Persistence (Works for Guests & Instant Load) ----------

export function loadLocalVerifications(): VerificationRecord[] {
  try {
    const raw = window.localStorage.getItem(VERIFICATION_LOG_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as VerificationRecord[]) : [];
  } catch {
    return [];
  }
}

export function saveLocalVerifications(records: VerificationRecord[]): void {
  try {
    window.localStorage.setItem(
      VERIFICATION_LOG_KEY,
      JSON.stringify(records.slice(0, 60))
    );
  } catch {
    // Ignore storage quota errors
  }
}

export function loadLocalGlossaryTerms(): GlossaryTerm[] {
  try {
    const raw = window.localStorage.getItem(CUSTOM_TERMS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as GlossaryTerm[]) : [];
  } catch {
    return [];
  }
}

export function saveLocalGlossaryTerms(terms: GlossaryTerm[]): void {
  try {
    window.localStorage.setItem(
      CUSTOM_TERMS_KEY,
      JSON.stringify(terms.slice(0, 100))
    );
  } catch {
    // Ignore storage quota errors
  }
}

// ---------- Firestore Persistence (Verified Signed-In Users) ----------

export async function loadCloudVerifications(
  uid: string
): Promise<VerificationRecord[]> {
  const path = `users/${uid}/livingVerifications`;
  try {
    const q = query(
      collection(db, path),
      where('ownerUid', '==', uid),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data() as Record<string, unknown>;
        const ts = data.createdAt;
        const createdAtIso =
          ts instanceof Timestamp
            ? ts.toDate().toISOString()
            : new Date().toISOString();
        const checkedRaw = Array.isArray(data.checkedIds) ? data.checkedIds : [];
        return {
          id: d.id,
          ownerUid: String(data.ownerUid ?? uid),
          scenarioTitle: String(data.scenarioTitle ?? ''),
          aiSignal: String(data.aiSignal ?? ''),
          decision: (data.decision as VerificationDecision) || 'pause_consult',
          checkedIds: checkedRaw.filter(
            (v): v is VerificationCheckId =>
              v === 'living_observation' ||
              v === 'context_fit' ||
              v === 'language_nuance' ||
              v === 'mutual_stewardship'
          ),
          humanObservation: String(data.humanObservation ?? ''),
          languageNote: String(data.languageNote ?? ''),
          languageCode: (
            data.languageCode === 'st' || data.languageCode === 'zu'
              ? data.languageCode
              : 'en'
          ) as Exclude<BridgeLanguage, 'all'>,
          contextRiskFlag: Boolean(data.contextRiskFlag),
          createdAtIso,
          syncedToCloud: true,
        };
      })
      .sort((a, b) => b.createdAtIso.localeCompare(a.createdAtIso));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createCloudVerification(
  uid: string,
  input: {
    scenarioTitle: string;
    aiSignal: string;
    decision: VerificationDecision;
    checkedIds: VerificationCheckId[];
    humanObservation: string;
    languageNote: string;
    languageCode: Exclude<BridgeLanguage, 'all'>;
    contextRiskFlag: boolean;
  }
): Promise<VerificationRecord> {
  const recordId = generateBridgeDocId('lv');
  const path = `users/${uid}/livingVerifications/${recordId}`;

  const payload = {
    ownerUid: uid,
    scenarioTitle: trimToMax(input.scenarioTitle, BRIDGE_SCHEMA_LIMITS.TITLE_MAX),
    aiSignal: trimToMax(input.aiSignal, BRIDGE_SCHEMA_LIMITS.AI_SIGNAL_MAX),
    decision: input.decision,
    checkedIds: input.checkedIds.slice(0, 4),
    humanObservation: trimToMax(
      input.humanObservation,
      BRIDGE_SCHEMA_LIMITS.OBSERVATION_MAX
    ),
    languageNote: trimToMax(
      input.languageNote,
      BRIDGE_SCHEMA_LIMITS.LANGUAGE_NOTE_MAX
    ),
    languageCode: input.languageCode,
    contextRiskFlag: Boolean(input.contextRiskFlag),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'users', uid, 'livingVerifications', recordId), payload);
    return {
      id: recordId,
      ownerUid: uid,
      scenarioTitle: payload.scenarioTitle,
      aiSignal: payload.aiSignal,
      decision: payload.decision,
      checkedIds: payload.checkedIds,
      humanObservation: payload.humanObservation,
      languageNote: payload.languageNote,
      languageCode: payload.languageCode,
      contextRiskFlag: payload.contextRiskFlag,
      createdAtIso: new Date().toISOString(),
      syncedToCloud: true,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteCloudVerification(
  uid: string,
  recordId: string
): Promise<void> {
  const path = `users/${uid}/livingVerifications/${recordId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'livingVerifications', recordId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function loadCloudGlossaryTerms(): Promise<GlossaryTerm[]> {
  const path = 'bridgeTerms';
  try {
    const q = query(
      collection(db, path),
      where('category', 'in', [
        'Epistemology',
        'Discernment',
        'Infant Care',
        'Governance',
      ]),
      limit(60)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data() as Record<string, unknown>;
        const ts = data.createdAt;
        return {
          id: d.id,
          ownerUid: String(data.ownerUid ?? ''),
          category: (data.category as GlossaryCategory) || 'Discernment',
          en: String(data.en ?? ''),
          st: String(data.st ?? ''),
          zu: String(data.zu ?? ''),
          meaning: String(data.meaning ?? ''),
          aiMisses: String(data.aiMisses ?? ''),
          isBuiltIn: false,
          createdAtIso:
            ts instanceof Timestamp
              ? ts.toDate().toISOString()
              : new Date().toISOString(),
          syncedToCloud: true,
        };
      })
      .sort((a, b) =>
        (b.createdAtIso ?? '').localeCompare(a.createdAtIso ?? '')
      );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createCloudGlossaryTerm(
  uid: string,
  input: {
    category: GlossaryCategory;
    en: string;
    st: string;
    zu: string;
    meaning: string;
    aiMisses: string;
  }
): Promise<GlossaryTerm> {
  const termId = generateBridgeDocId('bt');
  const path = `bridgeTerms/${termId}`;

  const payload = {
    ownerUid: uid,
    category: input.category,
    en: trimToMax(input.en, BRIDGE_SCHEMA_LIMITS.TERM_PHRASE_MAX),
    st: trimToMax(input.st, BRIDGE_SCHEMA_LIMITS.TERM_PHRASE_MAX),
    zu: trimToMax(input.zu, BRIDGE_SCHEMA_LIMITS.TERM_PHRASE_MAX),
    meaning: trimToMax(input.meaning, BRIDGE_SCHEMA_LIMITS.TERM_MEANING_MAX),
    aiMisses: trimToMax(input.aiMisses, BRIDGE_SCHEMA_LIMITS.TERM_MISSES_MAX),
    createdAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'bridgeTerms', termId), payload);
    return {
      id: termId,
      ownerUid: uid,
      category: payload.category,
      en: payload.en,
      st: payload.st,
      zu: payload.zu,
      meaning: payload.meaning,
      aiMisses: payload.aiMisses,
      isBuiltIn: false,
      createdAtIso: new Date().toISOString(),
      syncedToCloud: true,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteCloudGlossaryTerm(termId: string): Promise<void> {
  const path = `bridgeTerms/${termId}`;
  try {
    await deleteDoc(doc(db, 'bridgeTerms', termId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
