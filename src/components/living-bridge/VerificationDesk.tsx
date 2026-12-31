import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Hand,
  PauseCircle,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import type {
  BridgeLanguage,
  VerificationCheckId,
  VerificationDecision,
  VerificationRecord,
  VerificationScenario,
} from '../../types/livingBridge';
import {
  SEED_SCENARIOS,
  VERIFICATION_CHECKS,
} from '../../lib/livingBridgeData';
import {
  BRIDGE_SCHEMA_LIMITS,
  computeVerificationSummary,
  validateVerificationInput,
} from '../../lib/livingBridgeLogic';

import { UI_COPY, useAppLanguage } from '../../lib/i18n';
import type { SignalOriginType } from '../../lib/pauseProtocolData';

interface VerificationDeskProps {
  records: VerificationRecord[];
  isSignedIn: boolean;
  initialScenarioId?: string;
  onSaveRecord: (input: {
    scenarioTitle: string;
    aiSignal: string;
    decision: VerificationDecision;
    checkedIds: VerificationCheckId[];
    humanObservation: string;
    languageNote: string;
    languageCode: Exclude<BridgeLanguage, 'all'>;
    contextRiskFlag: boolean;
  }) => Promise<void>;
  onDeleteRecord: (id: string) => Promise<void>;
  onOpenPauseProtocol?: (
    originType: SignalOriginType,
    sourceLabel: string
  ) => void;
}

const DECISION_META: Record<
  VerificationDecision,
  {
    label: string;
    textClass: string;
    borderClass: string;
    bgClass: string;
    icon: React.ComponentType<{ className?: string }>;
  }
> = {
  verify: {
    label: 'Verified Together',
    textClass: 'text-[#C8FF00]',
    borderClass: 'border-[#C8FF00]/35',
    bgClass: 'bg-[#C8FF00]/10',
    icon: CheckCircle2,
  },
  pause_consult: {
    label: 'Paused · Ask Elder / Clinic',
    textClass: 'text-[#E5B94E]',
    borderClass: 'border-[#E5B94E]/40',
    bgClass: 'bg-[#E5B94E]/10',
    icon: PauseCircle,
  },
  override: {
    label: 'Human Overrode AI',
    textClass: 'text-[#FF4DA6]',
    borderClass: 'border-[#FF4DA6]/40',
    bgClass: 'bg-[#FF4DA6]/10',
    icon: ShieldAlert,
  },
};

const LANG_LABELS: Record<Exclude<BridgeLanguage, 'all'>, string> = {
  en: 'English',
  st: 'Sesotho / Sepedi',
  zu: 'isiZulu',
};

const CHECK_ZU: Record<
  VerificationCheckId,
  { label: string; question: string }
> = {
  living_observation: {
    label: 'Ukubona Okuphilayo',
    question: 'Umbhekile ngqo umuntu ophilayo nesimo sakhe sangempela?',
  },
  context_fit: {
    label: 'Isimo Nomzimba Wendawo',
    question: 'Ingabe lesi seluleko sihambisana nokudla, amanzi nenhlanzeko yasekhaya?',
  },
  language_nuance: {
    label: 'Ulimi Nomqondo Walo',
    question: 'Ingabe ukuhumusha ngesiNgisi kususe umqondo obalulekile?',
  },
  mutual_stewardship: {
    label: 'Ukubambisana Nokuphepha',
    question: 'Ingabe lesi sinqumo sihlonipha amasiko omabili sihlole nokuphepha?',
  },
};

