import type { BilingualText } from './i18n';

export type PauseStepId =
  | 'disclose_origin'
  | 'verify_living_body'
  | 'translate_without_erasure'
  | 'layered_human_authority';

export type SignalOriginType =
  | 'wearable'
  | 'clinic_tablet'
  | 'cloud_ai'
  | 'translation_draft';

export type OverrideDecisionType =
  | 'confirm_with_checks'
  | 'pause_escalate'
  | 'clinician_override';

export type AuthorityRoleType =
  | 'clinician'
  | 'chw'
  | 'elder_healer'
  | 'family_advocate';

export interface PauseStepDef {
  id: PauseStepId;
  order: 1 | 2 | 3 | 4;
  title: BilingualText;
  prompt: BilingualText;
  checkLabel: BilingualText;
  caveat: BilingualText;
}

export interface OverrideLogEntry {
  id: string;
  originType: SignalOriginType;
  originSourceLabel: string;
  caseSummary: string;
  vernacularPhrase: string;
  languageUsed: 'en' | 'zu';
  authorityRole: AuthorityRoleType;
  decision: OverrideDecisionType;
  overrideReason: string;
  completedSteps: PauseStepId[];
  createdAtIso: string;
}

export const PAUSE_PROTOCOL_STEPS: PauseStepDef[] = [
  {
    id: 'disclose_origin',
    order: 1,
    title: {
      en: 'Disclose Origin',
      zu: 'Veza Umsuka',
    },
    prompt: {
      en: 'State where this alert or suggestion came from before discussing it — wearable, clinic tablet, cloud AI model, or translated note — and flag missing local training data.',
      zu: 'Chaza ukuthi lesi sixwayiso noma isiphakamiso sivela kuphi — iwashi, ithebhulethi yeklinikhi, i-AI yasemafini, noma umbhalo ohunyushiwe — uphawule idatha yendawo engekho.',
    },
    checkLabel: {
      en: 'I disclosed the signal source and data origin to everyone in the room.',
      zu: 'Ngiveze umsuka wesixwayiso nendawo yedatha kubo bonke abakhona.',
    },
    caveat: {
      en: 'Most commercial models are trained on North American / European datasets with limited rural KZN or Zulu household context.',
      zu: 'Iningi lezinhlelo ze-AI liqeqeshwe ngedatha yaseMelika naseYurophu elingenalo ulwazi oluningi lwaseKZN noma emakhaya esiZulu.',
    },
  },
  {
    id: 'verify_living_body',
    order: 2,
    title: {
      en: 'Verify the Living Body',
      zu: 'Hlola Umzimba Ophilayo',
    },
    prompt: {
      en: 'Pause screen reading and look directly at the living person: breathing pace, pulse warmth, eyes, skin pallor, hydration, pain posture, and energy.',
      zu: 'Misa ukufunda isikrini ubheke ngqo umuntu ophilayo: ukuphefumula, ukushaya kwenhliziyo, amehlo, ibala lesikhumba, amanzi emzimbeni, ubuhlungu namandla.',
    },
    checkLabel: {
      en: 'Physical vital signs and living demeanor were checked directly by a human.',
      zu: 'Izimpawu zomzimba nokuziphatha komuntu ophilayo kuhlolwe ngqo ngumuntu.',
    },
    caveat: {
      en: 'A green screen never overrules a quiet, dizzy, feverish, or struggling patient.',
      zu: 'Isikrini esiluhlaza asikaze sinqobe isiguli esithule, esinesizunguzungu, esishisayo noma esihluphekayo.',
    },
  },
  {
    id: 'translate_without_erasure',
    order: 3,
    title: {
      en: 'Translate Without Erasure',
      zu: 'Humusha Ngaphandle Kokusula',
    },
    prompt: {
      en: 'Keep exact isiZulu, Sesotho/Sepedi, or family idioms intact alongside English notes. Never flatten bodily metaphors, spiritual distress, or ancestral context into rigid labels.',
      zu: 'Gcina amagama esiZulu, esiSotho/isiPedi noma izinkulumo zomndeni njengoba zinjalo eduze kwamanothi esiNgisi. Ungasuli umqondo wesiko noma womoya.',
    },
    checkLabel: {
      en: 'Original vernacular symptom words are preserved without losing nuance.',
      zu: 'Amagama okuqala ezimpawu ngolimi lwendabuko agciniwe ngaphandle kokulahlekelwa umqondo.',
    },
    caveat: {
      en: 'Word-for-word machine translation can turn respectful urgency into blunt or confusing advice.',
      zu: 'Ukuhumusha amagama ngamagama ngomshini kungashintsha ukuphuthuma okuhloniphekile kube yiseluleko esididayo.',
    },
  },
  {
    id: 'layered_human_authority',
    order: 4,
    title: {
      en: 'Layered Human Authority',
      zu: 'Igunya Lomuntu Elikhulekayo',
    },
    prompt: {
      en: 'Assign the final decision to accountable living people — nurse, clinician, CHW, elder/traditional healer, and patient family — and log whether the AI signal was confirmed, paused, or overridden.',
      zu: 'Nika isinqumo sokugcina abantu abaphilayo abanomthwalo — umhlengikazi, udokotela, isisebenzi sezempilo, umdala/inyanga, nomndeni — bese urekhoda isinqumo.',
    },
    checkLabel: {
      en: 'Named human authority owns the final call and the log entry is honest.',
      zu: 'Umuntu ongunobangela wegama unomthwalo wesinqumo sokugcina futhi irekhodi liyiqiniso.',
    },
    caveat: {
      en: 'AI offers pattern support; humans hold clinical, relational, and cultural accountability.',
      zu: 'I-AI inikeza ukwesekwa kwamaphethini; abantu baphethe umthwalo wezempilo, wobudlelwano nowamasiko.',
    },
  },
];

