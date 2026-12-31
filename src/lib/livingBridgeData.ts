import type {
  GlossaryTerm,
  InsightSection,
  StoryboardScene,
  VerificationCheckDefinition,
  VerificationScenario,
} from '../types/livingBridge';

export const LIVING_BRIDGE_ART = {
  hero: '/src/assets/images/living_verification_hero_1797996824557.jpg',
  scene1: '/src/assets/images/storyboard_scene1_outsider_1797996825137.jpg',
  scene2: '/src/assets/images/storyboard_scene2_pause_1797996826674.jpg',
  scene3: '/src/assets/images/storyboard_scene3_harmony_1797996826645.jpg',
} as const;

export const VERIFICATION_CHECKS: VerificationCheckDefinition[] = [
  {
    id: 'living_observation',
    label: 'Living Observation',
    question: 'Have you looked closely at the real person or lived context?',
    guidance:
      'Check physical signs, tone, and household reality before acting on a screen recommendation.',
    sourceQuote:
      '“These kids, they can’t believe a technology over the flesh that is living.”',
  },
  {
    id: 'context_fit',
    label: 'Context & Body Fit',
    question: 'Does this guidance fit local exposure, diet, genes, and hygiene?',
    guidance:
      'An imported protocol may assume conditions that do not match this household or clinic.',
    sourceQuote:
      '“Because of the different exposure, different genes as well, we are not necessarily the same.”',
  },
  {
    id: 'language_nuance',
    label: 'Language & Nuance',
    question: 'Did translation into English or jargon flatten important meaning?',
    guidance:
      'Record the original phrase in Sesotho, Sepedi, or isiZulu if English words feel incomplete.',
    sourceQuote:
      '“I keep saying it. I never find English words to explain some of the things you say.”',
  },
  {
    id: 'mutual_stewardship',
    label: 'Mutual Stewardship',
    question: 'Does this choice respect both traditions and verify practitioner safety?',
    guidance:
      'Avoid false hierarchies and verify hygiene, transparency, and what enters the body.',
    sourceQuote:
      '“It’s two different customs that happened to be in our land… we have never been in a position to compare which one works better.”',
  },
];

export const SEED_SCENARIOS: VerificationScenario[] = [
  {
    id: 'infant-care-triage',
    title: 'Infant Care & Warning-Sign Triage',
    domain: 'Infant Care',
    aiSignal:
      'Standard triage protocol suggests home rest and monitoring for mild stomach upset over the next 24 hours.',
    aiConfidenceNote: 'Model trained mostly on urban adult and northern-hemisphere datasets.',
    humanContext:
      'Caregiver observes green stool, vomiting, fever, lethargy, inability to hold the head up, weight loss, and a red mark behind the neck.',
    suggestedLanguageNote:
      'Elder describes "green dirt that the baby is born with" alongside weakness — signals needing urgent in-person evaluation.',
    warningFlag:
      'High-stakes infant lethargy or vomiting requires urgent clinical examination alongside family consultation.',
  },
  {
    id: 'hygiene-stewardship',
    title: 'Dietary & Practitioner Hygiene Check',
    domain: 'Community Stewardship',
    aiSignal:
      'Automated chatbot lists local herbal cleansing options without asking about preparation hygiene, water boiling, or the child’s age.',
    aiConfidenceNote: 'Generated summary lacks local safety vetting and ingredient disclosure.',
    humanContext:
      'Family emphasizes boiled milk instead of raw milk, cooked vegetables, avoiding greasy takeaways, and warning against unhygienic places.',
    suggestedLanguageNote:
      'Active gatekeeping means questioning both undisclosed clinic medicines and unverified practitioners.',
    warningFlag:
      'Never give unverified mixtures or unboiled liquids to an infant; verify hygiene and full disclosure first.',
  },
  {
    id: 'vernacular-intake',
    title: 'Lost-in-Translation Symptom Intake',
    domain: 'Language & Translation',
    aiSignal:
      'Voice-to-text form maps a grandmother’s vernacular description into a single generic English dropdown label.',
    aiConfidenceNote: 'Automated transcription renders phonetic vernacular terms inaccurately.',
    humanContext:
      'Speaker explicitly notes that English lacks exact words for what they observe in the household and asks to pause before confirming.',
    suggestedLanguageNote:
      'Capture the spoken phrase in Sesotho/Sepedi or isiZulu verbatim and ask the elder to confirm meaning.',
    warningFlag:
      'Forcing lived intuition into rigid English checkboxes removes critical diagnostic context.',
  },
];

