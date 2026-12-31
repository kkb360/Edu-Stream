import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Hand,
  HeartPulse,
  PauseCircle,
  Scale,
  ShieldCheck,
  Sparkles,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';
import {
  HEALTH_DEMO_MODULES,
  type HealthDemoCategory,
  type HealthDemoModule,
} from '../../lib/healthDemoData';
import {
  evaluateDemoChoice,
  filterHealthDemos,
  getNextHealthDemo,
  loadCompletedHealthDemos,
  markDemoCompleted,
  saveCompletedHealthDemos,
} from '../../lib/healthDemoLogic';
import { UI_COPY, useAppLanguage } from '../../lib/i18n';
import type { SignalOriginType } from '../../lib/pauseProtocolData';

interface HealthDemoShowcaseProps {
  onPracticeInVerifier?: (scenarioId: string) => void;
  onOpenPauseProtocol?: (
    originType: SignalOriginType,
    sourceLabel: string
  ) => void;
  onToast?: (message: string, tone?: 'success' | 'error') => void;
}

const STEP_STYLE = {
  ai_signal: {
    active: 'bg-[#38F2FF]/15 border-[#38F2FF]/60 text-[#B8F8FF]',
    panel: 'bg-[#09121C] border-[#38F2FF]/35',
    badge: 'text-[#38F2FF]',
    icon: Sparkles,
  },
  human_pause: {
    active: 'bg-[#E5B94E]/15 border-[#E5B94E]/60 text-[#F7DC94]',
    panel: 'bg-[#14120B] border-[#E5B94E]/35',
    badge: 'text-[#E5B94E]',
    icon: PauseCircle,
  },
  shared_action: {
    active: 'bg-[#C8FF00]/15 border-[#C8FF00]/55 text-[#E8FF99]',
    panel: 'bg-[#10150A] border-[#C8FF00]/35',
    badge: 'text-[#C8FF00]',
    icon: Hand,
  },
} as const;

const CATEGORY_FILTERS: {
  id: HealthDemoCategory | 'all';
  label: { en: string; zu: string };
}[] = [
  { id: 'all', label: UI_COPY.healthDemo.allFilter },
  { id: 'triage', label: { en: 'Clinic Triage', zu: 'Ukuhlolwa Eklinikhi' } },
  { id: 'community', label: { en: 'Home Visits', zu: 'Ukuvakasha Kwamakhaya' } },
  { id: 'language', label: { en: 'Language Intake', zu: 'Ulimi Nokubhalisa' } },
  { id: 'operations', label: { en: 'Pharmacy Stock', zu: 'Ikhemisi Nesitokwe' } },
];