export const SIGNAL_ORIGIN_OPTIONS: {
  id: SignalOriginType;
  label: BilingualText;
  defaultGeography: BilingualText;
}[] = [
  {
    id: 'wearable',
    label: { en: 'Wearable / Watch Alert', zu: 'Iwashi / Idivayisi Egqokwayo' },
    defaultGeography: {
      en: 'Mostly US/EU fitness cohorts',
      zu: 'Ikakhulukazi idatha yezemidlalo yase-US/EU',
    },
  },
  {
    id: 'clinic_tablet',
    label: { en: 'Clinic Triage Tablet', zu: 'Ithebhulethi Yeklinikhi' },
    defaultGeography: {
      en: 'Mixed global pilot data · verify rural baseline',
      zu: 'Idatha ehlangene yomhlaba · hlola ezindaweni zasemakhaya',
    },
  },
  {
    id: 'cloud_ai',
    label: { en: 'Cloud AI Summary / Model', zu: 'Isifinyezo Se-AI Yasemafini' },
    defaultGeography: {
      en: 'Broad web corpus · low isiZulu clinical depth',
      zu: 'Idatha yewebhu ebanzi · ulwazi oluncane lwesiZulu sezempilo',
    },
  },
  {
    id: 'translation_draft',
    label: { en: 'Translated Intake Draft', zu: 'Umbhalo Ohunyushiwe Wokubhalisa' },
    defaultGeography: {
      en: 'Automated MT · check idiom & respect markers',
      zu: 'Ukuhumusha okuzenzakalelayo · hlola izaga nenhlonipho',
    },
  },
];

export const AUTHORITY_ROLE_OPTIONS: {
  id: AuthorityRoleType;
  label: BilingualText;
}[] = [
  { id: 'clinician', label: { en: 'Nurse / Clinician', zu: 'Umhlengikazi / Udokotela' } },
  { id: 'chw', label: { en: 'Community Health Worker', zu: 'Isisebenzi Sezempilo Sasekhaya' } },
  { id: 'elder_healer', label: { en: 'Elder / Traditional Healer', zu: 'Umdala / Isangoma noma Inyanga' } },
  { id: 'family_advocate', label: { en: 'Patient / Family Advocate', zu: 'Isiguli / Ummeli Womndeni' } },
];

export const OVERRIDE_DECISION_META: Record<
  OverrideDecisionType,
  {
    label: BilingualText;
    textClass: string;
    borderClass: string;
    bgClass: string;
  }
> = {
  confirm_with_checks: {
    label: { en: 'Confirmed After 4 Steps', zu: 'Kuqinisekisiwe Ngemuva Kwezinyathelo E-4' },
    textClass: 'text-[#C8FF00]',
    borderClass: 'border-[#C8FF00]/45',
    bgClass: 'bg-[#161A0D]',
  },
  pause_escalate: {
    label: { en: 'Paused & Escalated', zu: 'Kumisiwe Kwathunyelwa Phambili' },
    textClass: 'text-[#E5B94E]',
    borderClass: 'border-[#E5B94E]/50',
    bgClass: 'bg-[#1B150B]',
  },
  clinician_override: {
    label: { en: 'Clinician Override', zu: 'Ukuchithwa Ngudokotela/Umhlengikazi' },
    textClass: 'text-[#FF6B95]',
    borderClass: 'border-[#E0527A]/55',
    bgClass: 'bg-[#221116]',
  },
};

export const SEED_OVERRIDE_LOG: OverrideLogEntry[] = [
  {
    id: 'seed-override-1',
    originType: 'wearable',
    originSourceLabel: 'Wearable pulse spike alert (06:40)',
    caseSummary: 'Alert showed elevated resting heart rate; patient reported poor sleep from power outage and no chest pain.',
    vernacularPhrase: 'Inhliziyo ishaya ngokushesha nje kodwa angiphelelwa umoya.',
    languageUsed: 'zu',
    authorityRole: 'clinician',
    decision: 'clinician_override',
    overrideReason: 'Overrode urgent alert after manual radial pulse, BP, and calm breathing check were normal; scheduled routine hydration check.',
    completedSteps: [
      'disclose_origin',
      'verify_living_body',
      'translate_without_erasure',
      'layered_human_authority',
    ],
    createdAtIso: '2026-12-28T07:15:00.000Z',
  },
];