export const BUILT_IN_GLOSSARY: GlossaryTerm[] = [
  {
    id: 'term-living-flesh',
    category: 'Discernment',
    en: 'The flesh that is living',
    st: 'Nama e phelang',
    zu: 'Inyama ephilayo',
    meaning:
      'Embodied human presence, observation, and lived care that cannot be replaced by a disembodied screen.',
    aiMisses:
      'Models treat text tokens as complete reality and cannot feel a pulse, read family hesitation, or witness a child’s energy.',
    isBuiltIn: true,
  },
  {
    id: 'term-pause-threshold',
    category: 'Governance',
    en: 'Pause and look closely',
    st: 'Ema hanyane, u shebisise',
    zu: 'Sima kancane, sibhekisise',
    meaning:
      'The deliberate pause before tapping Accept — checking the living person and asking what is missing.',
    aiMisses:
      'Software defaults optimize for speed and frictionless one-click approval, rewarding blind acceptance over reflection.',
    isBuiltIn: true,
  },
  {
    id: 'term-signal-not-command',
    category: 'Governance',
    en: 'A signal, not a command',
    st: 'Letšoao, eseng taelo',
    zu: 'Uphawu, hhayi umyalo',
    meaning:
      'Technology may illuminate possibilities quickly, while mothers, nurses, and elders keep the right to decide.',
    aiMisses:
      'Confidence badges like “99% confident” carry implied authority that discourages questioning.',
    isBuiltIn: true,
  },
  {
    id: 'term-soil-and-context',
    category: 'Epistemology',
    en: 'Walked our soil and met our children',
    st: 'Tsamaea mobung oa rona le ho kopana le bana ba rona',
    zu: 'Hamba emhlabathini wethu futhi uhlangane nezingane zethu',
    meaning:
      'Local grounding in environment, food, lineage, and everyday household conditions.',
    aiMisses:
      'Imported datasets generalize northern-hemisphere baselines onto South African families without checking context.',
    isBuiltIn: true,
  },
  {
    id: 'term-generational-science',
    category: 'Epistemology',
    en: 'Tested generational observation',
    st: 'Tsebo e lekiloe melokong e mengata',
    zu: 'Ulwazi oluhloliwe ezizukulwaneni',
    meaning:
      'Knowledge validated through practical household survival, neighbor confirmation, and careful elder stewardship.',
    aiMisses:
      'Systems often dismiss knowledge outside English peer-reviewed PDFs as superstition instead of empirical observation.',
    isBuiltIn: true,
  },
  {
    id: 'term-inside-the-body',
    category: 'Infant Care',
    en: 'Ask what goes inside the body',
    st: 'Botsa hore na ke eng e kenang ’meleng oa hae',
    zu: 'Buza ukuthi yini engena emzimbeni wayo',
    meaning:
      'Active gatekeeping of hygiene, boiled milk, cooked food, and disclosure of any medicine or remedy.',
    aiMisses:
      'Generic answers skip practical household safety questions about water, oils, disclosure, and practitioner hygiene.',
    isBuiltIn: true,
  },
  {
    id: 'term-two-customs',
    category: 'Discernment',
    en: 'Two customs on our land (no false hierarchy)',
    st: 'Litloaelo tse peli naheng ea rona',
    zu: 'Amasiko amabili ezweni lethu',
    meaning:
      'Holding ancestral wisdom and clinical medicine with honesty instead of forcing a simplistic contest over which is “better.”',
    aiMisses:
      'Ranking systems try to collapse distinct ways of knowing into a single leaderboard score.',
    isBuiltIn: true,
  },
];

