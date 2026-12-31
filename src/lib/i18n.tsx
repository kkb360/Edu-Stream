import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

export type AppLanguage = 'en' | 'zu';

export interface BilingualText {
  en: string;
  zu: string;
}

const STORAGE_KEY = 'wachawi_ui_lang_v1';

function loadSavedLanguage(): AppLanguage {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === 'zu' || raw === 'en') return raw;
  } catch {
    // ignore storage errors
  }
  return 'en';
}

export function pickText(text: BilingualText, lang: AppLanguage): string {
  return lang === 'zu' ? text.zu : text.en;
}

export interface LanguageContextValue {
  lang: AppLanguage;
  setLang: (next: AppLanguage) => void;
  toggleLang: () => void;
  t: (text: BilingualText) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export const AppLanguageProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [lang, setLangState] = useState<AppLanguage>(() => {
    if (typeof window === 'undefined') return 'en';
    return loadSavedLanguage();
  });

  useEffect(() => {
    document.documentElement.lang = lang === 'zu' ? 'zu' : 'en';
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // ignore storage quota failures
    }
  }, [lang]);

  const setLang = useCallback((next: AppLanguage) => {
    setLangState(next);
  }, []);

  const toggleLang = useCallback(() => {
    setLangState((prev) => (prev === 'en' ? 'zu' : 'en'));
  }, []);

  const t = useCallback(
    (text: BilingualText) => (lang === 'zu' ? text.zu : text.en),
    [lang]
  );

  const value = useMemo(
    () => ({ lang, setLang, toggleLang, t }),
    [lang, setLang, toggleLang, t]
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};

export function useAppLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useAppLanguage must be used within AppLanguageProvider');
  }
  return ctx;
}

