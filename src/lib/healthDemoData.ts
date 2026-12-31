import type { BilingualText } from './i18n';

export type HealthDemoCategory =
  | 'triage'
  | 'community'
  | 'language'
  | 'operations';

export interface HealthDemoChoice {
  id: string;
  label: BilingualText;
  isRecommended: boolean;
  feedback: BilingualText;
}

export interface HealthDemoStep {
  phase: 'ai_signal' | 'human_pause' | 'shared_action';
  actorLabel: BilingualText;
  headline: BilingualText;
  detail: BilingualText;
  quote?: BilingualText;
}

export interface HealthDemoModule {
  id: string;
  order: number;
  category: HealthDemoCategory;
  categoryLabel: BilingualText;
  title: BilingualText;
  shortTitle: BilingualText;
  subtitle: BilingualText;
  facilitySetting: BilingualText;
  imageUrl: string;
  imageAlt: BilingualText;
  durationLabel: BilingualText;
  rolesInvolved: BilingualText[];
  steps: [HealthDemoStep, HealthDemoStep, HealthDemoStep];
  safeHabits: {
    doItem: BilingualText;
    dontItem: BilingualText;
  }[];
  practiceQuestion: BilingualText;
  choices: HealthDemoChoice[];
  linkedVerifierScenarioId?: string;
}

export const HEALTH_DEMO_ART = {
  triage: '/src/assets/images/health_demo_triage_3d_1797997868595.jpg',
  chw: '/src/assets/images/health_demo_chw_visit_1797997853241.jpg',
  intake: '/src/assets/images/health_demo_intake_desk_1797997867339.jpg',
  pharmacy: '/src/assets/images/health_demo_pharmacy_stock_1797997853008.jpg',
} as const;