export const STORYBOARD_SCENES: StoryboardScene[] = [
  {
    id: 'scene-1',
    number: 1,
    title: 'The Arrival of the Confident Outsider',
    startSec: 0,
    endSec: 25,
    timingLabel: '0:00 – 0:25',
    imageUrl: LIVING_BRIDGE_ART.scene1,
    imageAlt:
      '3D animation still of a rural South African nurse, mother with toddler, and a glowing cerulean AI crystal projecting a generic chart',
    visualDirection:
      'The floating cerulean AI crystal descends into the star-white space, projecting a glowing blue hologram of a generic textbook child — not matching the toddler in the mother’s arms — and flashing a confident recommendation.',
    voiceover: {
      en: 'When a new voice arrives from far away, it speaks loudly and with certainty—even when it has never walked our soil, tasted our food, or met our children. In our clinics, an algorithm can feel like that outsider: confident, glowing, and sure of its answer.',
      st: 'Ha lentsoe le lecha le fihla le tsoa hole, le bua ka matla le ka kholiseho—leha le so ka le tsamaea mobung oa rona, le so ka le latsoa lijo tsa rona, kapa le so ka le kopana le bana ba rona.',
      zu: 'Lapho izwi elisha lifika livela kude, likhuluma kakhulu futhi ngokuzethemba—nakuba lingakaze lihambe emhlabathini wethu, linambithe ukudla kwethu, noma lihlangane nezingane zethu.',
    },
    collaborationTakeaway:
      'Notice when AI sounds certain without local context or lived observation.',
  },
  {
    id: 'scene-2',
    number: 2,
    title: 'The Pause at the Threshold',
    startSec: 25,
    endSec: 55,
    timingLabel: '0:25 – 0:55',
    imageUrl: LIVING_BRIDGE_ART.scene2,
    imageAlt:
      '3D animation close-up of the nurse gently checking the toddler pulse beside boiled vegetables and warm milk as golden threads meet a blue ring',
    visualDirection:
      'Close-up on the nurse’s thoughtful face. Instead of tapping “Accept,” she gently checks the toddler’s pulse while the mother gestures toward a woven basket of boiled vegetables and warm milk. Golden threads rise to form a glowing geometric pause ring.',
    voiceover: {
      en: 'Our elders taught us to pause. To look closely at the living child. To ask what goes inside their body, and what language is lost when we only translate our lives into numbers. A machine can offer a signal, but it should never command blind obedience.',
      st: 'Baholo ba rona ba re rutile ho ema hanyane. Ho shebisisa ngoana ea phelang. Ho botsa hore na ke eng e kenang ’meleng oa hae. Mochini o ka fana ka letšoao, empa ha oa lokela ho re laela re sa botsisise.',
      zu: 'Abadala bethu basifundise ukuthi sime kancane. Sibhekisise ingane ephilayo. Sibuze ukuthi yini engena emzimbeni wayo. Umshini ungasinika uphawu, kodwa akufanele usiyalele ngaphandle kokucabangisisa.',
    },
    collaborationTakeaway:
      'Build intentional pause steps where humans inspect evidence, hygiene, and lost language.',
  },
  {
    id: 'scene-3',
    number: 3,
    title: 'Living Verification',
    startSec: 55,
    endSec: 80,
    timingLabel: '0:55 – 1:20',
    imageUrl: LIVING_BRIDGE_ART.scene3,
    imageAlt:
      '3D animation still of balanced warm gold and cerulean light rings glowing respectfully between the nurse, mother with toddler, and crystal monolith',
    visualDirection:
      'The nurse turns toward the AI crystal calmly. The harsh cerulean glare softens into a warm, balanced gold-and-blue glow. The rigid foreign chart dissolves into open question marks, listening waves, and local symbols as the machine learns to wait for human judgment.',
    voiceover: {
      en: 'Technology can help us see faster. But only the flesh that is living—our mothers, our nurses, and our communities—holds the wisdom and the right to decide.',
      st: 'Theknoloji e ka re thusa ho bona kapele. Empa ke nama e phelang feela—bo-’mè ba rona, baoki ba rona, le sechaba sa rona—e nang le bohlale le tokelo ea ho etsa qeto.',
      zu: 'Ubuchwepheshe bungasisiza ukubona ngokushesha. Kodwa yinyama ephilayo kuphela—omama bethu, abahlengikazi bethu, nomphakathi wethu—enokuhlakanipha nelungelo lokuthatha isinqumo.',
    },
    collaborationTakeaway:
      'AI listens and surfaces signals faster; living human communities hold the final decision.',
  },
];

