import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  Copy,
  Hand,
  PauseCircle,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import {
  AUTHORITY_ROLE_OPTIONS,
  OVERRIDE_DECISION_META,
  PAUSE_PROTOCOL_STEPS,
  SIGNAL_ORIGIN_OPTIONS,
  type AuthorityRoleType,
  type OverrideDecisionType,
  type OverrideLogEntry,
  type PauseStepId,
  type SignalOriginType,
} from '../../lib/pauseProtocolData';
import {
  formatOverrideLogSummary,
  getProtocolCompletionCount,
  loadOverrideLog,
  saveOverrideLog,
  validateOverrideEntry,
} from '../../lib/pauseProtocolLogic';
import { UI_COPY, useAppLanguage } from '../../lib/i18n';

interface PauseProtocolFlowProps {
  onToast: (message: string, tone?: 'success' | 'error') => void;
  initialOriginType?: SignalOriginType;
  initialSourceLabel?: string;
}

export const PauseProtocolFlow: React.FC<PauseProtocolFlowProps> = ({
  onToast,
  initialOriginType = 'wearable',
  initialSourceLabel = '',
}) => {
  const { lang, setLang, t } = useAppLanguage();
  const [entries, setEntries] = useState<OverrideLogEntry[]>(() =>
    loadOverrideLog()
  );
  const [originType, setOriginType] = useState<SignalOriginType>(initialOriginType);
  const [originSourceLabel, setOriginSourceLabel] = useState(
    initialSourceLabel ||
      (lang === 'zu'
        ? 'Isixwayiso sewashi lempilo / i-AI'
        : 'Wearable / Triage AI alert')
  );
  const [caseSummary, setCaseSummary] = useState('');
  const [vernacularPhrase, setVernacularPhrase] = useState('');
  const [authorityRole, setAuthorityRole] =
    useState<AuthorityRoleType>('clinician');
  const [overrideReason, setOverrideReason] = useState('');
  const [checkedSteps, setCheckedSteps] = useState<PauseStepId[]>([
    'disclose_origin',
  ]);
  const [activeStepIdx, setActiveStepIdx] = useState<number>(0);
  const [formError, setFormError] = useState<string | null>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);

  const selectedOriginMeta = useMemo(
    () =>
      SIGNAL_ORIGIN_OPTIONS.find((item) => item.id === originType) ??
      SIGNAL_ORIGIN_OPTIONS[0],
    [originType]
  );

  const completedCount = getProtocolCompletionCount(checkedSteps);
  const currentStep = PAUSE_PROTOCOL_STEPS[activeStepIdx];

  const toggleStep = (id: PauseStepId) => {
    setFormError(null);
    setCheckedSteps((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleLogDecision = (decision: OverrideDecisionType) => {
    setFormError(null);
    const err = validateOverrideEntry(
      {
        originType,
        originSourceLabel,
        caseSummary,
        vernacularPhrase,
        languageUsed: lang,
        authorityRole,
        decision,
        overrideReason,
        completedSteps: checkedSteps,
      },
      lang
    );
    if (err) {
      setFormError(err);
      return;
    }

    const nextEntry: OverrideLogEntry = {
      id: `ovr-${Date.now()}`,
      originType,
      originSourceLabel:
        originSourceLabel.trim() || t(selectedOriginMeta.label),
      caseSummary: caseSummary.trim(),
      vernacularPhrase: vernacularPhrase.trim(),
      languageUsed: lang,
      authorityRole,
      decision,
      overrideReason: overrideReason.trim(),
      completedSteps: [...checkedSteps],
      createdAtIso: new Date().toISOString(),
    };

    const nextLog = [nextEntry, ...entries];
    setEntries(nextLog);
    saveOverrideLog(nextLog);
    setCaseSummary('');
    setVernacularPhrase('');
    setOverrideReason('');
    onToast(
      lang === 'zu'
        ? 'Isinqumo sirekhodiwe endaweni (silungele ukungabi na-inthanethi).'
        : 'Decision saved to the local clinician-override log (offline-ready).'
    );
  };

  const handleDelete = (id: string) => {
    const next = entries.filter((item) => item.id !== id);
    setEntries(next);
    saveOverrideLog(next);
    onToast(lang === 'zu' ? 'Irekhodi lisusiwe.' : 'Log entry removed.');
  };

  const handleCopySummary = async () => {
    const text = formatOverrideLogSummary(entries, lang);
    try {
      await navigator.clipboard.writeText(text);
      setCopiedSummary(true);
      onToast(
        lang === 'zu'
          ? 'Isifinyezo sikopishiwe ukuze sithunyelwe eklinikhi.'
          : 'Plain-text clinic handoff summary copied.'
      );
      window.setTimeout(() => setCopiedSummary(false), 2000);
    } catch {
      onToast(text.slice(0, 120) + '...');
    }
  };

  return (
    <div className="space-y-8">
      {/* Header with inline EN / isiZulu toggle for mid-decision switching */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#D6A964]/20 pb-5">
        <div className="space-y-1.5 max-w-2xl">
          <p className="text-xs font-semibold text-[#D6A964]">
            {lang === 'zu'
              ? 'Inqubo Yokuma E-4 · Ukucaca Ne-Offline'
              : '4-Step Pause Protocol · Offline-Ready Clinic Flow'}
          </p>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-[#F4EFE6] leading-tight">
            {lang === 'zu'
              ? 'Veza Umsuka → Hlola Umzimba → Humusha Ngaphandle Kokusula → Igunya Lomuntu'
              : 'Disclose Origin → Verify the Living Body → Translate Without Erasure → Layered Human Authority'}
          </h2>
          <p className="text-xs sm:text-sm text-stone-300 leading-relaxed">
            {lang === 'zu'
              ? 'Indlela elula yokusebenzisa umshini we-AI ngaphandle kokuphuceka igunya labantu. Kusebenza ngisho nakwi-inthanethi ebuthakathaka.'
              : 'A lightweight, bilingual decision path connecting wearable alerts, clinic triage tablets, and community wisdom to an auditable clinician-override log.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div
            role="group"
            aria-label={t(UI_COPY.nav.languageAria)}
            className="inline-flex items-center p-1 rounded-lg bg-[#0C0907] border border-[#D6A964]/25"
          >
            <button
              type="button"
              onClick={() => setLang('en')}
              aria-pressed={lang === 'en'}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                lang === 'en'
                  ? 'bg-[#5EDCE6]/20 text-[#9CF2F8]'
                  : 'text-stone-400 hover:text-white'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => setLang('zu')}
              aria-pressed={lang === 'zu'}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                lang === 'zu'
                  ? 'bg-[#D6A964]/25 text-[#F6DDB0]'
                  : 'text-stone-400 hover:text-white'
              }`}
            >
              isiZulu
            </button>
          </div>

          <span className="font-mono tabular-nums text-xs text-[#E8CFA0] px-3 py-2 rounded-lg bg-[#1A140E] border border-[#D6A964]/30">
            {completedCount} / 4 {lang === 'zu' ? 'kuphelile' : 'checks'}
          </span>
        </div>
      </section>

      {/* Visual 4-Step Stepper Strip */}
      <div
        role="tablist"
        aria-label={lang === 'zu' ? 'Izinyathelo ezi-4 zokuma' : '4-Step Pause Protocol steps'}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
      >
        {PAUSE_PROTOCOL_STEPS.map((step, idx) => {
          const isChecked = checkedSteps.includes(step.id);
          const isActive = idx === activeStepIdx;
          return (
            <button
              key={step.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveStepIdx(idx)}
              className={`text-left rounded-xl border p-4 transition-all cursor-pointer flex flex-col gap-2 ${
                isActive
                  ? 'bg-[#1D160F] border-[#D6A964]/75 shadow-[0_0_20px_rgba(214,169,100,0.14)]'
                  : 'bg-[#14100C] border-white/10 hover:border-[#D6A964]/35'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold text-[#5EDCE6]">
                  0{step.order}
                </span>
                {isChecked && (
                  <CheckCircle2 className="w-4 h-4 text-[#C8FF00] shrink-0" />
                )}
              </div>
              <div className="font-display text-sm font-bold text-[#F4EFE6] leading-snug">
                {t(step.title)}
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Two-Column Protocol Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Active Step Deep Dive + Check-off */}
        <section className="lg:col-span-7 bg-[#14100C] border border-[#D6A964]/20 rounded-2xl p-6 space-y-6">
          <div className="space-y-2 border-b border-white/10 pb-4">
            <span className="font-mono text-xs text-[#D6A964]">
              {lang === 'zu'
                ? `Isinyathelo ${currentStep.order} / 4`
                : `Step ${currentStep.order} of 4`}
            </span>
            <h3 className="font-display text-xl font-bold text-[#F4EFE6]">
              {t(currentStep.title)}
            </h3>
            <p className="text-sm text-stone-200 leading-relaxed">
              {t(currentStep.prompt)}
            </p>
            <p className="text-xs italic text-[#E8CFA0] pt-1">
              {t(currentStep.caveat)}
            </p>
          </div>

          <label className="flex items-start gap-3 p-4 rounded-xl bg-[#0C0907] border border-[#D6A964]/30 hover:border-[#D6A964]/60 transition-colors cursor-pointer">
            <input
              type="checkbox"
              checked={checkedSteps.includes(currentStep.id)}
              onChange={() => toggleStep(currentStep.id)}
              className="mt-0.5 w-4 h-4 accent-[#D6A964] shrink-0 cursor-pointer"
            />
            <span className="text-sm text-[#F4EFE6] leading-relaxed font-medium">
              {t(currentStep.checkLabel)}
            </span>
          </label>

          {/* Compact checklist overview for quick one-glance checking */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
            {PAUSE_PROTOCOL_STEPS.map((step) => {
              const checked = checkedSteps.includes(step.id);
              return (
                <label
                  key={`mini-${step.id}`}
                  className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg border text-xs cursor-pointer transition-colors ${
                    checked
                      ? 'bg-[#1A150D] border-[#C8FF00]/45 text-[#E8FF99]'
                      : 'bg-[#0C0907] border-white/10 text-stone-300'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleStep(step.id)}
                    className="w-3.5 h-3.5 accent-[#C8FF00] shrink-0 cursor-pointer"
                  />
                  <span className="truncate font-medium">
                    {step.order}. {t(step.title)}
                  </span>
                </label>
              );
            })}
          </div>
        </section>

        {/* Right: Simple Clinician-Override Log Form */}
        <section className="lg:col-span-5 bg-[#14100C] border border-[#D6A964]/20 rounded-2xl p-6 space-y-4">
          <div className="space-y-1 pb-3 border-b border-white/10">
            <h3 className="font-display text-base font-bold text-[#F4EFE6]">
              {lang === 'zu'
                ? 'Logi Yokuchitha / Isinqumo Sabasebenzi'
                : 'Log Clinician Decision / Override'}
            </h3>
            <p className="text-xs text-stone-400">
              {lang === 'zu'
                ? 'Idatha yomthombo:'
                : 'Source context:'}{' '}
              <span className="text-[#5EDCE6]">
                {t(selectedOriginMeta.defaultGeography)}
              </span>
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label
                htmlFor="pp-origin-type"
                className="block text-[11px] font-semibold text-stone-300"
              >
                {lang === 'zu' ? 'Umsuka wophawu' : 'Signal Origin'}
              </label>
              <select
                id="pp-origin-type"
                value={originType}
                onChange={(e) =>
                  setOriginType(e.target.value as SignalOriginType)
                }
                className="w-full h-10 px-3 rounded-lg bg-[#0C0907] border border-white/15 focus:border-[#D6A964] text-xs text-[#F4EFE6] cursor-pointer"
              >
                {SIGNAL_ORIGIN_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {t(opt.label)}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label
                htmlFor="pp-role"
                className="block text-[11px] font-semibold text-stone-300"
              >
                {lang === 'zu' ? 'Igunya lomuntu' : 'Authority Role'}
              </label>
              <select
                id="pp-role"
                value={authorityRole}
                onChange={(e) =>
                  setAuthorityRole(e.target.value as AuthorityRoleType)
                }
                className="w-full h-10 px-3 rounded-lg bg-[#0C0907] border border-white/15 focus:border-[#D6A964] text-xs text-[#F4EFE6] cursor-pointer"
              >
                {AUTHORITY_ROLE_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {t(opt.label)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label
              htmlFor="pp-source-label"
              className="block text-[11px] font-semibold text-stone-300"
            >
              {lang === 'zu' ? 'Igama lesixwayiso noma idivayisi' : 'Alert / Device Label'}
            </label>
            <input
              id="pp-source-label"
              type="text"
              value={originSourceLabel}
              onChange={(e) => setOriginSourceLabel(e.target.value)}
              className="w-full h-10 px-3 rounded-lg bg-[#0C0907] border border-white/15 focus:border-[#D6A964] text-xs text-[#F4EFE6] focus:outline-none"
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor="pp-case-summary"
              className="block text-[11px] font-semibold text-stone-300"
            >
              {lang === 'zu'
                ? 'Okubonwe emzimbeni ophilayo'
                : 'Living-Body Observation & Alert'}
            </label>
            <textarea
              id="pp-case-summary"
              rows={2}
              value={caseSummary}
              onChange={(e) => setCaseSummary(e.target.value)}
              placeholder={
                lang === 'zu'
                  ? 'Isb., Isikrini sikhombisa ukuthula kodwa isiguli sinomkhuhlane...'
                  : 'e.g., Tablet showed green, yet patient has rapid breathing and fever...'
              }
              className="w-full p-3 rounded-lg bg-[#0C0907] border border-white/15 focus:border-[#D6A964] text-xs text-[#F4EFE6] placeholder-stone-500 focus:outline-none"
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor="pp-vernacular"
              className="block text-[11px] font-semibold text-stone-300"
            >
              {lang === 'zu'
                ? 'Amagama esiZulu / esintu (ngaphandle kokusula)'
                : 'Exact Local Phrase / Idiom (No Erasure)'}
            </label>
            <input
              id="pp-vernacular"
              type="text"
              value={vernacularPhrase}
              onChange={(e) => setVernacularPhrase(e.target.value)}
              placeholder={
                lang === 'zu'
                  ? 'Isb., Umzimba uyazwela kakhulu...'
                  : 'e.g., "Inhliziyo iyagijima kodwa angiphelelwa umoya"'
              }
              className="w-full h-10 px-3 rounded-lg bg-[#0C0907] border border-white/15 focus:border-[#D6A964] text-xs text-[#F4EFE6] placeholder-stone-500 focus:outline-none"
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor="pp-reason"
              className="block text-[11px] font-semibold text-stone-300"
            >
              {lang === 'zu' ? 'Isizathu sesinqumo' : 'Reason for Decision / Override'}
            </label>
            <textarea
              id="pp-reason"
              rows={2}
              value={overrideReason}
              onChange={(e) => setOverrideReason(e.target.value)}
              placeholder={
                lang === 'zu'
                  ? 'Chaza ukuthi kungani umise noma uchithe isiphakamiso...'
                  : 'Explain why you confirmed, paused, or overrode the AI signal...'
              }
              className="w-full p-3 rounded-lg bg-[#0C0907] border border-white/15 focus:border-[#D6A964] text-xs text-[#F4EFE6] placeholder-stone-500 focus:outline-none"
            />
          </div>

          {formError && (
            <div
              role="alert"
              className="p-3 rounded-lg bg-[#2A1118] border border-[#E0527A]/50 text-xs text-pink-100"
            >
              {formError}
            </div>
          )}

          <div className="space-y-2 pt-1">
            <button
              type="button"
              onClick={() => handleLogDecision('clinician_override')}
              className="w-full h-10 px-4 rounded-lg bg-[#E0527A] hover:brightness-110 text-white text-xs font-bold inline-flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <ShieldAlert className="w-4 h-4" />
              <span>
                {lang === 'zu' ? 'Rekhoda Ukuchitha Kwe-AI' : 'Log Clinician Override'}
              </span>
            </button>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleLogDecision('pause_escalate')}
                className="h-10 px-3 rounded-lg bg-[#D6A964] hover:brightness-110 text-[#0C0907] text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              >
                <PauseCircle className="w-3.5 h-3.5" />
                <span>
                  {lang === 'zu' ? 'Misa & Dlulisa' : 'Pause & Escalate'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => handleLogDecision('confirm_with_checks')}
                className="h-10 px-3 rounded-lg bg-[#161B0D] hover:bg-[#222B14] border border-[#C8FF00]/45 text-[#E8FF99] text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Hand className="w-3.5 h-3.5" />
                <span>
                  {lang === 'zu' ? 'Qinisekisa (4/4)' : 'Confirm (4/4)'}
                </span>
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* Offline Clinician-Override Log List */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
          <div>
            <h3 className="font-display text-base font-bold text-[#F4EFE6]">
              {lang === 'zu'
                ? 'Irekhodi Lezinqumo Zabasebenzi Bezempilo'
                : 'Clinician-Override Log'}
            </h3>
            <p className="text-xs text-stone-400">
              {lang === 'zu'
                ? 'Igcinwa ocingweni lwakho — ayidingi idatha eningi noma i-inthanethi engapheli.'
                : 'Stored locally on this device for low-bandwidth clinic handoffs.'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => void handleCopySummary()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1A140E] hover:bg-[#241C14] border border-[#D6A964]/35 text-xs font-semibold text-[#F6DDB0] transition-colors cursor-pointer"
          >
            {copiedSummary ? (
              <ClipboardCheck className="w-3.5 h-3.5 text-[#C8FF00]" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            <span>
              {lang === 'zu' ? 'Kopisha Isifinyezo' : 'Copy Handoff Summary'}
            </span>
          </button>
        </div>

        {entries.length === 0 ? (
          <div className="rounded-xl bg-[#14100C] border border-dashed border-white/15 p-8 text-center text-xs text-stone-400">
            {lang === 'zu'
              ? 'Akukho okurekhodiwe okwamanje.'
              : 'No clinician overrides logged yet.'}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {entries.map((entry) => {
              const meta = OVERRIDE_DECISION_META[entry.decision];
              const roleMeta = AUTHORITY_ROLE_OPTIONS.find(
                (r) => r.id === entry.authorityRole
              );
              const dateLabel = new Date(entry.createdAtIso).toLocaleString([], {
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              });
              return (
                <article
                  key={entry.id}
                  className="bg-[#14100C] border border-white/10 rounded-xl p-5 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 text-xs">
                        <span className={`font-semibold ${meta.textClass}`}>
                          {t(meta.label)}
                        </span>
                        <span aria-hidden="true" className="text-stone-600">
                          ·
                        </span>
                        <span className="font-mono tabular-nums text-stone-400">
                          {getProtocolCompletionCount(entry.completedSteps)}/4
                        </span>
                        <span aria-hidden="true" className="text-stone-600">
                          ·
                        </span>
                        <span className="text-stone-500 tabular-nums">
                          {dateLabel}
                        </span>
                      </div>
                      <h4 className="font-display text-sm font-bold text-[#F4EFE6]">
                        {entry.originSourceLabel}
                      </h4>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDelete(entry.id)}
                      aria-label={lang === 'zu' ? 'Susa irekhodi' : 'Delete log entry'}
                      className="p-1.5 text-stone-500 hover:text-[#E0527A] rounded cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <p className="text-xs text-stone-300 leading-relaxed">
                    {entry.caseSummary}
                  </p>
                  {entry.vernacularPhrase && (
                    <blockquote className="text-xs italic text-[#F6DDB0] bg-[#1C160F] border border-[#D6A964]/25 rounded-lg px-3 py-2">
                      “{entry.vernacularPhrase}”
                    </blockquote>
                  )}
                  <div className="text-xs text-stone-200 leading-relaxed">
                    <span className="font-semibold text-[#5EDCE6]">
                      {roleMeta ? t(roleMeta.label) : entry.authorityRole}:
                    </span>{' '}
                    {entry.overrideReason}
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