export const VerificationDesk: React.FC<VerificationDeskProps> = ({
  records,
  isSignedIn,
  initialScenarioId,
  onSaveRecord,
  onDeleteRecord,
  onOpenPauseProtocol,
}) => {
  const { lang, setLang, t } = useAppLanguage();
  const isZu = lang === 'zu';
  const initialScenario =
    (initialScenarioId
      ? SEED_SCENARIOS.find((s) => s.id === initialScenarioId)
      : undefined) ?? SEED_SCENARIOS[0];
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>(
    initialScenario.id
  );
  const [scenarioTitle, setScenarioTitle] = useState(initialScenario.title);
  const [aiSignal, setAiSignal] = useState(initialScenario.aiSignal);
  const [humanObservation, setHumanObservation] = useState(
    initialScenario.humanContext
  );
  const [languageNote, setLanguageNote] = useState(
    initialScenario.suggestedLanguageNote
  );
  const [languageCode, setLanguageCode] = useState<Exclude<BridgeLanguage, 'all'>>(
    lang === 'zu' ? 'zu' : 'en'
  );
  const [checkedIds, setCheckedIds] = useState<VerificationCheckId[]>([
    'living_observation',
  ]);
  const [contextRiskFlag, setContextRiskFlag] = useState(
    initialScenario.id === 'infant-care-triage'
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setLanguageCode(lang === 'zu' ? 'zu' : 'en');
  }, [lang]);

  useEffect(() => {
    if (!initialScenarioId) return;
    const match = SEED_SCENARIOS.find((s) => s.id === initialScenarioId);
    if (!match) return;
    setSelectedScenarioId(match.id);
    setScenarioTitle(match.title);
    setAiSignal(match.aiSignal);
    setHumanObservation(match.humanContext);
    setLanguageNote(match.suggestedLanguageNote);
    setCheckedIds(['living_observation']);
    setContextRiskFlag(match.id === 'infant-care-triage');
    setFormError(null);
  }, [initialScenarioId]);

  const activeScenario: VerificationScenario | undefined = useMemo(
    () => SEED_SCENARIOS.find((s) => s.id === selectedScenarioId),
    [selectedScenarioId]
  );

  const summary = useMemo(
    () => computeVerificationSummary(checkedIds, contextRiskFlag),
    [checkedIds, contextRiskFlag]
  );

  const loadScenario = (scenario: VerificationScenario) => {
    setSelectedScenarioId(scenario.id);
    setScenarioTitle(scenario.title);
    setAiSignal(scenario.aiSignal);
    setHumanObservation(scenario.humanContext);
    setLanguageNote(scenario.suggestedLanguageNote);
    setCheckedIds(['living_observation']);
    setContextRiskFlag(scenario.id === 'infant-care-triage');
    setFormError(null);
  };

  const handleStartCustom = () => {
    setSelectedScenarioId('custom');
    setScenarioTitle('');
    setAiSignal('');
    setHumanObservation('');
    setLanguageNote('');
    setCheckedIds([]);
    setContextRiskFlag(false);
    setFormError(null);
  };

  const toggleCheck = (id: VerificationCheckId) => {
    setFormError(null);
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleDecision = async (decision: VerificationDecision) => {
    setFormError(null);
    const validation = validateVerificationInput({
      scenarioTitle,
      aiSignal,
      decision,
      humanObservation,
      checkedIds,
      contextRiskFlag,
    });
    if (!validation.valid) {
      setFormError(validation.error ?? 'Check your entries and try again.');
      return;
    }

    setIsSubmitting(true);
    try {
      await onSaveRecord({
        scenarioTitle: scenarioTitle.trim(),
        aiSignal: aiSignal.trim(),
        decision,
        checkedIds,
        humanObservation: humanObservation.trim(),
        languageNote: languageNote.trim(),
        languageCode,
        contextRiskFlag,
      });
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : 'Unable to save this verification decision.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Scenario Selector Bar */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-[#F4EFE6]">
              {isZu
                ? 'Itafula Lokuhlola Emngceleni (Pause-at-the-Threshold)'
                : 'Pause-at-the-Threshold Review Desk'}
            </h2>
            <p className="text-xs text-stone-400 mt-0.5">
              {isZu
                ? 'Qhathanisa uphawu lwe-AI nokubonwe ngumuntu ophilayo ngaphambi kokuthatha isinqumo.'
                : 'Compare an AI signal against living human observation before deciding together.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <div
              role="group"
              aria-label={t(UI_COPY.nav.languageAria)}
              className="inline-flex items-center p-0.5 rounded-lg bg-[#0C0907] border border-[#D6A964]/25"
            >
              <button
                type="button"
                onClick={() => setLang('en')}
                aria-pressed={lang === 'en'}
                className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors cursor-pointer ${
                  lang === 'en'
                    ? 'bg-[#5EDCE6]/20 text-[#9CF2F8]'
                    : 'text-stone-400 hover:text-white'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang('zu')}
                aria-pressed={lang === 'zu'}
                className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors cursor-pointer ${
                  lang === 'zu'
                    ? 'bg-[#D6A964]/25 text-[#F6DDB0]'
                    : 'text-stone-400 hover:text-white'
                }`}
              >
                isiZulu
              </button>
            </div>
            {onOpenPauseProtocol && (
              <button
                type="button"
                onClick={() => onOpenPauseProtocol('clinic_tablet', scenarioTitle)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#D6A964] hover:brightness-110 text-[#0C0907] text-xs font-bold whitespace-nowrap cursor-pointer"
              >
                <PauseCircle className="w-3.5 h-3.5" />
                <span>{t(UI_COPY.planner.pauseProtocolCta)}</span>
              </button>
            )}
            <span className="text-xs text-stone-400">
              {isSignedIn
                ? isZu
                  ? 'Kuvumelanisiwe ne-akhawunti'
                  : 'Synced to your account'
                : isZu
                  ? 'Kugcinwe kule divayisi'
                  : 'Saved on this device'}
            </span>
          </div>
        </div>

        <div
          role="tablist"
          aria-label="Choose verification scenario"
          className="flex flex-wrap items-center gap-2"
        >
          {SEED_SCENARIOS.map((scenario) => {
            const active = selectedScenarioId === scenario.id;
            return (
              <button
                key={scenario.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => loadScenario(scenario)}
                className={`px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#D6A964]/18 border-[#D6A964]/65 text-[#F7DC94]'
                    : 'bg-[#14100C] border-white/10 text-stone-300 hover:border-[#D6A964]/35 hover:text-[#F4EFE6]'
                }`}
              >
                {scenario.title}
              </button>
            );
          })}
          <button
            type="button"
            role="tab"
            aria-selected={selectedScenarioId === 'custom'}
            onClick={handleStartCustom}
            className={`px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              selectedScenarioId === 'custom'
                ? 'bg-[#5EDCE6]/18 border-[#5EDCE6]/60 text-[#9CF2F8]'
                : 'bg-[#14100C] border-white/10 text-stone-300 hover:border-[#5EDCE6]/40 hover:text-[#F4EFE6]'
            }`}
          >
            New Custom Check
          </button>
        </div>
      </section>

      {/* Two-Column Human vs. AI Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: AI Signal + Human Living Inputs */}
        <section className="lg:col-span-7 bg-[#14100C] border border-[#D6A964]/20 rounded-xl p-6 space-y-5">
          <div className="space-y-1.5">
            <label
              htmlFor="lv-scenario-title"
              className="block text-xs font-semibold text-stone-200"
            >
              {isZu ? 'Isihloko Sesimo' : 'Scenario Title'}
            </label>
            <input
              id="lv-scenario-title"
              type="text"
              maxLength={BRIDGE_SCHEMA_LIMITS.TITLE_MAX}
              value={scenarioTitle}
              onChange={(e) => setScenarioTitle(e.target.value)}
              placeholder={
                isZu
                  ? 'Isb., Ukuhlolwa eklinikhi komkhuhlane wengane'
                  : 'e.g., Clinic intake check for toddler fever'
              }
              className="w-full h-10 px-3.5 rounded-lg bg-[#0C0907] border border-white/15 focus:border-[#D6A964] text-sm text-[#F4EFE6] placeholder-stone-500 focus:outline-none transition-colors"
            />
          </div>

          {/* Outsider AI Signal Box */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="lv-ai-signal"
                className="text-xs font-semibold text-[#5EDCE6]"
              >
                {isZu
                  ? 'Uphawu lwe-AI (Isiphakamiso — Hhayi Umyalo)'
                  : 'AI Signal (Offer — Not a Command)'}
              </label>
              {activeScenario && (
                <span className="text-[11px] text-stone-500">
                  {activeScenario.domain}
                </span>
              )}
            </div>
            <textarea
              id="lv-ai-signal"
              rows={3}
              maxLength={BRIDGE_SCHEMA_LIMITS.AI_SIGNAL_MAX}
              value={aiSignal}
              onChange={(e) => setAiSignal(e.target.value)}
              placeholder={
                isZu
                  ? 'Bhala noma unamathisele okushiwo yi-AI...'
                  : 'Paste or describe what the AI recommended...'
              }
              className="w-full p-3.5 rounded-lg bg-[#0B1114] border border-[#5EDCE6]/30 focus:border-[#5EDCE6] text-sm text-[#F4EFE6] placeholder-stone-500 leading-relaxed focus:outline-none transition-colors"
            />
            {activeScenario && (
              <p className="text-[11px] text-stone-400">
                {isZu ? 'Umongo wedatha:' : 'Data context:'}{' '}
                {activeScenario.aiConfidenceNote}
              </p>
            )}
          </div>

          {/* Living Human Observation */}
          <div className="space-y-1.5">
            <label
              htmlFor="lv-human-observation"
              className="block text-xs font-semibold text-[#E5B94E]"
            >
              {isZu
                ? 'Ukubona Komuntu Ophilayo (Okubonayo Nokuzwayo)'
                : 'Living Human Observation (What You See & Hear)'}
            </label>
            <textarea
              id="lv-human-observation"
              rows={3}
              maxLength={BRIDGE_SCHEMA_LIMITS.OBSERVATION_MAX}
              value={humanObservation}
              onChange={(e) => setHumanObservation(e.target.value)}
              placeholder={
                isZu
                  ? 'Chaza umuntu ophilayo, izimpawu zomzimba, ukudla, inhlanzeko noma isimo sasekhaya...'
                  : 'Describe the living person, physical signs, diet, hygiene, or household reality...'
              }
              className="w-full p-3.5 rounded-lg bg-[#1A140D] border border-[#D6A964]/35 focus:border-[#D6A964] text-sm text-[#F4EFE6] placeholder-stone-500 leading-relaxed focus:outline-none transition-colors"
            />
          </div>

          {/* Vernacular / Lost-in-Translation Note */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
            <div className="sm:col-span-4 space-y-1.5">
              <label
                htmlFor="lv-lang-code"
                className="block text-xs font-semibold text-stone-200"
              >
                {isZu ? 'Ulimi Lokuqala' : 'Original Language'}
              </label>
              <select
                id="lv-lang-code"
                value={languageCode}
                onChange={(e) =>
                  setLanguageCode(
                    e.target.value as Exclude<BridgeLanguage, 'all'>
                  )
                }
                className="w-full h-10 px-3 rounded-lg bg-[#0C0907] border border-white/15 focus:border-[#D6A964] text-xs text-[#F4EFE6] cursor-pointer"
              >
                <option value="en">English</option>
                <option value="st">Sesotho / Sepedi</option>
                <option value="zu">isiZulu</option>
              </select>
            </div>
            <div className="sm:col-span-8 space-y-1.5">
              <label
                htmlFor="lv-lang-note"
                className="block text-xs font-semibold text-stone-200"
              >
                {isZu
                  ? 'Amagama Angempela / Umqondo (Okungokuzikhethela)'
                  : 'Exact Phrase / Nuance Note (Optional)'}
              </label>
              <input
                id="lv-lang-note"
                type="text"
                maxLength={BRIDGE_SCHEMA_LIMITS.LANGUAGE_NOTE_MAX}
                value={languageNote}
                onChange={(e) => setLanguageNote(e.target.value)}
                placeholder={
                  isZu
                    ? 'Gcina amagama esiZulu/esiSotho uma isiNgisi singanele...'
                    : 'Keep vernacular words intact when English feels incomplete...'
                }
                className="w-full h-10 px-3.5 rounded-lg bg-[#0C0907] border border-white/15 focus:border-[#D6A964] text-sm text-[#F4EFE6] placeholder-stone-500 focus:outline-none transition-colors"
              />
            </div>
          </div>

          {/* Context Mismatch Toggle */}
          <label className="flex items-start gap-3 p-3.5 rounded-lg bg-[#0C0907] border border-white/10 hover:border-[#E0527A]/45 transition-colors cursor-pointer">
            <input
              type="checkbox"
              checked={contextRiskFlag}
              onChange={(e) => {
                setContextRiskFlag(e.target.checked);
                setFormError(null);
              }}
              className="mt-0.5 w-4 h-4 accent-[#E0527A] cursor-pointer"
            />
            <span className="text-xs leading-relaxed text-stone-300">
              <span className="font-semibold text-[#F4EFE6]">
                {isZu
                  ? 'Phawula ukungezwani nesimo sendawo'
                  : 'Flag local context mismatch'}
              </span>
              <span className="block text-stone-400 mt-0.5">
                {isZu
                  ? 'Khetha lokhu uma i-AI inganaki indawo, izimpawu eziphuthumayo, inhlanzeko noma izithako ezingadalulwanga.'
                  : 'Check this if the AI answer ignores local environment, urgent physical signs, hygiene, or undisclosed ingredients.'}
              </span>
            </span>
          </label>

          {activeScenario?.warningFlag && contextRiskFlag && (
            <div className="flex items-start gap-2.5 p-3.5 rounded-lg bg-[#E0527A]/12 border border-[#E0527A]/40 text-xs text-pink-100 leading-relaxed">
              <AlertTriangle className="w-4 h-4 text-[#E0527A] shrink-0 mt-0.5" />
              <span>{activeScenario.warningFlag}</span>
            </div>
          )}
        </section>

        {/* Right: 4-Point Human Discernment Checklist & Decision Actions */}
        <section className="lg:col-span-5 bg-[#14100C] border border-[#D6A964]/20 rounded-xl p-6 space-y-5">
          <div className="flex items-start justify-between gap-3 pb-4 border-b border-white/10">
            <div>
              <h3 className="font-display text-base font-bold text-[#F4EFE6]">
                {isZu
                  ? 'Izinyathelo Zokubhekisisa Komuntu'
                  : 'Human Discernment Checks'}
              </h3>
              <p className="text-xs text-stone-400 mt-1 leading-relaxed">
                {summary.guidanceLabel}
              </p>
            </div>
            <span className="font-mono tabular-nums text-sm font-semibold text-[#D6A964] whitespace-nowrap shrink-0">
              {summary.completedChecks} / {summary.totalChecks}
            </span>
          </div>

          <div className="space-y-3">
            {VERIFICATION_CHECKS.map((check) => {
              const checked = checkedIds.includes(check.id);
              return (
                <label
                  key={check.id}
                  className={`block p-3.5 rounded-lg border transition-colors cursor-pointer ${
                    checked
                      ? 'bg-[#D6A964]/12 border-[#D6A964]/50'
                      : 'bg-[#0C0907] border-white/10 hover:border-white/25'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleCheck(check.id)}
                      className="mt-0.5 w-4 h-4 accent-[#D6A964] shrink-0 cursor-pointer"
                    />
                    <div className="space-y-1 min-w-0">
                      <span className="block text-xs font-semibold text-[#F4EFE6]">
                        {isZu ? CHECK_ZU[check.id].label : check.label}
                      </span>
                      <span className="block text-xs text-stone-300 leading-relaxed">
                        {isZu ? CHECK_ZU[check.id].question : check.question}
                      </span>
                      <span className="block text-[11px] italic text-stone-400 pt-0.5">
                        {check.sourceQuote}
                      </span>
                    </div>
                  </div>
                </label>
              );
            })}
          </div>

          {formError && (
            <div
              role="alert"
              className="p-3 rounded-lg bg-[#E0527A]/14 border border-[#E0527A]/45 text-xs text-pink-100 leading-relaxed"
            >
              {formError}
            </div>
          )}

          {/* Decision Buttons */}
          <div className="space-y-2.5 pt-2">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => void handleDecision('pause_consult')}
              className="w-full h-11 px-4 rounded-lg bg-[#D6A964] hover:brightness-110 text-[#0C0907] text-xs font-bold tracking-wide inline-flex items-center justify-center gap-2 transition-all disabled:opacity-60 whitespace-nowrap cursor-pointer"
            >
              <PauseCircle className="w-4 h-4" />
              <span>
                {isZu
                  ? 'Misa & Buza Umdala / Iklinikhi'
                  : 'Pause & Ask Elder / Clinic'}
              </span>
            </button>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => void handleDecision('verify')}
                className="h-10 px-3 rounded-lg bg-[#161B0D] hover:bg-[#222B14] border border-[#C8FF00]/45 text-[#E8FF99] text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors disabled:opacity-60 whitespace-nowrap cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{isZu ? 'Qinisekisa & Qhubeka' : 'Verify & Proceed'}</span>
              </button>

              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => void handleDecision('override')}
                className="h-10 px-3 rounded-lg bg-[#24101A] hover:bg-[#331624] border border-[#E0527A]/50 text-pink-100 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors disabled:opacity-60 whitespace-nowrap cursor-pointer"
              >
                <Hand className="w-3.5 h-3.5" />
                <span>{isZu ? 'Chitha Uphawu lwe-AI' : 'Override AI Signal'}</span>
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* Auditable Living Verification Log */}
      <section className="space-y-4 pt-2">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-white/10 pb-3">
          <div>
            <h3 className="font-display text-base font-bold text-[#F4EFE6]">
              {isZu ? 'Irekhodi Lokuhlola Okuphilayo' : 'Living Verification Log'}
            </h3>
            <p className="text-xs text-stone-400 mt-0.5">
              {isZu
                ? 'Umlando wezinqumo zabantu ezichitha, ezimisa noma eziqinisekisa izimpawu ze-AI'
                : 'History of human decisions overriding, pausing, or confirming AI signals'}
            </p>
          </div>
          <span className="font-mono tabular-nums text-xs text-stone-400">
            {records.length}{' '}
            {isZu
              ? 'amarekhodi'
              : records.length === 1
                ? 'record'
                : 'records'}
          </span>
        </div>

        {records.length === 0 ? (
          <div className="rounded-xl bg-[#14100C] border border-dashed border-white/15 px-6 py-10 text-center space-y-1.5">
            <p className="text-sm font-semibold text-[#F4EFE6]">
              {isZu ? 'Azikho izinqumo ezirekhodiwe okwamanje' : 'No decisions logged yet'}
            </p>
            <p className="text-xs text-stone-400">
              {isZu
                ? 'Hlola isimo ngenhla bese ukhetha uMisa, Qinisekisa noma Chitha ukwakha irekhodi lakho.'
                : 'Review a scenario above and choose Pause, Verify, or Override to build your human–AI decision trail.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {records.map((rec) => {
              const meta = DECISION_META[rec.decision];
              const DecisionIcon = meta.icon;
              const decisionLabelZu =
                rec.decision === 'verify'
                  ? 'Kuqinisekisiwe Ndawonye'
                  : rec.decision === 'override'
                    ? 'Umuntu Uchithe I-AI'
                    : 'Kumisiwe · Buza Umdala / Iklinikhi';
              const dateText = new Date(rec.createdAtIso).toLocaleString([], {
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              });
              return (
                <article
                  key={rec.id}
                  className="bg-[#14100C] border border-white/10 rounded-xl p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span
                            className={`inline-flex items-center gap-1 font-semibold ${meta.textClass}`}
                          >
                            <DecisionIcon className="w-3.5 h-3.5 shrink-0" />
                            <span>{isZu ? decisionLabelZu : meta.label}</span>
                          </span>
                          <span aria-hidden="true" className="text-stone-600">
                            ·
                          </span>
                          <span className="font-mono tabular-nums text-stone-400">
                            {rec.checkedIds.length}/4 {isZu ? 'ukuhlola' : 'checks'}
                          </span>
                          <span aria-hidden="true" className="text-stone-600">
                            ·
                          </span>
                          <span className="text-stone-500 tabular-nums">
                            {dateText}
                          </span>
                        </div>
                        <h4 className="font-display text-sm font-bold text-[#F4EFE6] mt-1.5">
                          {rec.scenarioTitle}
                        </h4>
                      </div>
                      <button
                        type="button"
                        onClick={() => void onDeleteRecord(rec.id)}
                        aria-label={`Delete verification record '${rec.scenarioTitle}'`}
                        className="p-1.5 text-stone-500 hover:text-[#E0527A] rounded-md hover:bg-white/5 transition-colors cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="text-xs text-stone-300 space-y-2 leading-relaxed">
                      <p>
                        <span className="font-semibold text-[#5EDCE6]">
                          {isZu ? 'Uphawu lwe-AI:' : 'AI Signal:'}
                        </span>{' '}
                        {rec.aiSignal}
                      </p>
                      <p>
                        <span className="font-semibold text-[#E5B94E]">
                          {isZu ? 'Inothi Lomuntu:' : 'Human Note:'}
                        </span>{' '}
                        {rec.humanObservation}
                      </p>
                      {rec.languageNote && (
                        <p className="italic text-stone-400">
                          {LANG_LABELS[rec.languageCode]}{' '}
                          {isZu ? 'umqondo:' : 'nuance:'} {rec.languageNote}
                        </p>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