export const STORYBOARD_TOTAL_SECONDS = 80;

export const TRANSCRIPT_INSIGHTS: InsightSection[] = [
  {
    id: 'epistemology',
    number: '01',
    title: 'Core Epistemological Framework',
    subtitle:
      'Intergenerational knowledge as tested, observational science rooted in household survival.',
    points: [
      {
        heading: 'Experimentation & Continuity',
        body: 'Validation happens when a remedy works inside a household, neighbors confirm it, and elders pass it down before death so life-saving knowledge is not lost.',
        quote:
          '“Our forefathers saw something… it worked practically. And then they continued with it generation to generation.”',
      },
      {
        heading: 'Refusal of False Hierarchies',
        body: 'Rather than forcing a contest between traditional healing and Western clinical medicine, the elder frames them as two distinct customs coexisting on the land.',
        quote:
          '“I don’t think it’s logical to compare the two because it’s two different customs that happened to be in our land.”',
      },
      {
        heading: 'Historical Disruption (1652)',
        body: 'Colonial customs and medical systems reshaped institutions without erasing the ancestral observational frameworks that predated hospitals.',
      },
    ],
  },
  {
    id: 'outsider-ai',
    number: '02',
    title: 'Scepticism Toward the Outsider Algorithm',
    subtitle:
      'Three principled cautions voiced directly in the Johannesburg family transcripts.',
    points: [
      {
        heading: 'Distrust of Disembodied Tech',
        body: 'Technology refines the same soil ancestors worked by hand, yet remains physically and spiritually detached from living care.',
        quote:
          '“These kids, they can’t believe a technology over the flesh that is living.”',
      },
      {
        heading: 'Genetic & Contextual Difference',
        body: 'Imported protocols and undisclosed ingredients cannot be applied blindly across different exposures, environments, and households.',
        quote:
          '“Because of the different exposure, different genes as well, we are not necessarily the same.”',
      },
      {
        heading: 'Language as a Site of Power Loss',
        body: 'Forcing vernacular diagnostic observation into English clinical jargon strips away nuance that matters to family safety.',
        quote:
          '“I keep saying it. I never find English words to explain some of the things you say.”',
      },
    ],
  },
  {
    id: 'infant-care',
    number: '03',
    title: 'Practical Tension in High-Stakes Care',
    subtitle:
      'Grounded insights from the companion intergenerational consultation (Malerato Kekana data).',
    points: [
      {
        heading: 'Constellation of Observation',
        body: 'Caregivers read connected physical signs together—green stool, constipation, vomiting, fever, lethargy, inability to hold the head up, weight loss, and a red mark behind the neck.',
      },
      {
        heading: 'Dietary & Hygiene Stewardship',
        body: 'Everyday prevention focuses on boiled milk rather than raw milk, garlic, well-cooked vegetables, and avoiding heavy greasy takeaways that overwhelm infant digestion.',
      },
      {
        heading: 'Active Gatekeeping of Both Systems',
        body: 'The family rejects blind trust in traditional practitioners too—warning against unhygienic places and demanding vigilance over everything entering a child’s body.',
      },
    ],
  },
  {
    id: 'governance',
    number: '04',
    title: 'Design Rules for Human–AI Collaboration',
    subtitle:
      'How this workspace turns the transcript findings into daily operating habits.',
    points: [
      {
        heading: 'Always Include a Pause Ring',
        body: 'Present AI suggestions as tentative signals paired with human verification questions instead of one-click auto-accept banners.',
      },
      {
        heading: 'Preserve Vernacular Meaning',
        body: 'Store English, Sesotho/Sepedi, and isiZulu expressions side by side so human nuance is never flattened into a single label.',
      },
      {
        heading: 'Keep an Auditable Human Log',
        body: 'Record whether a person verified, paused to consult an elder/community, or overrode the AI signal — so technology learns humility from living decisions.',
      },
    ],
  },
];

export const BASE_ANIMATION_PROMPT =
  '3D animated short film still in classic Pixar/Disney modern feature-animation style, rendered with soft global illumination and rich tactile subsurface scattering.';
