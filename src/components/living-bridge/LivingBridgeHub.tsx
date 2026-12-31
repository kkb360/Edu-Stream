import React, { useEffect, useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  BookOpen,
  Film,
  HeartPulse,
  Languages,
  PauseCircle,
  Scale,
} from 'lucide-react';
import type {
  BridgeLanguage,
  GlossaryCategory,
  GlossaryTerm,
  VerificationCheckId,
  VerificationDecision,
  VerificationRecord,
} from '../../types/livingBridge';
import {
  BUILT_IN_GLOSSARY,
  LIVING_BRIDGE_ART,
  TRANSCRIPT_INSIGHTS,
} from '../../lib/livingBridgeData';
import { generateBridgeDocId } from '../../lib/livingBridgeLogic';
import {
  createCloudGlossaryTerm,
  createCloudVerification,
  deleteCloudGlossaryTerm,
  deleteCloudVerification,
  loadCloudGlossaryTerms,
  loadCloudVerifications,
  loadLocalGlossaryTerms,
  loadLocalVerifications,
  saveLocalGlossaryTerms,
  saveLocalVerifications,
} from '../../lib/livingBridgeStorage';
import { VerificationDesk } from './VerificationDesk';
import { LanguageBridge } from './LanguageBridge';
import { StoryboardStudio } from './StoryboardStudio';
import { HealthDemoShowcase } from './HealthDemoShowcase';
import { PauseProtocolFlow } from './PauseProtocolFlow';
import type { SignalOriginType } from '../../lib/pauseProtocolData';
import { HEALTH_DEMO_MODULES } from '../../lib/healthDemoData';
import { UI_COPY, useAppLanguage } from '../../lib/i18n';

export type BridgeSubTab =
  | 'demos'
  | 'protocol'
  | 'verify'
  | 'language'
  | 'story'
  | 'insights';

interface LivingBridgeHubProps {
  user: User | null;
  onToast: (message: string, tone?: 'success' | 'error') => void;
  initialSubTab?: BridgeSubTab;
  initialProtocolOrigin?: SignalOriginType;
  initialProtocolLabel?: string;
}

const SUB_TABS: {
  id: BridgeSubTab;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'demos', icon: HeartPulse },
  { id: 'protocol', icon: PauseCircle },
  { id: 'verify', icon: Scale },
  { id: 'language', icon: Languages },
  { id: 'story', icon: Film },
  { id: 'insights', icon: BookOpen },
];

