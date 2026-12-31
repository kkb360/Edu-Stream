import type { ContentItem } from '../types/calendar';

/**
 * Curated demo tabloid dispatches covering AI Safety and Human–AI Integration.
 * Grounded in real 2025–2026 milestones (International AI Safety Report,
 * Frontier Governance Frameworks, Neuralink LINK/Blindsight/VOICE trials,
 * Synchron Stentrode endovascular BCI, neuro-privacy legislation, and
 * human-in-the-loop health wearables). Clearly marked `isStarterFallback: true`
 * so readers always know they are demo editorial items.
 */
export const DEMO_TABLOIDS: ContentItem[] = [
  {
    id: 'demo-tabloid-ai-safety-cases',
    type: 'tabloid',
    title: 'Inside the New Global Push for Mandatory AI Safety Cases',
    titleZu: 'Ngaphakathi Kwemizamo Emisha Yomhlaba Yezicelo Zokuphepha Kwe-AI',
    subtitle:
      'Over 20 nations and major labs now treat frontier AI testing like aviation — demanding pre-deployment safety cases, third-party red-teaming, and shared incident alerts.',
    subtitleZu:
      'Amazwe angaphezu kwama-20 namalabhu amakhulu manje ahlola i-AI njengezindiza — afuna ukuhlolwa ngaphambi kokusetshenziswa nokubikwa kwezingozi.',
    creator: 'WACHAWI Science Desk (Demo)',
    category: 'AI Safety',
    city: 'Global / Johannesburg',
    coverUrl: '/src/assets/images/tabloid_ai_safety_1798000629735.jpg',
    mediaUrl: '',
    duration: '4 min read',
    featured: true,
    published: true,
    authorUid: 'demo-editorial',
    createdAtLabel: 'Demo Edition',
    isStarterFallback: true,
    transparencyTag: true,
    sourceContextStamp: {
      trainingGeography: {
        en: 'US / EU / UK policy & frontier-lab reports (2025–2026); limited rural Southern Africa deployment audits.',
        zu: 'Imibiko yase-US / EU / UK (2025–2026); ukuhlolwa okuncane ezindaweni zasemakhaya eNingizimu Afrika.',
      },
      confidenceCaveat: {
        en: 'Editorial synthesis of published safety-case frameworks — not a local regulatory ruling.',
        zu: 'Isifinyezo sezindaba zokuphepha eziphakeme — akusona isinqumo somthetho wendawo.',
      },
    },
    bodyMarkdown: `> **Editorial Demo Dispatch:** This sample tabloid summarizes real 2025–2026 AI safety and governance developments to demonstrate how WACHAWI publishes long-form stories.

### From Abstract Warnings to Real Safety Engineering
For years, debates around frontier AI sounded like science fiction. Today, the conversation has grounded itself in practical engineering. The updated **International AI Safety Report** (chaired by Yoshua Bengio) shifts attention sharply toward measurable capabilities: automated cyber exploits, biological risk vectors, and multi-step agentic software errors.

### What Is a "Safety Case"?
Inspired by aviation and nuclear oversight, leading labs and regulators are converging on **mandatory pre-deployment safety cases**. Before launching a high-capability training run or releasing a frontier model to the public, teams must submit verifiable evidence showing:

- **Red-team results** from independent third-party evaluators
- **Containment controls** that prevent runaway agentic behavior
- **Shared incident reporting** when models behave unpredictably in the wild
- **Human override gates** for health, finance, and critical infrastructure

### Global Momentum Meets Local Reality
More than 20 countries and the European Union backed *A Call for Control of Frontier AI Models*, aligning alongside regional statutes such as the EU AI Act and California's Transparency in Frontier AI Act (TFAIA). Industry coalitions like the Frontier Model Forum have also expanded beyond model weights to secure cloud infrastructure and agent hosting stacks.

### Why It Matters in South Africa
In clinics, classrooms, and small businesses across Mzansi, safety is not just about global data centers. It means knowing **who is accountable** when an AI tool mistranslates isiZulu symptoms, misses a local cultural nuance, or flags a routine message as risky. Human discernment remains the final safety shield.`,
    bodyMarkdownZu: `> **Isibonelo Sombiko:** Lesi sibonelo sethula izindaba zangempela zango-2025–2026 zokuphepha kwe-AI ukuze sibonise indlela i-WACHAWI eshicilela ngayo izindaba ezinde.

### Ukusuka Ezinganekwaneni Kuya Ezinhlelweni Zokuphepha Zangempela
Namuhla, izingxoxo nge-AI zigxile ekuhloleni okungaphepheki nokuphathekayo. Umbiko wamazwe ngamazwe wokuphepha kwe-AI ubheka izinto ezifana nokuvikelwa kwezinhlelo zekhompyutha, ubungozi bezinto eziphilayo namaphutha e-AI ezenza izinyathelo eziningi ngokwayo.

### Liyini "Icala Lokuphepha" (Safety Case)?
Njengoba kwenziwa ezindizeni, abathuthukisi bezinhlelo ze-AI kufanele balethe ubufakazi obucacile ngaphambi kokukhipha umshini omusha emphakathini:

- **Ukuhlolwa okuzimele** ngabahloli abangahlangene nenkampani
- **Izindlela zokuvimbela** amaphutha noma ukuphuma kwesistimu ekulawulweni
- **Ukubika izingozi** ngokubambisana uma kuvela ukuziphatha okungajwayelekile
- **Amandla omuntu okulawula** kwezempilo, ezezimali nasezinsizakalweni ezibalulekile

### Kungani Lokhu Kubalulekile ENingizimu Afrika?
Emitholampilo nasemahhovisi eMzansi, ukuphepha kusho ukwazi ukuthi **ngubani onomthwalo wemfanelo** uma i-AI ihumusha kabi izimpawu ngesiZulu noma ikhohlwa isiko lendawo. Ukuhlakanipha komuntu kuhlala kuyisihlangu sokugcina.`,
  },
  {
    id: 'demo-tabloid-bci-human-integration',
    type: 'tabloid',
    title: 'Brain-Computer Interfaces Enter Pivotal Human Trials: Neuralink vs. Synchron',
    titleZu: 'Ubuchwepheshe Bobuchopho Ne-AI Bungena Ekuhlolweni Okukhulu Kwabantu',
    subtitle:
      'Implantable threads and blood-vessel stents are moving from lab demos to clinical studies restoring speech, vision pathways, and digital independence.',
    subtitleZu:
      'Izintambo ezincane ezifakwa ebuchosheni namathuluzi afakwa emithanjeni yegazi asiza ekubuyiseleni inkulumo, ukubona nokuzimela kwedijithali.',
    creator: 'WACHAWI Bio-Tech Desk (Demo)',
    category: 'Human-AI Integration',
    city: 'Cape Town / Global',
    coverUrl: '/src/assets/images/tabloid_bci_integration_1798000628334.jpg',
    mediaUrl: '',
    duration: '5 min read',
    featured: false,
    published: true,
    authorUid: 'demo-editorial',
    createdAtLabel: 'Demo Edition',
    isStarterFallback: true,
    transparencyTag: true,
    sourceContextStamp: {
      trainingGeography: {
        en: 'Primarily US & UK clinical trial cohorts; minimal African patient accessibility trials to date.',
        zu: 'Ikakhulukazi izivivinyo zezempilo zase-US nase-UK; ukuhlolwa okuncane e-Afrika kuze kube manje.',
      },
      confidenceCaveat: {
        en: 'Early-stage assistive BCI research — not widely available public clinic hardware.',
        zu: 'Ucwaningo lokuqala lwe-BCI — alukatholakali kabanzi emitholampilo yomphakathi.',
      },
    },
    bodyMarkdown: `> **Editorial Demo Dispatch:** Sample feature exploring real-world Brain-Computer Interface (BCI) progress and what human-AI integration means for dignity and accessibility.

### Two Very Different Paths Into the Human Nervous System
Integrating AI with the human brain is no longer confined to university basements. Two leading engineering approaches have reached pivotal clinical evaluation:

1. **Direct Cortical Threads (Neuralink):** After initial human implants logged thousands of hours playing games, browsing the web, and running CAD design tools, Neuralink expanded internationally (including the GB-PRIME study) and secured regulatory momentum for its **LINK Pivotal Study**. FDA Breakthrough Device designations also highlight speech-restoration (*VOICE*) and visual-pathway (*Blindsight*) research.
2. **Endovascular Delivery (Synchron):** Synchron's **Stentrode** travels through the jugular vein without open-brain surgery or skull removal. In its *Command* clinical trials, the goal is lower procedural risk and broader accessibility for people living with severe paralysis.

### Low-Latency Bridges — Not Mind Reading
Despite sensational headlines, today's BCIs are focused on **restoring autonomy**, not replacing human thought. AI decoders translate narrow motor or speech-intent signals into cursor clicks, typed words, or assistive robotic movements. Mainstream device makers have even begun adding native BCI accessibility controls to standard operating systems.

### The Human Question We Must Keep Asking
As hardware gets quieter and more wearable, communities need honest conversations about **consent, long-term maintenance, and equal access**. A breakthrough that restores speech to someone with ALS is extraordinary — especially if ethical healthcare systems ensure it serves everyday people, not only the wealthiest.`,
    bodyMarkdownZu: `> **Isibonelo Sombiko:** Indaba yesibonelo ehlola intuthuko yangempela ye-Brain-Computer Interface (BCI) nokuhlanganiswa komuntu ne-AI.

### Izindlela Ezimbili Ezihlukene
1. **Izintambo Ezifakwa Ngqo Ebuchosheni (Neuralink):** Izivivinyo zisiza abantu abakhubazekile ukuthi basebenzise ikhompyutha, babuyisele izwi (*VOICE*) nokubona (*Blindsight*).
2. **Ukungena Ngemithambo Yegazi (Synchron):** I-*Stentrode* idlula emthanjeni wentamo ngaphandle kokuvula ugebhezi lwekhanda, okunciphisa ubungozi bokuhlinzwa.

### Ukubuyisela Ukuzimela — Hhayi Ukufunda Ingqondo
Le mishini ayifundi yonke imicabango yakho. I-AI isiza kuphela ukuguqula izimpawu zokunyakaza noma zokukhuluma zibe yimibhalo noma ukulawula imishini.

### Umbuzo Okumele Siwubuze Njalo
Njengoba ubuchwepheshe buqhubekela phambili, umphakathi kufanele uxoxe ngokuvunyelwa ngokukhululekile (*consent*), ukunakekelwa okungapheli nokulingana ekutholeni lolu sizo.`,
  },
  {
    id: 'demo-tabloid-wearables-health-loop',
    type: 'tabloid',
    title: 'Wearables Meet Clinic Triage: Keeping Humans in the Loop on Daily Health AI',
    titleZu: 'Amadivayisi Agqokwayo Namaklinikhi: Ukugcina Abantu Bephethe Kwezempilo',
    subtitle:
      'From morning pulse rings in Joburg to community nurse tablets, continuous AI signals help spot early trends — as long as clinicians make the final call.',
    subtitleZu:
      'Kusukela kumawashi empilo eGoli kuya kumaphilisi abahlengikazi, i-AI isiza ukubona izimpawu kusenesikhathi — kodwa abahlengikazi basebenza ngenqubo yabo.',
    creator: 'WACHAWI Health Literacy (Demo)',
    category: 'Human-AI Health',
    city: 'Johannesburg',
    coverUrl: '/src/assets/images/tabloid_wearable_health_1798000629637.jpg',
    mediaUrl: '',
    duration: '3 min read',
    featured: false,
    published: true,
    authorUid: 'demo-editorial',
    createdAtLabel: 'Demo Edition',
    isStarterFallback: true,
    transparencyTag: true,
    pauseProtocolOrigin: 'wearable',
    sourceContextStamp: {
      trainingGeography: {
        en: 'Consumer wearable baselines skew toward urban US/EU cohorts; verify against local KZN / SA clinic norms.',
        zu: 'Idatha yamawashi empilo igxile emadolobheni ase-US/EU; hlola ngokwezimo zeklinikhi zaseKZN / SA.',
      },
      confidenceCaveat: {
        en: 'Alerts are triage conversation starters only — never a standalone clinical diagnosis.',
        zu: 'Izixwayiso ziyizingxoxo zokuqala kuphela — azisona isifo noma isinqumo sikadokotela.',
      },
    },
    bodyMarkdown: `> **Editorial Demo Dispatch:** A companion story to the interactive Department of Health demos inside the **Living Bridge** tab.

### Everyday AI Is Already Wearing a Watch Strap
Most people will never need a surgical neural implant. For millions of South Africans, **human–AI integration begins on the wrist**: sleep trackers, heart-rate alerts, voice-assisted clinic check-ins, and smartphone cameras screening skin or eye changes.

### The Golden Rule: Signal First, Human Judgment Second
When wearable alerts connect directly to a nurse or GP, outcomes improve only when teams treat the alert as a **conversation starter**, never a diagnosis:

- **Context matters:** A resting heart-rate spike after climbing hills in Melville looks very different from sudden shortness of breath at rest.
- **False alarms cause stress:** Clear, calm explanations help patients know when to rest, when to re-check, and when to visit a clinic immediately.
- **Language shapes trust:** Health prompts written in clear English **and** isiZulu prevent dangerous misunderstandings about medication doses and warning signs.

Explore the **Living Bridge → Health AI Demos** tab to walk through 4 interactive Department of Health clinic scenarios.`,
    bodyMarkdownZu: `> **Isibonelo Sombiko:** Indaba ehambisana nezibonelo zeMnyango Wezempilo eziku-**Living Bridge**.

### I-AI Yansuku Zonke Isivele Isegqokwa Esandleni
Iningi labantu ngeke lidinge ukuhlinzwa. Kweziningi eNingizimu Afrika, ukuhlangana komuntu ne-AI kuqala ngamawashi empilo aqapha ukushaya kwenhliziyo, ukulala nezimpawu eziyixwayiso.

### Umthetho Omkhulu: Uphawu Kuqala, Isinqumo Somuntu Okwesibili
- **Isimo siyabaluleka:** Ukushaya kwenhliziyo okusheshayo emva kokugijima akufani nokuphelelwa umoya uhleli phansi.
- **Ukuxwayisa okungamanga kuyethusa:** Izincazelo ezicacile zisiza iziguli zazi ukuthi zingaphumula nini noma ziye nini eklinikhi.
- **Ulimi lwakha ukwethemba:** Ukwaziswa okucacile ngesiNgisi **nangesiZulu** kuvikela amaphutha emithini.`,
  },
  {
    id: 'demo-tabloid-neuro-privacy',
    type: 'tabloid',
    title: 'Who Owns Your Brain Data? The Rise of Neuro-Privacy Laws',
    titleZu: 'Ngubani Umnikazi Wemininingwane Yobuchopho Bakho? Imithetho Emisha',
    subtitle:
      'As consumer earbuds and medical implants read neural patterns, lawmakers are classifying brain signals as protected sensitive data.',
    subtitleZu:
      'Njengoba ama-earbud nemishini yezokwelapha ifunda amaphethini obuchopho, abashayimithetho bavikela le mininingwane njengeyimfihlo enkulu.',
    creator: 'WACHAWI Rights & Policy (Demo)',
    category: 'AI Safety',
    city: 'Pretoria / Global',
    coverUrl: '/src/assets/images/tabloid_neuro_privacy_bleed_1798000661414.jpg',
    mediaUrl: '',
    duration: '4 min read',
    featured: false,
    published: true,
    authorUid: 'demo-editorial',
    createdAtLabel: 'Demo Edition',
    isStarterFallback: true,
    transparencyTag: true,
    sourceContextStamp: {
      trainingGeography: {
        en: 'Statutory examples from North America & EU; South African POPIA neuro-data interpretation still evolving.',
        zu: 'Izibonelo zemithetho yaseNyakatho Melika ne-EU; ukuhunyushwa kwe-POPIA eNingizimu Afrika kusakhula.',
      },
      confidenceCaveat: {
        en: 'Transparency explainer on biometric/neural privacy trends — not formal legal advice.',
        zu: 'Incazelo yokucaca ngemibiko yobumfihlo bobuchopho — akusona iseluleko somthetho.',
      },
    },
    bodyMarkdown: `> **Editorial Demo Dispatch:** Exploring how privacy rights evolve when AI meets biometric and neural signals.

### Beyond Fingerprints and Passwords
Your browsing history reveals what you clicked. **Neural and biometric data** can hint at fatigue, stress, focus, or medical conditions before you even speak a word. That is why jurisdictions across North America (including California, Colorado, Connecticut, and Montana) have begun explicitly classifying **neural data as sensitive personal information**.

### Three Principles for Mind Sovereignty
As wearable EEG headbands and assistive BCIs become more common in Africa and worldwide, advocates highlight three practical guardrails:

1. **Purpose Limitation:** Signals gathered to move a wheelchair or steady a prosthetic should never be repackaged for targeted advertising.
2. **Local Processing First:** Whenever possible, decode sensitive signals directly on the user's device instead of streaming raw brain data to distant cloud servers.
3. **Right to Delete & Disconnect:** Users must always be able to revoke access, wipe stored profiles, and control their own assistive tools without vendor lock-in.

### Share Your Perspective
How comfortable are you with health wearables or neural interfaces? Head to **Community → Experiences** to share your story with everyone on WACHAWI.`,
    bodyMarkdownZu: `> **Isibonelo Sombiko:** Ukuhlola amalungelo obumfihlo lapho i-AI ihlangana nemininingwane yomzimba neyobuchopho.

### Ngale Kwezigxivizo Zeminwe
Imininingwane yobuchopho ingaveza ukukhathala, ukucindezeleka noma izinkinga zempilo ngaphambi kokuba ukhulume. Yingakho imithetho emisha emhlabeni iqala ukukhetha **imininingwane yobuchopho njengeyimfihlo ekhethekile**.

### Izimiso Ezintathu Zokuvikela Ingqondo Yakho
1. **Ukusetshenziswa Kwenhloso Eyodwa:** Imininingwane esetshenziselwa ukusiza ukuhamba noma impilo akufanele isetshenziselwe ukukhangisa.
2. **Ukucutshungulwa Kwedivayisi Yakho:** Gcina imininingwane ibalulekile ocingweni noma edivayisini yakho hhayi emafini akude.
3. **Ilungelo Lokususa:** Umsebenzisi kumele akwazi ukususa imininingwane yakhe noma nini.`,
  },
  {
    id: 'queued-music-clinic-voices',
    type: 'music',
    title: 'Clinic Choir & Acoustic Audio Note (Queued Post-Cutoff Drop)',
    titleZu: 'Ikhwaya Yeklinikhi Nomsindo Omfushane (Kusalinde Ukukhishwa)',
    subtitle:
      'Low-bandwidth placeholder (0 KB audio loaded). A short voice-memo soundtrack recorded with KZN youth health ambassadors is queued after the editorial cutoff.',
    subtitleZu:
      'Isikhala sedatha encane (0 KB). Ingoma emfushane yentsha yezempilo yaseKZN ilinde ukukhishwa ngemuva komnqamulajuqu.',
    creator: 'WACHAWI Audio Desk',
    category: 'Queued Drop',
    city: 'Durban / Zululand',
    coverUrl: '',
    mediaUrl: '',
    duration: 'TBD · Audio',
    featured: false,
    published: true,
    authorUid: 'demo-editorial',
    createdAtLabel: 'Queued',
    isStarterFallback: true,
    isQueuedPlaceholder: true,
    bodyMarkdown:
      'No heavy audio file is fetched on mobile connections yet. Once community consent checks are complete, this shelf will carry low-bitrate voice notes and Mzansi acoustic tracks.',
    bodyMarkdownZu:
      'Akukho fayela elikhulu lomsindo elilandwayo ocingweni okwamanje. Uma izimvume zomphakathi seziqediwe, le ngxenye izoba nemisindo efushane esebenzisa idatha encane.',
  },
  {
    id: 'queued-video-anima-mundi',
    type: 'video',
    title: 'Anima Mundi — 4-Step Pause Field Clip (Queued Post-Cutoff Drop)',
    titleZu: 'Anima Mundi — Isiqeshana Sezinyathelo Ezi-4 (Kusalinde Ukukhishwa)',
    subtitle:
      'Low-bandwidth placeholder (0 KB video loaded). Text-first walkthrough is ready in Living Bridge while the compressed mobile field clip is queued post-cutoff.',
    subtitleZu:
      'Isikhala sedatha encane (0 KB). Umhlahlandlela wombhalo usulungile ku-Living Bridge ngesikhathi ividiyo encane ilinde ukukhishwa.',
    creator: 'WACHAWI Field Desk',
    category: 'Queued Drop',
    city: 'Johannesburg / KZN',
    coverUrl: '',
    mediaUrl: '',
    duration: 'TBD · Video',
    featured: false,
    published: true,
    authorUid: 'demo-editorial',
    createdAtLabel: 'Queued',
    isStarterFallback: true,
    isQueuedPlaceholder: true,
    bodyMarkdown:
      'To protect mobile data budgets for rural health workers and youth testers, no auto-playing video is bundled here. Use the Living Bridge → Pause Protocol tab to review the full interactive flow offline.',
    bodyMarkdownZu:
      'Ukuvikela idatha yeselula yabasebenzi bezempilo nentsha, ayikho ividiyo elayishwayo lapha okwamanje. Sebenzisa i-Living Bridge → Inqubo Yokuma ukuze ubone inqubo ephelele ngaphandle kwe-inthanethi.',
  },
];