export const HealthDemoShowcase: React.FC<HealthDemoShowcaseProps> = ({
  onPracticeInVerifier,
  onOpenPauseProtocol,
  onToast,
}) => {
  const { lang, setLang, t } = useAppLanguage();
  const [categoryFilter, setCategoryFilter] = useState<
    HealthDemoCategory | 'all'
  >('all');
  const [activeDemoId, setActiveDemoId] = useState<string>(
    HEALTH_DEMO_MODULES[0].id
  );
  const [activeStepIdx, setActiveStepIdx] = useState<0 | 1 | 2>(0);
  const [selectedChoiceByDemo, setSelectedChoiceByDemo] = useState<
    Record<string, string>
  >({});
  const [completedIds, setCompletedIds] = useState<string[]>(() =>
    loadCompletedHealthDemos()
  );
  const [isSpeaking, setIsSpeaking] = useState(false);

  const visibleDemos = useMemo(
    () => filterHealthDemos(HEALTH_DEMO_MODULES, categoryFilter),
    [categoryFilter]
  );

  const activeDemo: HealthDemoModule = useMemo(() => {
    return (
      HEALTH_DEMO_MODULES.find((d) => d.id === activeDemoId) ??
      HEALTH_DEMO_MODULES[0]
    );
  }, [activeDemoId]);

  const activeStep = activeDemo.steps[activeStepIdx];
  const activeStepStyle = STEP_STYLE[activeStep.phase];
  const ActiveStepIcon = activeStepStyle.icon;

  const selectedChoiceId = selectedChoiceByDemo[activeDemo.id];
  const choiceEvaluation = selectedChoiceId
    ? evaluateDemoChoice(activeDemo, selectedChoiceId)
    : null;

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const stopSpeech = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  };

  const handleSelectDemo = (demoId: string) => {
    setActiveDemoId(demoId);
    setActiveStepIdx(0);
    stopSpeech();
  };

  const handlePickChoice = (choiceId: string) => {
    setSelectedChoiceByDemo((prev) => ({ ...prev, [activeDemo.id]: choiceId }));
    const res = evaluateDemoChoice(activeDemo, choiceId);
    if (res.valid && res.isRecommended) {
      setCompletedIds((prev) => {
        const next = markDemoCompleted(prev, activeDemo.id);
        saveCompletedHealthDemos(next);
        return next;
      });
      if (onToast) {
        onToast(
          lang === 'zu'
            ? `Kuhle kakhulu! Uqede isibonelo: "${activeDemo.shortTitle.zu}".`
            : `Completed "${activeDemo.shortTitle.en}" — human-first choice confirmed.`
        );
      }
    }
  };

  const handleToggleSpeak = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (isSpeaking) {
      stopSpeech();
      return;
    }
    const text = [
      t(activeDemo.title),
      t(activeStep.headline),
      t(activeStep.detail),
      activeStep.quote ? t(activeStep.quote) : '',
    ]
      .filter(Boolean)
      .join('. ');
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang === 'zu' ? 'zu-ZA' : 'en-ZA';
    utterance.rate = 0.92;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const nextDemo = getNextHealthDemo(HEALTH_DEMO_MODULES, activeDemo.id);

  return (
    <div className="space-y-8">
      {/* Header Row with Inline English / isiZulu Switcher */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-white/10 pb-5">
        <div className="space-y-1.5 max-w-2xl">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#38F2FF]">
            <HeartPulse className="w-4 h-4 text-[#FF4DA6]" />
            <span>{t(UI_COPY.healthDemo.demoTag)}</span>
            <span aria-hidden="true" className="text-zinc-600">
              ·
            </span>
            <span className="font-mono tabular-nums text-zinc-300">
              {completedIds.length} / {HEALTH_DEMO_MODULES.length}{' '}
              {t(UI_COPY.healthDemo.completedLabel)}
            </span>
          </div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-white leading-tight">
            {t(UI_COPY.healthDemo.sectionTitle)}
          </h2>
          <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
            {t(UI_COPY.healthDemo.sectionSubtitle)}
          </p>
        </div>

        {/* Dedicated Bilingual Language Option */}
        <div
          role="group"
          aria-label={t(UI_COPY.nav.languageAria)}
          className="inline-flex items-center p-1 rounded-lg bg-[#090B14] border border-white/15 shrink-0 self-start lg:self-auto"
        >
          <button
            type="button"
            onClick={() => {
              setLang('en');
              stopSpeech();
            }}
            aria-pressed={lang === 'en'}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              lang === 'en'
                ? 'bg-[#38F2FF]/20 text-[#8FF6FF] border border-[#38F2FF]/45'
                : 'text-zinc-400 hover:text-white border border-transparent'
            }`}
          >
            English
          </button>
          <button
            type="button"
            onClick={() => {
              setLang('zu');
              stopSpeech();
            }}
            aria-pressed={lang === 'zu'}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              lang === 'zu'
                ? 'bg-[#E5B94E]/20 text-[#F7DC94] border border-[#E5B94E]/50'
                : 'text-zinc-400 hover:text-white border border-transparent'
            }`}
          >
            isiZulu
          </button>
        </div>
      </section>

      {/* Category Filter Strip */}
      <div className="flex flex-wrap items-center gap-2">
        {CATEGORY_FILTERS.map((item) => {
          const active = categoryFilter === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setCategoryFilter(item.id)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-[#E5B94E]/15 border-[#E5B94E]/55 text-[#F7DC94]'
                  : 'bg-[#101322] border-white/10 text-zinc-400 hover:text-white hover:border-white/25'
              }`}
            >
              {t(item.label)}
            </button>
          );
        })}
      </div>

      {/* Demo Module Card Gallery */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {visibleDemos.map((demo) => {
          const isSelected = demo.id === activeDemo.id;
          const isDone = completedIds.includes(demo.id);
          return (
            <button
              key={demo.id}
              type="button"
              onClick={() => handleSelectDemo(demo.id)}
              className={`group text-left rounded-xl overflow-hidden border flex flex-col transition-all cursor-pointer ${
                isSelected
                  ? 'bg-[#14182D] border-[#E5B94E]/70 shadow-[0_0_24px_rgba(229,185,78,0.16)]'
                  : 'bg-[#101322] border-white/10 hover:border-white/30'
              }`}
            >
              <div className="relative aspect-video w-full overflow-hidden bg-[#090B14]">
                <img
                  src={demo.imageUrl}
                  alt={t(demo.imageAlt)}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-[50%_20%] group-hover:scale-[1.03] transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#090B14]/75 via-transparent to-transparent" />
                {isDone && (
                  <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#161B0D]/90 border border-[#C8FF00]/50 text-[11px] font-semibold text-[#E8FF99]">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>{lang === 'zu' ? 'Kuqediwe' : 'Done'}</span>
                  </span>
                )}
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between gap-2">
                <div className="space-y-1">
                  <div className="text-[11px] text-zinc-400">
                    <span className="font-semibold text-[#38F2FF]">
                      {t(demo.categoryLabel)}
                    </span>
                    <span aria-hidden="true" className="mx-1.5 text-zinc-600">
                      ·
                    </span>
                    <span>{t(demo.durationLabel)}</span>
                  </div>
                  <h3 className="font-display text-sm font-bold text-white leading-snug">
                    {t(demo.title)}
                  </h3>
                </div>
                <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed">
                  {t(demo.subtitle)}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Interactive Walkthrough Stage */}
      <article className="bg-[#101322] border border-white/10 rounded-2xl overflow-hidden">
        {/* Top Hero Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 border-b border-white/10">
          <div className="lg:col-span-5 relative min-h-[220px] lg:min-h-[280px] bg-[#090B14] overflow-hidden">
            <img
              src={activeDemo.imageUrl}
              alt={t(activeDemo.imageAlt)}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-[50%_20%]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#090B14]/80 via-transparent to-transparent" />
            <div className="absolute bottom-4 left-5 right-5 text-xs text-zinc-200 font-medium">
              {t(activeDemo.facilitySetting)}
            </div>
          </div>

          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-5">
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-semibold text-[#E5B94E]">
                  {lang === 'zu' ? `Isibonelo ${activeDemo.order}` : `Demo ${activeDemo.order}`} ·{' '}
                  {t(activeDemo.categoryLabel)}
                </span>
                <button
                  type="button"
                  onClick={handleToggleSpeak}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#090B14] hover:bg-white/5 border border-[#38F2FF]/35 text-xs font-medium text-[#8FF6FF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {isSpeaking ? (
                    <>
                      <VolumeX className="w-3.5 h-3.5" />
                      <span>{t(UI_COPY.healthDemo.stopVoice)}</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>{t(UI_COPY.healthDemo.readAloud)}</span>
                    </>
                  )}
                </button>
              </div>

              <h3 className="font-display text-xl sm:text-2xl font-bold text-white leading-tight">
                {t(activeDemo.title)}
              </h3>
              <p className="text-sm text-zinc-300 leading-relaxed">
                {t(activeDemo.subtitle)}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-zinc-400 pt-3 border-t border-white/10">
              <span className="font-semibold text-zinc-200">
                {lang === 'zu' ? 'Ababambiqhaza:' : 'Roles:'}
              </span>
              {activeDemo.rolesInvolved.map((role, idx) => (
                <React.Fragment key={role.en}>
                  {idx > 0 && (
                    <span aria-hidden="true" className="text-zinc-600">
                      ·
                    </span>
                  )}
                  <span>{t(role)}</span>
                </React.Fragment>
              ))}
            </div>
          </div>
        </div>

        {/* Interactive 3-Step Human + AI Flow */}
        <div className="p-6 sm:p-8 space-y-6 border-b border-white/10">
          <div
            role="tablist"
            aria-label={lang === 'zu' ? 'Izinyathelo zesibonelo' : 'Demo interaction steps'}
            className="grid grid-cols-1 sm:grid-cols-3 gap-3"
          >
            {activeDemo.steps.map((step, idx) => {
              const style = STEP_STYLE[step.phase];
              const StepIcon = style.icon;
              const isCurrent = idx === activeStepIdx;
              const labelText =
                idx === 0
                  ? t(UI_COPY.healthDemo.step1Label)
                  : idx === 1
                    ? t(UI_COPY.healthDemo.step2Label)
                    : t(UI_COPY.healthDemo.step3Label);

              return (
                <button
                  key={step.phase}
                  type="button"
                  role="tab"
                  aria-selected={isCurrent}
                  onClick={() => {
                    setActiveStepIdx(idx as 0 | 1 | 2);
                    stopSpeech();
                  }}
                  className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer flex items-center gap-3 ${
                    isCurrent
                      ? style.active
                      : 'bg-[#090B14] border-white/10 text-zinc-400 hover:border-white/25 hover:text-zinc-200'
                  }`}
                >
                  <StepIcon className="w-4 h-4 shrink-0" />
                  <div className="min-w-0">
                    <span className="block text-xs font-bold leading-snug">
                      {labelText}
                    </span>
                    <span className="block text-[11px] opacity-80 truncate">
                      {t(step.actorLabel)}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          <div
            className={`rounded-xl border p-5 sm:p-6 space-y-3 transition-colors ${activeStepStyle.panel}`}
          >
            <div className="flex items-center gap-2 text-xs font-semibold">
              <ActiveStepIcon className={`w-4 h-4 ${activeStepStyle.badge}`} />
              <span className={activeStepStyle.badge}>
                {t(activeStep.actorLabel)}
              </span>
            </div>
            <h4 className="font-display text-lg font-bold text-white leading-snug">
              {t(activeStep.headline)}
            </h4>
            <p className="text-sm text-zinc-200 leading-relaxed max-w-3xl">
              {t(activeStep.detail)}
            </p>
            {activeStep.quote && (
              <blockquote className="text-xs italic text-[#F7DC94] pt-2 leading-relaxed">
                {t(activeStep.quote)}
              </blockquote>
            )}
          </div>
        </div>

        {/* Bottom Two-Column: Safe Habits + Practice Question */}
        <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-white/10">
          {/* Left: Safe Do / Don't Habits */}
          <div className="lg:col-span-5 p-6 sm:p-8 space-y-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#C8FF00]" />
              <h4 className="font-display text-base font-bold text-white">
                {t(UI_COPY.healthDemo.goldenRulesTitle)}
              </h4>
            </div>

            <div className="space-y-4">
              {activeDemo.safeHabits.map((habit) => (
                <div
                  key={habit.doItem.en}
                  className="space-y-2 pb-4 border-b border-white/10 last:border-b-0 last:pb-0 text-xs leading-relaxed"
                >
                  <div className="flex items-start gap-2.5 text-[#E8FF99]">
                    <CheckCircle2 className="w-4 h-4 text-[#C8FF00] shrink-0 mt-0.5" />
                    <span>{t(habit.doItem)}</span>
                  </div>
                  <div className="flex items-start gap-2.5 text-pink-200/90">
                    <XCircle className="w-4 h-4 text-[#FF4DA6] shrink-0 mt-0.5" />
                    <span>{t(habit.dontItem)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Interactive Practice Decision */}
          <div className="lg:col-span-7 p-6 sm:p-8 space-y-4">
            <h4 className="font-display text-base font-bold text-white leading-snug">
              {t(UI_COPY.healthDemo.practiceTitle)}
            </h4>
            <p className="text-sm text-zinc-200 leading-relaxed">
              {t(activeDemo.practiceQuestion)}
            </p>

            <div className="space-y-2.5">
              {activeDemo.choices.map((choice) => {
                const picked = selectedChoiceId === choice.id;
                const choiceClass = picked
                  ? choice.isRecommended
                    ? 'bg-[#161B0D] border-[#C8FF00]/65 text-[#E8FF99]'
                    : 'bg-[#24101A] border-[#FF4DA6]/60 text-pink-100'
                  : 'bg-[#090B14] border-white/10 text-zinc-200 hover:border-white/30';

                return (
                  <button
                    key={choice.id}
                    type="button"
                    onClick={() => handlePickChoice(choice.id)}
                    className={`w-full text-left p-3.5 rounded-xl border text-xs sm:text-sm leading-relaxed transition-colors cursor-pointer flex items-start gap-3 ${choiceClass}`}
                  >
                    <span className="mt-0.5 shrink-0">
                      {picked ? (
                        choice.isRecommended ? (
                          <CheckCircle2 className="w-4 h-4 text-[#C8FF00]" />
                        ) : (
                          <XCircle className="w-4 h-4 text-[#FF4DA6]" />
                        )
                      ) : (
                        <span className="block w-4 h-4 rounded-full border border-zinc-500" />
                      )}
                    </span>
                    <span>{t(choice.label)}</span>
                  </button>
                );
              })}
            </div>

            {choiceEvaluation?.valid && (
              <div
                role="status"
                className={`p-4 rounded-xl border text-xs leading-relaxed space-y-1 ${
                  choiceEvaluation.isRecommended
                    ? 'bg-[#161B0D] border-[#C8FF00]/45 text-[#E8FF99]'
                    : 'bg-[#24101A] border-[#FF4DA6]/45 text-pink-100'
                }`}
              >
                <p className="font-bold">
                  {choiceEvaluation.isRecommended
                    ? t(UI_COPY.healthDemo.correctBadge)
                    : t(UI_COPY.healthDemo.needsReviewBadge)}
                </p>
                <p>
                  {lang === 'zu'
                    ? choiceEvaluation.feedbackZu
                    : choiceEvaluation.feedbackEn}
                </p>
              </div>
            )}

            {/* Next Actions Row */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/10">
              <div className="flex flex-wrap items-center gap-2">
                {onOpenPauseProtocol && (
                  <button
                    type="button"
                    onClick={() =>
                      onOpenPauseProtocol(
                        activeDemo.category === 'triage'
                          ? 'clinic_tablet'
                          : activeDemo.category === 'language'
                            ? 'translation_draft'
                            : 'cloud_ai',
                        t(activeDemo.shortTitle)
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#D6A964] hover:brightness-110 text-[#0C0907] text-xs font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <PauseCircle className="w-3.5 h-3.5" />
                    <span>{t(UI_COPY.culture.openPauseProtocol)}</span>
                  </button>
                )}
                {activeDemo.linkedVerifierScenarioId && onPracticeInVerifier && (
                  <button
                    type="button"
                    onClick={() =>
                      onPracticeInVerifier(activeDemo.linkedVerifierScenarioId!)
                    }
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#1A140E] hover:bg-[#241C14] border border-[#D6A964]/45 text-[#F6DDB0] text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Scale className="w-3.5 h-3.5" />
                    <span>{t(UI_COPY.healthDemo.openInVerifier)}</span>
                  </button>
                )}
              </div>

              {nextDemo && (
                <button
                  type="button"
                  onClick={() => handleSelectDemo(nextDemo.id)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>
                    {t(UI_COPY.healthDemo.nextDemo)}: {t(nextDemo.shortTitle)}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </article>
    </div>
  );
};