export const HEALTH_DEMO_MODULES: HealthDemoModule[] = [
  {
    id: 'clinic-triage-infant',
    order: 1,
    category: 'triage',
    categoryLabel: {
      en: 'Clinic Triage',
      zu: 'Ukuhlolwa Eklinikhi',
    },
    title: {
      en: 'Clinic Triage & Infant Warning Signs',
      zu: 'Ukuhlolwa KwaseKlinikhi Nezinzwa Zokuxwayisa Zomntwana',
    },
    shortTitle: {
      en: 'Clinic Triage',
      zu: 'Ukuhlolwa Eklinikhi',
    },
    subtitle: {
      en: 'See why a nurse checks the living child first — even when a triage tablet suggests home rest.',
      zu: 'Bona ukuthi kungani umhlengikazi ehlola umntwana ophilayo kuqala — ngisho nalapho ithebhulethi iphakamisa ukuphumula ekhaya.',
    },
    facilitySetting: {
      en: 'Primary Healthcare Clinic · Triage Room',
      zu: 'Umtholampilo Wokunakekela Okuyisisekelo · Igumbi Lokuhlola',
    },
    imageUrl: HEALTH_DEMO_ART.triage,
    imageAlt: {
      en: 'A South African clinic nurse checking a toddler pulse while smiling warmly at the mother beside a glowing tablet',
      zu: 'Umhlengikazi waseNingizimu Afrika ehlola ukushaya kwenhliziyo yomntwana emamatheka nomama eduze kwethebhulethi ekhanyayo',
    },
    durationLabel: { en: '3 min demo', zu: 'Isibonelo semizuzu e-3' },
    rolesInvolved: [
      { en: 'Triage Nurse', zu: 'Umhlengikazi Wokuhlola' },
      { en: 'Mother / Caregiver', zu: 'Umama / Umnakekeli' },
      { en: 'Triage AI Tablet', zu: 'Ithebhulethi Ye-AI' },
    ],
    steps: [
      {
        phase: 'ai_signal',
        actorLabel: {
          en: 'AI Triage Assistant',
          zu: 'Umsizi We-AI Wokuhlola',
        },
        headline: {
          en: 'Tablet displays: “Mild upset — monitor at home for 24h.”',
          zu: 'Ithebhulethi ibonisa: “Isisu esincane — qaphela ekhaya amahora angama-24.”',
        },
        detail: {
          en: 'The system only received two tapped boxes (“loose stool” and “no reported rash”). It cannot see how quietly the baby is resting or hear the mother’s worry.',
          zu: 'Uhlelo luthole izibhakela ezimbili kuphela ezithintiwe (“uhudo oluncane” kanye “nokungabikho kokuqubuka”). Alukwazi ukubona indlela umntwana akhathele ngayo noma ukuzwa ukukhathazeka komama.',
        },
      },
      {
        phase: 'human_pause',
        actorLabel: {
          en: 'Nurse & Mother',
          zu: 'Umhlengikazi Nomama',
        },
        headline: {
          en: 'Nurse pauses, checks pulse & listens to the full story.',
          zu: 'Umhlengikazi uyama, ahlole ukushaya kwenhliziyo futhi alalele indaba ephelele.',
        },
        detail: {
          en: 'By gently checking the baby’s temperature, hydration, neck, and asking the mother in her own language, the nurse spots lethargy and repeated vomiting missing from the screen.',
          zu: 'Ngokuhlola ngokucophelela izinga lokushisa lomntwana, amanzi emzimbeni, intamo, nokubuza umama ngolimi lwakhe, umhlengikazi ubona ukukhandleka nokuhlanza okungaveli esikrinini.',
        },
        quote: {
          en: '“We never believe a screen over the living child sitting in front of us.”',
          zu: '“Asikaze sikholwe isikrini ngaphezu komntwana ophilayo ohlezi phambi kwethu.”',
        },
      },
      {
        phase: 'shared_action',
        actorLabel: {
          en: 'Department of Health Care Team',
          zu: 'Ithimba Lezempilo LoMnyango',
        },
        headline: {
          en: 'AI suggestion is overridden; child receives urgent care.',
          zu: 'Isiphakamiso se-AI siyaguqulwa; umntwana uthola usizo oluphuthumayo.',
        },
        detail: {
          en: 'The nurse records why the AI signal was overridden (vital signs + caregiver observation), escalates to the clinician immediately, and helps improve future triage checklists for the district.',
          zu: 'Umhlengikazi ubhala phansi isizathu sokuguqula uphawu lwe-AI (izimpawu zempilo + okubonwe umnakekeli), adlulisele kudokotela ngokushesha, asize ukuthuthukisa uhlelo lokuhlola esifundeni.',
        },
      },
    ],
    safeHabits: [
      {
        doItem: {
          en: 'Always inspect breathing, temperature, alertness, and caregiver concern first.',
          zu: 'Hlala uhlola ukuphefumula, ukushisa, ukuphaphama, nokukhathazeka komnakekeli kuqala.',
        },
        dontItem: {
          en: 'Never discharge a quiet or feverish child solely because a tablet shows green.',
          zu: 'Ungaze udedele umntwana othule noma onomkhuhlane ngenxa nje yokuthi ithebhulethi ibonisa okuluhlaza.',
        },
      },
      {
        doItem: {
          en: 'Log human overrides clearly so district health teams spot AI blind spots.',
          zu: 'Rekhoda ngokucacile uma umuntu eguqula isiphakamiso se-AI ukuze amathimba ezempilo abone amaphutha.',
        },
        dontItem: {
          en: 'Never hide or skip explaining a disagreement between nurse and software.',
          zu: 'Ungaze ufihle noma ugweme ukuchaza uma umhlengikazi nohlelo bengavumelani.',
        },
      },
    ],
    practiceQuestion: {
      en: 'A triage tablet labels a 9-month-old baby as “low urgency”, yet the baby is unusually drowsy and has vomited twice. What should the nurse do?',
      zu: 'Ithebhulethi ibeka umntwana onezinyanga eziyi-9 njengo “ngaphuthumi kakhulu”, kodwa umntwana uyozela kakhulu futhi uhlanze kabili. Kufanele enzeni umhlengikazi?',
    },
    choices: [
      {
        id: 'send-home',
        label: {
          en: 'Send the mother home with a pamphlet because the AI score is low.',
          zu: 'Thumela umama ekhaya nepheshana ngoba isikolo se-AI siphansi.',
        },
        isRecommended: false,
        feedback: {
          en: 'Unsafe. Drowsiness and repeated vomiting in an infant are danger signs that always override a low software prompt.',
          zu: 'Akuphephile. Ukuyozela nokuhlanza kaningi kumntwana kuyizimpawu eziyingozi ezihlala zingaphezu kwesiphakamiso esiphansi sohlelo.',
        },
      },
      {
        id: 'pause-escalate',
        label: {
          en: 'Pause, do a hands-on exam, override the tablet, and escalate urgently.',
          zu: 'Ima, uhlole umntwana ngezandla, uguqule isiphakamiso sethebhulethi, udlulisele ngokushesha.',
        },
        isRecommended: true,
        feedback: {
          en: 'Spot on! Living clinical observation and the caregiver’s account always lead. Logging the override also teaches the clinic team where the AI missed context.',
          zu: 'Kushaye emhlolweni! Ukuhlola komhlengikazi ngezandla nendaba yomnakekeli kuhlala kuhola. Ukurekhoda ukuguqulwa kufundisa nethimba laseklinikhi lapho i-AI ishode khona.',
        },
      },
      {
        id: 'retake-app',
        label: {
          en: 'Keep re-typing answers into the app until it changes color.',
          zu: 'Qhubeka uthayipha izimpendulo kuhlelo lokusebenza luze lushintshe umbala.',
        },
        isRecommended: false,
        feedback: {
          en: 'Too slow in a real clinic. Prioritize the living child first, then document what actually happened.',
          zu: 'Kuthatha isikhathi eside eklinikhi. Qala ngokusiza umntwana ophilayo kuqala, bese ubhala phansi okwenzekile.',
        },
      },
    ],
    linkedVerifierScenarioId: 'infant-care-triage',
  },
  {
    id: 'chw-home-visit',
    order: 2,
    category: 'community',
    categoryLabel: {
      en: 'Home Visits (CHW)',
      zu: 'Ukuvakasha Kwamakhaya',
    },
    title: {
      en: 'Community Health Worker Visits & Dignity',
      zu: 'Ukuvakashelwa Kwamakhaya Kabasebenzi Bezempilo Nesithunzi',
    },
    shortTitle: {
      en: 'CHW Home Visits',
      zu: 'Ukuvakasha Kwamakhaya',
    },
    subtitle: {
      en: 'Learn how AI reminders support chronic-care follow-ups without shaming families or ignoring home reality.',
      zu: 'Funda ukuthi izikhumbuzo ze-AI zisiza kanjani ukulandela imithi ngaphandle kokuhlazisa imindeni noma ukunganaki isimo sasekhaya.',
    },
    facilitySetting: {
      en: 'Ward-Based Outreach Team · Household Visit',
      zu: 'Ithimba Lezempilo LeWadi · Ukuvakasha Ekhaya',
    },
    imageUrl: HEALTH_DEMO_ART.chw,
    imageAlt: {
      en: 'A South African community health worker sitting warmly with a grandmother and granddaughter in a sunlit courtyard',
      zu: 'Umsebenzi wezempilo womphakathi ehlala nomndeni egcekeni elikhanyiswe ilanga eNingizimu Afrika',
    },
    durationLabel: { en: '3 min demo', zu: 'Isibonelo semizuzu e-3' },
    rolesInvolved: [
      { en: 'Community Health Worker', zu: 'Umsebenzi Wezempilo' },
      { en: 'Grandmother & Family', zu: 'Ugogo Nomndeni' },
      { en: 'Follow-Up Reminder App', zu: 'Uhlelo Lwesikhumbuzo' },
    ],
    steps: [
      {
        phase: 'ai_signal',
        actorLabel: {
          en: 'Clinic Follow-Up System',
          zu: 'Uhlelo Lokulandela LwaseKlinikhi',
        },
        headline: {
          en: 'Alert flags household: “Missed refill — high drop-off risk.”',
          zu: 'Isexwayiso sibonisa ikhaya: “Akazange alande imithi — ingozi enkulu yokuyeka.”',
        },
        detail: {
          en: 'An automated schedule marks the patient as “non-compliant” after two missed pickup dates without knowing about taxi fare shortages, heavy rain, or caring for grandchildren.',
          zu: 'Uhlelo oluzenzakalelayo lubhala isiguli njengesingalaleli ngemuva kwezinsuku ezimbili zokuphuthelwa ngaphandle kokwazi ngokuntuleka kwemali yetekisi noma ukunakekela abazukulu.',
        },
      },
      {
        phase: 'human_pause',
        actorLabel: {
          en: 'Community Health Worker',
          zu: 'Umsebenzi Wezempilo',
        },
        headline: {
          en: 'Sets the tablet aside and greets the household with respect.',
          zu: 'Ubeka ithebhulethi eceleni abingelele umndeni ngenhlonipho.',
        },
        detail: {
          en: 'Instead of reading a cold risk badge aloud, the CHW asks open questions, checks clean drinking water and food availability, and protects family privacy in front of neighbors.',
          zu: 'Esikhundleni sokufunda isexwayiso esibandayo phezulu, umsebenzi wezempilo ubuza imibuzo evulekile, ahlole amanzi ahlanzekile nokudla, futhi avikele imfihlo yomndeni.',
        },
        quote: {
          en: '“A missed clinic date is rarely stubbornness — often it is taxi fare, work, or food on the table.”',
          zu: '“Ukuphuthelwa usuku lweklinikhi akuvamile ukuba ngenkani — kuvame ukuba yimali yetekisi, umsebenzi, noma ukudla ekhaya.”',
        },
      },
      {
        phase: 'shared_action',
        actorLabel: {
          en: 'CHW, Family & Clinic Pharmacist',
          zu: 'Umsebenzi, Umndeni Nosokhemisi',
        },
        headline: {
          en: 'Moves pickup to a closer community point & notes clean care tips.',
          zu: 'Uhlelo luyiswa endaweni eseduze nomphakathi kuphathwe nemikhuba yokuhlanzeka.',
        },
        detail: {
          en: 'The CHW updates the record with real barriers (“transport needed”) so the clinic offers multi-month dispensing or a closer pickup point — using AI logistics to serve people kindly.',
          zu: 'Umsebenzi wezempilo uvuselela irekhodi ngezithiyo zangempela (“kudingeka izinto zokuhamba”) ukuze iklinikhi inikeze imithi yezinyanga eziningi noma indawo eseduze.',
        },
      },
    ],
    safeHabits: [
      {
        doItem: {
          en: 'Tilt tablets away from public view and ask permission before opening patient notes.',
          zu: 'Goba ithebhulethi kude nabantu abangahlangene ucele imvume ngaphambi kokuvula amanothi.',
        },
        dontItem: {
          en: 'Never read risk labels like “non-compliant” aloud in a household courtyard.',
          zu: 'Ungaze ufunde amagama anjengokuthi “akasaziqondi” noma “ongalaleli” phezulu egcekeni.',
        },
      },
      {
        doItem: {
          en: 'Replace blame labels with practical support notes (transport, food, water, work hours).',
          zu: 'Faka amanothi okusiza (izinto zokuhamba, ukudla, amanzi, amahora omsebenzi) esikhundleni sokugxeka.',
        },
        dontItem: {
          en: 'Never assume software timestamps tell the whole human story.',
          zu: 'Ungaze ucabange ukuthi izinsuku ezisohlwini zitshela yonke indaba yomuntu.',
        },
      },
    ],
    practiceQuestion: {
      en: 'An automated clinic list flags a grandmother as “high risk of dropping out.” When you arrive at her home with neighbors nearby, what comes first?',
      zu: 'Uhlu lweklinikhi oluzenzakalelayo lubeka ugogo njengonengozi yokuyeka imithi. Uma ufika ekhaya lakhe kukhona omakhelwane eduze, yini okufanele uyiqale?',
    },
    choices: [
      {
        id: 'read-alert',
        label: {
          en: 'Show the warning alert on the tablet straight away so everyone knows it is serious.',
          zu: 'Bonisa isexwayiso esikrinini ngokushesha ukuze bonke babone ukuthi sibucayi.',
        },
        isRecommended: false,
        feedback: {
          en: 'This breaks patient privacy and trust. Health AI alerts are internal prompts — never tools for public pressure.',
          zu: 'Lokhu kwephula imfihlo yesiguli nokuthembana. Izexwayiso ze-AI ezezisebenzi kuphela — akusizo izikhali zokuhlaza abantu.',
        },
      },
      {
        id: 'greet-private',
        label: {
          en: 'Greet warmly, ask for a quiet private moment, and listen for real-life barriers.',
          zu: 'Bingelela ngomusa, ucele isikhathi esiyimfihlo, ulalele izithiyo zangempela.',
        },
        isRecommended: true,
        feedback: {
          en: 'Excellent! Respectful conversation protects privacy and uncovers solvable reasons like transport costs or clinic queue times.',
          zu: 'Kuhle kakhulu! Ingxoxo enenhlonipho ivikela imfihlo futhi ithola izizathu ezixazululekayo njengemali yetekisi noma ulayini omude.',
        },
      },
      {
        id: 'mark-absent',
        label: {
          en: 'Close the task on the phone without asking questions.',
          zu: 'Vala umsebenzi efonini ngaphandle kokubuza imibuzo.',
        },
        isRecommended: false,
        feedback: {
          en: 'Skipping the listening step leaves the family without support and puts inaccurate data back into the health system.',
          zu: 'Ukweqa isinyathelo sokulalela kushiya umndeni ungenalo usizo futhi kufake idatha engalungile ohlelweni lwezempilo.',
        },
      },
    ],
    linkedVerifierScenarioId: 'hygiene-stewardship',
  },
  {
    id: 'multilingual-intake-desk',
    order: 3,
    category: 'language',
    categoryLabel: {
      en: 'Language & Intake',
      zu: 'Ulimi Nokubhalisa',
    },
    title: {
      en: 'Multilingual Clinic Intake & Read-Back',
      zu: 'Ukubhalisa Kwezilimi Eziningi Nokufundela Emuva',
    },
    shortTitle: {
      en: 'Language Intake',
      zu: 'Ulimi Nokubhalisa',
    },
    subtitle: {
      en: 'Prevent lost-in-translation errors by confirming isiZulu phrases with the patient before saving.',
      zu: 'Vimbela amaphutha okuhumusha ngokuqinisekisa amagama esiZulu nesiguli ngaphambi kokuwagcina.',
    },
    facilitySetting: {
      en: 'Public Clinic Reception · Multilingual Desk',
      zu: 'Ihhovisi Lokwamukela Eklinikhi · Itafula Lezilimi',
    },
    imageUrl: HEALTH_DEMO_ART.intake,
    imageAlt: {
      en: 'A welcoming South African clinic clerk listening attentively to an elderly grandmother while a golden soundwave bridges voice and written notes',
      zu: 'Unobhala waseklinikhi elalele ugogo ngenhlonipho ngesikhathi amagagasi omsindo ehlanganisa izwi namanothi abhaliwe',
    },
    durationLabel: { en: '2 min demo', zu: 'Isibonelo semizuzu e-2' },
    rolesInvolved: [
      { en: 'Clinic Intake Clerk', zu: 'Unobhala Wokubhalisa' },
      { en: 'Elder / Patient', zu: 'Ugogo / Isiguli' },
      { en: 'Voice-to-Text AI Tool', zu: 'Ithuluzi Lezwi Liya Emibhalweni' },
    ],
    steps: [
      {
        phase: 'ai_signal',
        actorLabel: {
          en: 'Voice-to-Text Draft',
          zu: 'Umbhalo Wokuqala Wezwi',
        },
        headline: {
          en: 'Auto-translator flattens a rich isiZulu description into one word.',
          zu: 'Umhumushi ozenzakalelayo ufingqa incazelo ecebile yesiZulu ibe yigama elilodwa.',
        },
        detail: {
          en: 'The grandmother describes deep chest heaviness, cold sweats at night, and family history in isiZulu. The automated transcript only outputs “mild cough — English dropdown.”',
          zu: 'Ugogo uchaza ukusindwa kwesifuba, ukujuluka ebusuku, nomlando womndeni ngesiZulu. Umbhalo ozenzakalelayo ukhipha kuphela ukuthi “ukhwehlela okuncane”.',
        },
      },
      {
        phase: 'human_pause',
        actorLabel: {
          en: 'Clerk & Elder',
          zu: 'Unobhala Nogogo',
        },
        headline: {
          en: 'Reads the note back aloud in isiZulu and keeps key words verbatim.',
          zu: 'Ufundela inothi emuva ngesiZulu futhi agcine amagama abalulekile njengoba enjalo.',
        },
        detail: {
          en: 'The clerk asks: “Did I capture everything accurately in your words?” The grandmother adds the night-sweat detail that changes how fast the nurse must see her.',
          zu: 'Unobhala uyabuza: “Ngikubhale kahle konke ngamazwi akho na?” Ugogo engeza indaba yokujuluka ebusuku eshintsha isivinini okufanele umhlengikazi ambone ngaso.',
        },
        quote: {
          en: '“Some lived descriptions lose their truth when squeezed into a single English box.”',
          zu: '“Ezinye izincazelo zokuphila zilahlekelwa yiqiniso lazo uma zicindezelwa ebhokisini elilodwa lesiNgisi.”',
        },
      },
      {
        phase: 'shared_action',
        actorLabel: {
          en: 'Patient File & Clinician',
          zu: 'Ifayela Lesiguli Nodokotela',
        },
        headline: {
          en: 'Saves both the isiZulu phrase and confirmed English summary.',
          zu: 'Kugcinwa kokubili umusho wesiZulu nesifinyezo sesiNgisi esiqinisekisiwe.',
        },
        detail: {
          en: 'Now the doctor or nurse sees the exact patient phrasing alongside the clean summary — zero guesswork, faster care, and respectful informed consent.',
          zu: 'Manje udokotela noma umhlengikazi ubona amazwi angempela esiguli kanye nesifinyezo esicacile — akukho ukuqagela, nokunakekelwa okusheshayo.',
        },
      },
    ],
    safeHabits: [
      {
        doItem: {
          en: 'Always read AI-transcribed notes back in the patient’s preferred language.',
          zu: 'Hlala ufundela emuva amanothi abhalwe yi-AI ngolimi oluthandwa yisiguli.',
        },
        dontItem: {
          en: 'Never hit “Save & Submit” on auto-translated symptoms without confirmation.',
          zu: 'Ungaze ucindezele ukuthi “Gcina” ezimpawini ezihunyushwe ngokuzenzakalelayo ngaphandle kokuqinisekisa.',
        },
      },
      {
        doItem: {
          en: 'Keep the original isiZulu or Sesotho expression beside the English summary.',
          zu: 'Gcina umusho wokuqala wesiZulu noma wesiSotho eduze kwesifinyezo sesiNgisi.',
        },
        dontItem: {
          en: 'Never erase meaningful words just because a dropdown lacks an exact match.',
          zu: 'Ungaze usule amagama abalulekile ngenxa nje yokuthi uhlu alunawo umfanekiso oqondile.',
        },
      },
    ],
    practiceQuestion: {
      en: 'An AI speech tool converts an elder’s isiZulu explanation into “general tiredness.” What is the safest next step?',
      zu: 'Ithuluzi lezwi le-AI liguqula incazelo kagogo yesiZulu libe “ukukhathala okujwayelekile”. Yisiphi isinyathelo esiphephile esilandelayo?',
    },
    choices: [
      {
        id: 'save-as-is',
        label: {
          en: 'Save “general tiredness” immediately to keep the queue moving.',
          zu: 'Gcina “ukukhathala okujwayelekile” ngokushesha ukuze ulayini uhambe.',
        },
        isRecommended: false,
        feedback: {
          en: 'Speed without accuracy harms care. Key symptoms like night sweats or chest pain could be hidden.',
          zu: 'Isivinini esingenawo ukunemba siyalimaza. Izimpawu ezibalulekile njengokujuluka ebusuku noma ubuhlungu besifuba zingafihleka.',
        },
      },
      {
        id: 'read-back',
        label: {
          en: 'Read it back in isiZulu, correct missing details, and keep the original phrase.',
          zu: 'Kufundele emuva ngesiZulu, ulungise okushodayo, ugcine umusho wokuqala.',
        },
        isRecommended: true,
        feedback: {
          en: 'Correct! The human read-back step catches translation gaps and respects the patient’s own voice.',
          zu: 'Kunjalo! Ukufundela emuva komuntu kubamba amaphutha okuhumusha futhi kuhlonipha izwi lesiguli.',
        },
      },
      {
        id: 'ask-english-only',
        label: {
          en: 'Ask the elder to speak only English so the software understands better.',
          zu: 'Cela ugogo akhulume isiNgisi kuphela ukuze uhlelo luqonde kangcono.',
        },
        isRecommended: false,
        feedback: {
          en: 'Technology must serve the patient’s language — patients should never be forced to shrink their story for a machine.',
          zu: 'Ubuchwepheshe kufanele busize ulimi lwesiguli — iziguli akufanele ziphoqwe ukufingqa izindaba zazo ngenxa yomshini.',
        },
      },
    ],
    linkedVerifierScenarioId: 'vernacular-intake',
  },
  {
    id: 'pharmacy-stock-forecast',
    order: 4,
    category: 'operations',
    categoryLabel: {
      en: 'Pharmacy & Stock',
      zu: 'Ikhemisi Nesitokwe',
    },
    title: {
      en: 'Medicine Stock Forecasts & Clinic Reality',
      zu: 'Izibikezelo Zesitokwe Semithi Neqiniso Laseklinikhi',
    },
    shortTitle: {
      en: 'Pharmacy Stock',
      zu: 'Ikhemisi Nesitokwe',
    },
    subtitle: {
      en: 'Pair AI demand charts with physical shelf counts and local school/weather news before ordering stock.',
      zu: 'Hlanganisa amashadi esidingo se-AI nokubalwa kwesitokwe emashalofini nezindaba zendawo ngaphambi koku-oda imithi.',
    },
    facilitySetting: {
      en: 'District Health Clinic · Pharmacy Store',
      zu: 'Umtholampilo Wesifunda · Isitolo Semithi',
    },
    imageUrl: HEALTH_DEMO_ART.pharmacy,
    imageAlt: {
      en: 'A South African pharmacist and clinic manager standing side by side comparing real medicine boxes with a calm gold-and-cerulean forecast display',
      zu: 'Usokhemisi nomphathi wesikhungo sezempilo baseNingizimu Afrika beqathanisa amabhokisi emithi angempela nesibikezelo esikhanyayo',
    },
    durationLabel: { en: '2 min demo', zu: 'Isibonelo semizuzu e-2' },
    rolesInvolved: [
      { en: 'District Pharmacist', zu: 'Usokhemisi Wesifunda' },
      { en: 'Clinic Manager', zu: 'Umphathi Weklinikhi' },
      { en: 'Stock Forecast AI', zu: 'I-AI Yesibikezelo Sesitokwe' },
    ],
    steps: [
      {
        phase: 'ai_signal',
        actorLabel: {
          en: 'Supply Forecast Dashboard',
          zu: 'Ibhodi Lezibikezelo Zokuhlinzekwa',
        },
        headline: {
          en: 'Model predicts lower ORS & antibiotic demand this month.',
          zu: 'Uhlelo lubikezela isidingo esiphansi se-ORS nama-antibiotic kule nyanga.',
        },
        detail: {
          en: 'The forecast relies on last year’s dry-season clinic orders and has no live feed on a nearby water-pipe interruption affecting two wards.',
          zu: 'Isibikezelo sisekelwe kuma-oda onyaka odlule enkathini eyomile futhi asinalwazi ngokuphazamiseka kwepayipi lamanzi okuthinte amawadi amabili.',
        },
      },
      {
        phase: 'human_pause',
        actorLabel: {
          en: 'Pharmacist & Manager',
          zu: 'Usokhemisi Nomphathi',
        },
        headline: {
          en: 'Walks the physical shelves and checks local community reports.',
          zu: 'Bahlola amashalofu emithi ngokoqobo bahlole nemibiko yomphakathi wendawo.',
        },
        detail: {
          en: 'Together they verify expiry dates, count open cartons by hand, and factor in the water outage — spotting a likely rise in dehydration cases before it hits the waiting room.',
          zu: 'Ndawonye baqinisekisa izinsuku zokuphelelwa yisikhathi, babale amabhokisi ngezandla, babheke nokuphazamiseka kwamanzi — bebona isidingo esingakhuphuka singakafiki eklinikhi.',
        },
        quote: {
          en: '“Forecasts look backward; clinic managers and pharmacists also look out the window.”',
          zu: '“Izibikezelo zibheka emuva; abaphathi bezempilo nosokhemisi babheka nangaphandle efasiteleni.”',
        },
      },
      {
        phase: 'shared_action',
        actorLabel: {
          en: 'District Pharmacy Team',
          zu: 'Ithimba Lekhemisi Lesifunda',
        },
        headline: {
          en: 'Adjusts order upward, keeps oral rehydration ready & alerts nurses.',
          zu: 'Balungisa i-oda likhuphuke, balungiselele i-ORS futhi baxwayise abahlengikazi.',
        },
        detail: {
          en: 'The AI still speeds up baseline calculations, while human judgment prevents stock-outs and keeps families safe during unexpected local events.',
          zu: 'I-AI isasheshisa izibalo eziyisisekelo, kodwa ukwahlulela komuntu kuvimbela ukuphela kwemithi futhi kuphephise imindeni.',
        },
      },
    ],
    safeHabits: [
      {
        doItem: {
          en: 'Always combine software forecasts with physical shelf counts and local ward news.',
          zu: 'Hlala uhlanganisa izibikezelo zohlelo nokubalwa kwemithi emashalofini nezindaba zewadi.',
        },
        dontItem: {
          en: 'Never approve auto-orders solely from last year’s spreadsheet.',
          zu: 'Ungaze uvume ama-oda azenzakalelayo asekelwe kuphela kumathebula onyaka odlule.',
        },
      },
      {
        doItem: {
          en: 'Record why the order changed so future forecasts learn local seasonal shifts.',
          zu: 'Rekhoda ukuthi kungani i-oda lishintshiwe ukuze izibikezelo zesikhathi esizayo zifunde.',
        },
        dontItem: {
          en: 'Never assume silence in the data means zero need in the community.',
          zu: 'Ungaze ucabange ukuthi ukuthula kwedatha kusho ukuthi asikho isidingo emphakathini.',
        },
      },
    ],
    practiceQuestion: {
      en: 'An AI dashboard recommends reducing oral rehydration solution (ORS) orders right as two nearby areas report a water outage. What should the clinic manager do?',
      zu: 'Ibhodi le-AI liphakamisa ukunciphisa ama-oda e-ORS kanye ngesikhathi izindawo ezimbili eziseduze zibika ukunqamuka kwamanzi. Kufanele enzeni umphathi weklinikhi?',
    },
    choices: [
      {
        id: 'follow-forecast',
        label: {
          en: 'Accept the lower order to follow the model strictly.',
          zu: 'Yamukela i-oda eliphansi ukuze ulandele imodeli ngokuqinile.',
        },
        isRecommended: false,
        feedback: {
          en: 'Risky. Models cannot see sudden water outages or school events — blind acceptance risks a preventable clinic stock-out.',
          zu: 'Kuyingozi. Amamodeli awakwazi ukubona ukunqamuka kwamanzi okungazelelwe — ukuvuma ngaphandle kokucabanga kungabangela ukuphela kwemithi.',
        },
      },
      {
        id: 'adjust-local',
        label: {
          en: 'Verify shelf stock by hand, override upward, and note the local water outage.',
          zu: 'Hlola isitokwe emashalofini ngezandla, wandise i-oda, ubhale ngokunqamuka kwamanzi.',
        },
        isRecommended: true,
        feedback: {
          en: 'Well done! Pairing fast AI math with real-world community awareness keeps essential medicines ready when families need them.',
          zu: 'Wenze kahle! Ukuhlanganisa izibalo ezisheshayo ze-AI nokuqwashisa ngomphakathi kugcina imithi ebalulekile ilungile.',
        },
      },
      {
        id: 'wait-next-month',
        label: {
          en: 'Wait until next month’s report confirms higher cases before ordering.',
          zu: 'Linda kuze kube yilapho umbiko wenyanga ezayo uqinisekisa iziguli eziningi.',
        },
        isRecommended: false,
        feedback: {
          en: 'Waiting turns a preventable risk into an emergency. Acting early with human context saves clinic stress and protects children.',
          zu: 'Ukulinda kushintsha ingozi evimbekayo ibe yisimo esiphuthumayo. Ukuthatha isinyathelo kusenesikhathi kuvikela izingane.',
        },
      },
    ],
  },
];