export const UI_COPY = {
  nav: {
    stream: { en: 'WACHAWI Stream', zu: 'Ukusakaza' },
    bridge: { en: 'Living Bridge', zu: 'Ibhuloho Eliphilayo' },
    culture: { en: 'Tabloids & Media', zu: 'Izindaba neMidia' },
    community: { en: 'Community', zu: 'Umphakathi' },
    workspace: { en: 'Workspace', zu: 'I-Workspace' },
    plan: { en: 'Planner', zu: 'Uhlelo' },
    signIn: { en: 'Sign In / Sign Up', zu: 'Ngena / Bhalisa' },
    signOut: { en: 'Sign out', zu: 'Phuma' },
    sync: { en: 'Sync', zu: 'Vumelanisa' },
    syncing: { en: 'Syncing', zu: 'Iyavumelanisa' },
    connectCalendar: { en: 'Connect Calendar', zu: 'Xhuma Ikhalenda' },
    connecting: { en: 'Connecting...', zu: 'Iyaxhuma...' },
    languageAria: {
      en: 'Switch language between English and isiZulu',
      zu: 'Shintsha ulimi phakathi kwesiNgisi nesiZulu',
    },
  },
  streamBridgeBanner: {
    eyebrow: {
      en: 'Department of Health · English & isiZulu Demo',
      zu: 'UMnyango Wezempilo · Isibonelo sesiNgisi nesiZulu',
    },
    title: {
      en: 'How Humans & AI Work Together in Public Health',
      zu: 'Indlela Abantu Ne-AI Abasebenzisana Ngayo Kwezempilo Yomphakathi',
    },
    subtitle: {
      en: 'Interactive clinic triage, CHW home visits, language intake & pharmacy demos.',
      zu: 'Izibonelo ezisebenzisanayo zokuhlolwa eklinikhi, ukuvakasha kwamakhaya, ukuhumusha nokuphathwa kwemithi.',
    },
    cta: {
      en: 'Open Health Demos',
      zu: 'Vula Izibonelo Zezempilo',
    },
    bridgeCta: {
      en: 'Open Living Bridge',
      zu: 'Vula Ibhuloho',
    },
  },
  bridge: {
    eyebrow: {
      en: 'Anima Mundi · Department of Health · English & isiZulu',
      zu: 'Anima Mundi · UMnyango Wezempilo · isiNgisi nesiZulu',
    },
    title: {
      en: 'Human & AI Living Bridge',
      zu: 'Ibhuloho Eliphilayo Labantu Ne-AI',
    },
    description: {
      en: 'Technology may illuminate faster, yet only living human discernment decides. Explore interactive Health Department demos, verify AI signals, bridge English with isiZulu and Sesotho/Sepedi, and walk through the 3-act story.',
      zu: 'Ubuchwepheshe bungakhanyisa ngokushesha, kodwa ukubhekisisa komuntu ophilayo kuphela okunqumayo. Hlola izibonelo zoMnyango Wezempilo, uhlole izimpawu ze-AI, uhlanganise isiNgisi nesiZulu nesiSotho/isiPedi, ufunde indaba enezingxenye ezi-3.',
    },
    loggedChecks: { en: 'Logged checks', zu: 'Ukuhlola okurekhodiwe' },
    healthDemos: { en: 'Health demos', zu: 'Izibonelo zezempilo' },
    bridgeTerms: { en: 'Bridge terms', zu: 'Amagama ebhuloho' },
    tabs: {
      demos: { en: 'Health AI Demos', zu: 'Izibonelo Ze-AI Zezempilo' },
      protocol: { en: 'Pause Protocol', zu: 'Inqubo Yokuma' },
      verify: { en: 'Verify Together', zu: 'Hlola Ndawonye' },
      language: { en: 'Language Bridge', zu: 'Ibhuloho Lezilimi' },
      story: { en: '3-Act Story', zu: 'Indaba E-3' },
      insights: { en: 'Field Insights', zu: 'Ulwazi Lwasebaleni' },
    },
  },
  healthDemo: {
    sectionTitle: {
      en: 'Department of Health: Humans & AI in Practice',
      zu: 'UMnyango Wezempilo: Abantu Ne-AI Emsebenzini',
    },
    sectionSubtitle: {
      en: 'Display demos showing how nurses, community health workers, clinic clerks, and pharmacists stay in charge while AI assists.',
      zu: 'Izibonelo zokufunda ezibonisa indlela abahlengikazi, abasebenzi bezempilo basekhaya, onobhala baseklinikhi nosokhemisi abahlala ngayo bengabaphathi ngesikhathi i-AI isiza.',
    },
    demoTag: { en: 'DEMO CONTENT', zu: 'OKUQUKETHWE KWESIBONELO' },
    completedLabel: { en: 'completed', zu: 'kuphelile' },
    allFilter: { en: 'All Health Demos', zu: 'Zonke Izibonelo' },
    readAloud: { en: 'Read Aloud', zu: 'Fundela Phezulu' },
    stopVoice: { en: 'Stop Voice', zu: 'Misa Izwi' },
    step1Label: { en: '1. AI Signal', zu: '1. Uphawu lwe-AI' },
    step2Label: { en: '2. Human Pause', zu: '2. Ukuma Komuntu' },
    step3Label: { en: '3. Shared Action', zu: '3. Isinyathelo Esihlanganyelwe' },
    goldenRulesTitle: {
      en: 'Safe Interaction Habits',
      zu: 'Imikhuba Ephephile Yokusebenzisana',
    },
    practiceTitle: {
      en: 'Quick Practice Check — What should the human do next?',
      zu: 'Isivivinyo Esisheshayo — Kufanele enzeni umuntu ngokulandelayo?',
    },
    tryAgain: { en: 'Try another answer', zu: 'Zama enye impendulo' },
    correctBadge: { en: 'Safe Human-First Choice', zu: 'Ukukhetha Okuphephile Komuntu' },
    needsReviewBadge: { en: 'Pause & Reconsider', zu: 'Ima Ucabangisise' },
    openInVerifier: {
      en: 'Practice in Verify Desk',
      zu: 'Zijwayeze Etafuleni Lokuhlola',
    },
    closeDetail: { en: 'Close', zu: 'Vala' },
    exploreDemo: { en: 'Open Interactive Demo', zu: 'Vula Isibonelo' },
    nextDemo: { en: 'Next Demo', zu: 'Isibonelo Esilandelayo' },
  },
  culture: {
    eyebrow: {
      en: 'AI Safety, Human–AI Integration & Mzansi Culture',
      zu: 'Ukuphepha Kwe-AI, Ukuhlanganiswa Kwabantu Ne-AI Namasiko aseMzansi',
    },
    title: {
      en: 'Tabloids, Music & Videos',
      zu: 'Izindaba, Umculo Namavidiyo',
    },
    demoBadge: {
      en: 'Demo Tabloid',
      zu: 'Isibonelo Sezindaba',
    },
    transparencyTag: {
      en: 'Transparency',
      zu: 'Ukucaca',
    },
    queuedDrop: {
      en: 'Queued Post-Cutoff Drop',
      zu: 'Kusalinde Ukukhishwa',
    },
    queuedDropTitle: {
      en: 'Low-Bandwidth Placeholder · Queued Post-Cutoff Drop',
      zu: 'Isikhala Sedatha Encane · Kusalinde Ukukhishwa',
    },
    openPauseProtocol: {
      en: 'Start 4-Step Pause Protocol',
      zu: 'Qala Inqubo Yokuma E-4',
    },
    sourceContext: {
      en: 'Source Context',
      zu: 'Umongo Womthombo',
    },
    trainingGeo: {
      en: 'Training geography',
      zu: 'Indawo yedatha',
    },
    confidenceCaveat: {
      en: 'Confidence caveat',
      zu: 'Isixwayiso sokwethemba',
    },
    readStory: { en: 'Read Story', zu: 'Funda Indaba' },
    read: { en: 'Read', zu: 'Funda' },
    allDrops: { en: 'All Drops', zu: 'Konke' },
    tabloids: { en: 'Tabloids', zu: 'Izindaba' },
    music: { en: 'Music', zu: 'Umculo' },
    videos: { en: 'Videos', zu: 'Amavidiyo' },
  },
  planner: {
    pauseProtocolCta: {
      en: '4-Step Pause Protocol',
      zu: 'Inqubo Yokuma E-4',
    },
    pauseProtocolDesc: {
      en: 'Disclose Origin → Verify the Living Body → Translate Without Erasure → Layered Human Authority, with an offline clinician-override log.',
      zu: 'Veza Umsuka → Hlola Umzimba → Humusha Ngaphandle Kokusula → Igunya Lomuntu, nerekhodi elisebenza ngaphandle kwe-inthanethi.',
    },
  },
  community: {
    title: { en: 'WACHAWI Community', zu: 'Umphakathi we-WACHAWI' },
    subtitle: {
      en: 'Share real experiences everyone can read, try the demo text chat, upload files, or join live video rooms.',
      zu: 'Yabelana ngezindaba ezingafundwa yiwo wonke umuntu, zama ingxoxo yesibonelo, layisha amafayela noma ujoyine amakamelo evidiyo.',
    },
    tabs: {
      posts: { en: 'Experiences', zu: 'Izindaba' },
      chat: { en: 'Text Chat', zu: 'Ingxoxo' },
      uploads: { en: 'File Uploads', zu: 'Amafayela' },
      video: { en: 'Video Chat', zu: 'Ividiyo' },
    },
    demoChatBanner: {
      en: 'Demo Chat Preview — see how live community rooms look. Sign in to send live messages to everyone.',
      zu: 'Isibonelo Sengxoxo — bona indlela amakamelo abukhoma abukeka ngayo. Ngena ukuze uthumele imilayezo ebukhoma kuwo wonke umuntu.',
    },
    shareTitle: {
      en: 'Share Your Experience',
      zu: 'Yabelana Ngesipiliyoni Sakho',
    },
    shareSubtitle: {
      en: 'Posts published here are visible to everyone visiting WACHAWI.',
      zu: 'Izindaba ezishicilelwa lapha zibonwa yiwo wonke umuntu ovakashela i-WACHAWI.',
    },
  },
  footer: {
    text: {
      en: 'WACHAWI · South African Youth Streaming, Culture & Health AI Literacy',
      zu: 'WACHAWI · Ukusakaza Kwentsha yaseNingizimu Afrika, Amasiko Nokuqonda I-AI Kwezempilo',
    },
  },
} as const;