export const LivingBridgeHub: React.FC<LivingBridgeHubProps> = ({
  user,
  onToast,
  initialSubTab = 'demos',
  initialProtocolOrigin,
  initialProtocolLabel,
}) => {
  const { lang, t } = useAppLanguage();
  const [subTab, setSubTab] = useState<BridgeSubTab>(initialSubTab);
  const [protocolOrigin, setProtocolOrigin] = useState<SignalOriginType>(
    initialProtocolOrigin ?? 'wearable'
  );
  const [protocolLabel, setProtocolLabel] = useState<string>(
    initialProtocolLabel ?? ''
  );
  const [verifierScenarioId, setVerifierScenarioId] = useState<string | undefined>(
    undefined
  );

  useEffect(() => {
    setSubTab(initialSubTab);
  }, [initialSubTab]);

  useEffect(() => {
    if (initialProtocolOrigin) setProtocolOrigin(initialProtocolOrigin);
    if (initialProtocolLabel !== undefined) {
      setProtocolLabel(initialProtocolLabel);
    }
  }, [initialProtocolOrigin, initialProtocolLabel]);
  const [verifications, setVerifications] = useState<VerificationRecord[]>(() =>
    loadLocalVerifications()
  );
  const [customTerms, setCustomTerms] = useState<GlossaryTerm[]>(() =>
    loadLocalGlossaryTerms()
  );

  const isVerifiedUser = Boolean(user?.uid && user?.emailVerified);

  // Sync verified user records from Firestore when signed in
  useEffect(() => {
    let active = true;
    if (!isVerifiedUser || !user?.uid) return;

    void loadCloudVerifications(user.uid)
      .then((cloud) => {
        if (active) {
          setVerifications(cloud);
          saveLocalVerifications(cloud);
        }
      })
      .catch(() => {
        // Keep local cache if offline or rules pending
      });

    void loadCloudGlossaryTerms()
      .then((cloudTerms) => {
        if (active) {
          setCustomTerms(cloudTerms);
          saveLocalGlossaryTerms(cloudTerms);
        }
      })
      .catch(() => {
        // Keep local cache if offline
      });

    return () => {
      active = false;
    };
  }, [isVerifiedUser, user?.uid]);

  const allTerms = useMemo(
    () => [...customTerms, ...BUILT_IN_GLOSSARY],
    [customTerms]
  );

  const handleSaveVerification = async (input: {
    scenarioTitle: string;
    aiSignal: string;
    decision: VerificationDecision;
    checkedIds: VerificationCheckId[];
    humanObservation: string;
    languageNote: string;
    languageCode: Exclude<BridgeLanguage, 'all'>;
    contextRiskFlag: boolean;
  }) => {
    if (isVerifiedUser && user?.uid) {
      const created = await createCloudVerification(user.uid, input);
      setVerifications((prev) => {
        const next = [created, ...prev];
        saveLocalVerifications(next);
        return next;
      });
    } else {
      const localRecord: VerificationRecord = {
        id: generateBridgeDocId('lv'),
        ...input,
        createdAtIso: new Date().toISOString(),
        syncedToCloud: false,
      };
      setVerifications((prev) => {
        const next = [localRecord, ...prev];
        saveLocalVerifications(next);
        return next;
      });
    }

    const label =
      input.decision === 'verify'
        ? 'Verified together'
        : input.decision === 'override'
          ? 'Human override recorded'
          : 'Paused for elder / clinic consultation';
    onToast(`${label} — "${input.scenarioTitle}".`);
  };

  const handleDeleteVerification = async (id: string) => {
    const target = verifications.find((r) => r.id === id);
    if (isVerifiedUser && user?.uid && target?.syncedToCloud) {
      await deleteCloudVerification(user.uid, id);
    }
    setVerifications((prev) => {
      const next = prev.filter((r) => r.id !== id);
      saveLocalVerifications(next);
      return next;
    });
    onToast('Removed verification record.');
  };

  const handleAddTerm = async (input: {
    category: GlossaryCategory;
    en: string;
    st: string;
    zu: string;
    meaning: string;
    aiMisses: string;
  }) => {
    if (isVerifiedUser && user?.uid) {
      const created = await createCloudGlossaryTerm(user.uid, input);
      setCustomTerms((prev) => {
        const next = [created, ...prev];
        saveLocalGlossaryTerms(next);
        return next;
      });
    } else {
      const localTerm: GlossaryTerm = {
        id: generateBridgeDocId('bt'),
        ...input,
        isBuiltIn: false,
        createdAtIso: new Date().toISOString(),
        syncedToCloud: false,
      };
      setCustomTerms((prev) => {
        const next = [localTerm, ...prev];
        saveLocalGlossaryTerms(next);
        return next;
      });
    }
    onToast(`Added "${input.en}" to the Language Bridge.`);
  };

  const handleDeleteTerm = async (term: GlossaryTerm) => {
    if (isVerifiedUser && term.syncedToCloud) {
      await deleteCloudGlossaryTerm(term.id);
    }
    setCustomTerms((prev) => {
      const next = prev.filter((t) => t.id !== term.id);
      saveLocalGlossaryTerms(next);
      return next;
    });
    onToast(`Removed "${term.en}".`);
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Editorial Hero Banner */}
      <section className="relative rounded-2xl overflow-hidden border border-[#D6A964]/20 bg-[#0C0907] min-h-[280px] lg:min-h-[340px] flex items-end">
        <div className="absolute inset-0 pointer-events-none select-none">
          <img
            src={LIVING_BRIDGE_ART.hero}
            alt="The Threshold of Living Verification — rural South African nurse checking an elder pulse beside golden threads pausing before a glass monolith"
            decoding="async"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-[50%_15%]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[linear-gradient(90deg,rgba(12,9,7,0.95)_0%,rgba(12,9,7,0.8)_48%,rgba(12,9,7,0.28)_100%)]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#0C0907] via-[#0C0907]/45 to-transparent"
          />
        </div>

        <div className="relative z-10 w-full p-6 sm:p-8 lg:p-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-xl space-y-2.5">
            <p className="text-xs font-semibold text-[#E5B94E]">
              {t(UI_COPY.bridge.eyebrow)}
            </p>
            <h1
              className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-white leading-tight"
              style={{ textWrap: 'balance' }}
            >
              {t(UI_COPY.bridge.title)}
            </h1>
            <p className="text-sm text-zinc-200 leading-relaxed max-w-lg">
              {t(UI_COPY.bridge.description)}
            </p>
          </div>

          <div className="flex items-center gap-5 text-xs text-zinc-300 shrink-0 tabular-nums">
            <div>
              <span className="block font-mono text-lg font-semibold text-[#FF4DA6]">
                {HEALTH_DEMO_MODULES.length}
              </span>
              <span className="text-zinc-400">{t(UI_COPY.bridge.healthDemos)}</span>
            </div>
            <div className="h-8 w-px bg-white/15" aria-hidden="true" />
            <div>
              <span className="block font-mono text-lg font-semibold text-[#E5B94E]">
                {verifications.length}
              </span>
              <span className="text-zinc-400">{t(UI_COPY.bridge.loggedChecks)}</span>
            </div>
            <div className="h-8 w-px bg-white/15" aria-hidden="true" />
            <div>
              <span className="block font-mono text-lg font-semibold text-[#38F2FF]">
                {allTerms.length}
              </span>
              <span className="text-zinc-400">{t(UI_COPY.bridge.bridgeTerms)}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Sub-Navigation Bar */}
      <div
        role="tablist"
        aria-label="Living Bridge tools"
        className="flex flex-wrap items-center gap-2 border-b border-white/10 pb-3"
      >
        {SUB_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSubTab(tab.id)}
              className={`inline-flex items-center justify-center sm:justify-start gap-2 px-3 sm:px-4 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-[#D6A964]/18 border-[#D6A964]/65 text-[#F7DC94]'
                  : 'bg-[#14100C] border-white/10 text-stone-400 hover:text-white hover:border-[#D6A964]/35'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t(UI_COPY.bridge.tabs[tab.id])}</span>
            </button>
          );
        })}
      </div>

      {/* Active Tool View */}
      {subTab === 'demos' && (
        <HealthDemoShowcase
          onToast={onToast}
          onPracticeInVerifier={(scenarioId) => {
            setVerifierScenarioId(scenarioId);
            setSubTab('verify');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onOpenPauseProtocol={(origin, label) => {
            setProtocolOrigin(origin);
            setProtocolLabel(label);
            setSubTab('protocol');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}

      {subTab === 'protocol' && (
        <PauseProtocolFlow
          key={`${protocolOrigin}-${protocolLabel}`}
          onToast={onToast}
          initialOriginType={protocolOrigin}
          initialSourceLabel={protocolLabel}
        />
      )}

      {subTab === 'verify' && (
        <VerificationDesk
          records={verifications}
          isSignedIn={isVerifiedUser}
          initialScenarioId={verifierScenarioId}
          onSaveRecord={handleSaveVerification}
          onDeleteRecord={handleDeleteVerification}
          onOpenPauseProtocol={(origin, label) => {
            setProtocolOrigin(origin);
            setProtocolLabel(label);
            setSubTab('protocol');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}

      {subTab === 'language' && (
        <LanguageBridge
          terms={allTerms}
          currentUserUid={user?.uid}
          onAddTerm={handleAddTerm}
          onDeleteTerm={handleDeleteTerm}
        />
      )}

      {subTab === 'story' && <StoryboardStudio />}

      {subTab === 'insights' && (
        <div className="space-y-8">
          <div className="bg-[#101322] border border-white/10 rounded-xl p-6 text-xs text-zinc-300 leading-relaxed max-w-4xl">
            <span className="font-semibold text-white">
              {lang === 'zu' ? 'Umongo womthombo:' : 'Source context:'}
            </span>{' '}
            {lang === 'zu'
              ? 'Kuhlanganiswe kusukela ezingxoxweni ezimbili zomndeni eGoli — ingxoxo eyisisekelo noSeipati Kekana ngomoya wase-Afrika nokwelapha kwabadala (Healing Africa), kanye nengxoxo yezempilo phakathi kwezizukulwane (Malerato Kekana data).'
              : 'Synthesized from two family interviews in Johannesburg — a foundational conversation with Seipati Kekana on African spirituality, ancestral healing, and colonialism (Healing Africa), and a companion intergenerational clinical care consultation (Malerato Kekana data).'}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {TRANSCRIPT_INSIGHTS.map((section) => (
              <section
                key={section.id}
                className="bg-[#101322] border border-white/10 rounded-xl p-6 space-y-4"
              >
                <div className="pb-3 border-b border-white/10">
                  <span className="font-mono text-xs text-[#E5B94E]">
                    {section.number}.
                  </span>
                  <h2 className="font-display text-lg font-bold text-white mt-0.5">
                    {section.title}
                  </h2>
                  <p className="text-xs text-zinc-400 mt-1">
                    {section.subtitle}
                  </p>
                </div>

                <div className="space-y-4">
                  {section.points.map((pt) => (
                    <div key={pt.heading} className="space-y-1.5">
                      <h3 className="text-sm font-semibold text-white">
                        {pt.heading}
                      </h3>
                      <p className="text-xs text-zinc-300 leading-relaxed">
                        {pt.body}
                      </p>
                      {pt.quote && (
                        <blockquote className="text-xs italic text-[#F7DC94] bg-[#14120B] border border-[#E5B94E]/25 rounded-lg px-3.5 py-2.5 leading-relaxed mt-2">
                          {pt.quote}
                        </blockquote>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
