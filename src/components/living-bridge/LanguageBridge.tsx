import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Plus,
  Search,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import type {
  BridgeLanguage,
  GlossaryCategory,
  GlossaryTerm,
} from '../../types/livingBridge';
import {
  BRIDGE_SCHEMA_LIMITS,
  filterGlossaryTerms,
  validateGlossaryTermInput,
} from '../../lib/livingBridgeLogic';

import { useAppLanguage } from '../../lib/i18n';

interface LanguageBridgeProps {
  terms: GlossaryTerm[];
  currentUserUid?: string | null;
  onAddTerm: (input: {
    category: GlossaryCategory;
    en: string;
    st: string;
    zu: string;
    meaning: string;
    aiMisses: string;
  }) => Promise<void>;
  onDeleteTerm: (term: GlossaryTerm) => Promise<void>;
}

const CATEGORIES: (GlossaryCategory | 'all')[] = [
  'all',
  'Discernment',
  'Epistemology',
  'Infant Care',
  'Governance',
];

const LANGUAGE_MODES: { id: BridgeLanguage; label: string }[] = [
  { id: 'all', label: 'All 3 Languages' },
  { id: 'en', label: 'English' },
  { id: 'st', label: 'Sesotho / Sepedi' },
  { id: 'zu', label: 'isiZulu' },
];

export const LanguageBridge: React.FC<LanguageBridgeProps> = ({
  terms,
  currentUserUid,
  onAddTerm,
  onDeleteTerm,
}) => {
  const { lang } = useAppLanguage();
  const [displayLang, setDisplayLang] = useState<BridgeLanguage>(
    lang === 'zu' ? 'zu' : 'all'
  );
  const [category, setCategory] = useState<GlossaryCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    setDisplayLang(lang === 'zu' ? 'zu' : 'all');
  }, [lang]);

  // Add Term form state
  const [newCategory, setNewCategory] =
    useState<GlossaryCategory>('Discernment');
  const [newEn, setNewEn] = useState('');
  const [newSt, setNewSt] = useState('');
  const [newZu, setNewZu] = useState('');
  const [newMeaning, setNewMeaning] = useState('');
  const [newAiMisses, setNewAiMisses] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const filteredTerms = useMemo(
    () => filterGlossaryTerms(terms, searchQuery, category),
    [terms, searchQuery, category]
  );

  const handleCopyPhrase = async (term: GlossaryTerm) => {
    const text = [
      `EN: ${term.en}`,
      term.st ? `Sesotho/Sepedi: ${term.st}` : '',
      term.zu ? `isiZulu: ${term.zu}` : '',
      `Meaning: ${term.meaning}`,
      term.aiMisses ? `What AI misses: ${term.aiMisses}` : '',
    ]
      .filter(Boolean)
      .join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(term.id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard blocked in restricted contexts
    }
  };

  const handleSpeak = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.92;
    window.speechSynthesis.speak(utterance);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const validation = validateGlossaryTermInput({
      en: newEn,
      st: newSt,
      zu: newZu,
      meaning: newMeaning,
      aiMisses: newAiMisses,
    });
    if (!validation.valid) {
      setFormError(validation.error ?? 'Check your term fields.');
      return;
    }

    setIsSaving(true);
    try {
      await onAddTerm({
        category: newCategory,
        en: newEn.trim(),
        st: newSt.trim(),
        zu: newZu.trim(),
        meaning: newMeaning.trim(),
        aiMisses: newAiMisses.trim(),
      });
      setNewEn('');
      setNewSt('');
      setNewZu('');
      setNewMeaning('');
      setNewAiMisses('');
      setShowAddForm(false);
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Unable to save phrase.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-white/10 pb-5">
        <div className="space-y-1 max-w-2xl">
          <h2 className="font-display text-lg font-bold text-white">
            {lang === 'zu'
              ? 'Ibhuloho Lezilimi Labantu Ne-AI'
              : 'Trilingual Human–AI Language Bridge'}
          </h2>
          <p className="text-xs text-zinc-400 leading-relaxed">
            {lang === 'zu'
              ? '“Angikaze ngithole amagama esiNgisi okuchaza ezinye zezinto ozishoyo.” Gcina isiNgisi, isiSotho/isiPedi, nesiZulu ndawonye ukuze i-AI ihloniphe ulimi oluyiqiniso.'
              : '“I never find English words to explain some of the things you say.” Keep English, Sesotho / Sepedi, and isiZulu side by side so AI respects what lived language holds.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm((prev) => !prev)}
          className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg bg-[#E5B94E] hover:bg-[#efc866] text-[#11100A] text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start lg:self-auto"
        >
          {showAddForm ? (
            <>
              <X className="w-4 h-4" />
              <span>Close Form</span>
            </>
          ) : (
            <>
              <Plus className="w-4 h-4" />
              <span>Add Bridge Term</span>
            </>
          )}
        </button>
      </section>

      {/* Expandable Add Phrase Form */}
      {showAddForm && (
        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="bg-[#101322] border border-[#E5B94E]/35 rounded-xl p-6 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-base font-bold text-white">
              Add a Phrase Humans &amp; AI Should Share
            </h3>
            <div className="flex items-center gap-2">
              <label htmlFor="bt-cat" className="text-xs text-zinc-400">
                Category
              </label>
              <select
                id="bt-cat"
                value={newCategory}
                onChange={(e) =>
                  setNewCategory(e.target.value as GlossaryCategory)
                }
                className="h-9 px-3 rounded-lg bg-[#090B14] border border-white/15 text-xs text-white cursor-pointer"
              >
                <option value="Discernment">Discernment</option>
                <option value="Epistemology">Epistemology</option>
                <option value="Infant Care">Infant Care</option>
                <option value="Governance">Governance</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="bt-en"
                className="block text-xs font-semibold text-zinc-200"
              >
                English Phrase
              </label>
              <input
                id="bt-en"
                type="text"
                maxLength={BRIDGE_SCHEMA_LIMITS.TERM_PHRASE_MAX}
                value={newEn}
                onChange={(e) => setNewEn(e.target.value)}
                placeholder="e.g., Listen before advising"
                className="w-full h-10 px-3 rounded-lg bg-[#090B14] border border-white/15 focus:border-[#E5B94E] text-sm text-white placeholder-zinc-500 focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="bt-st"
                className="block text-xs font-semibold text-zinc-200"
              >
                Sesotho / Sepedi
              </label>
              <input
                id="bt-st"
                type="text"
                maxLength={BRIDGE_SCHEMA_LIMITS.TERM_PHRASE_MAX}
                value={newSt}
                onChange={(e) => setNewSt(e.target.value)}
                placeholder="e.g., Mamela pele u eletsa"
                className="w-full h-10 px-3 rounded-lg bg-[#090B14] border border-white/15 focus:border-[#E5B94E] text-sm text-white placeholder-zinc-500 focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="bt-zu"
                className="block text-xs font-semibold text-zinc-200"
              >
                isiZulu
              </label>
              <input
                id="bt-zu"
                type="text"
                maxLength={BRIDGE_SCHEMA_LIMITS.TERM_PHRASE_MAX}
                value={newZu}
                onChange={(e) => setNewZu(e.target.value)}
                placeholder="e.g., Lalela ngaphambi kokweluleka"
                className="w-full h-10 px-3 rounded-lg bg-[#090B14] border border-white/15 focus:border-[#E5B94E] text-sm text-white placeholder-zinc-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="bt-meaning"
                className="block text-xs font-semibold text-[#E5B94E]"
              >
                Lived Human Meaning
              </label>
              <textarea
                id="bt-meaning"
                rows={2}
                maxLength={BRIDGE_SCHEMA_LIMITS.TERM_MEANING_MAX}
                value={newMeaning}
                onChange={(e) => setNewMeaning(e.target.value)}
                placeholder="What this means inside the household or clinic..."
                className="w-full p-3 rounded-lg bg-[#090B14] border border-white/15 focus:border-[#E5B94E] text-sm text-white placeholder-zinc-500 focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="bt-misses"
                className="block text-xs font-semibold text-[#38F2FF]"
              >
                What AI Often Misses (Optional)
              </label>
              <textarea
                id="bt-misses"
                rows={2}
                maxLength={BRIDGE_SCHEMA_LIMITS.TERM_MISSES_MAX}
                value={newAiMisses}
                onChange={(e) => setNewAiMisses(e.target.value)}
                placeholder="Subtle context lost when translated rigidly into English..."
                className="w-full p-3 rounded-lg bg-[#090B14] border border-white/15 focus:border-[#38F2FF] text-sm text-white placeholder-zinc-500 focus:outline-none"
              />
            </div>
          </div>

          {formError && (
            <p role="alert" className="text-xs text-[#FF85C2]">
              {formError}
            </p>
          )}

          <div className="flex items-center justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={() => {
                setShowAddForm(false);
                setFormError(null);
              }}
              className="px-4 py-2 text-xs font-medium text-zinc-300 hover:text-white cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-5 py-2 text-xs font-bold text-[#11100A] bg-[#E5B94E] hover:bg-[#efc866] rounded-lg transition-colors disabled:opacity-60 cursor-pointer"
            >
              {isSaving ? 'Saving...' : 'Save Bridge Term'}
            </button>
          </div>
        </form>
      )}

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div
            role="tablist"
            aria-label="Language view"
            className="inline-flex items-center p-1 bg-[#101322] border border-white/10 rounded-lg gap-1 overflow-x-auto"
          >
            {LANGUAGE_MODES.map((lang) => (
              <button
                key={lang.id}
                type="button"
                role="tab"
                aria-selected={displayLang === lang.id}
                onClick={() => setDisplayLang(lang.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  displayLang === lang.id
                    ? 'bg-white/12 text-white'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                {lang.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  category === cat
                    ? 'border-[#38F2FF]/60 bg-[#38F2FF]/12 text-[#8FF6FF]'
                    : 'border-white/10 text-zinc-400 hover:text-white'
                }`}
              >
                {cat === 'all' ? 'All Themes' : cat}
              </button>
            ))}
          </div>
        </div>

        <div className="relative w-full lg:w-72 shrink-0">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search EN, Sesotho, isiZulu..."
            className="w-full h-10 pl-9 pr-3 rounded-lg bg-[#101322] border border-white/15 focus:border-[#38F2FF] text-xs text-white placeholder-zinc-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Glossary Cards */}
      {filteredTerms.length === 0 ? (
        <div className="rounded-xl bg-[#101322] border border-dashed border-white/15 p-10 text-center space-y-2">
          <p className="text-sm font-semibold text-white">
            No matching phrases found
          </p>
          <p className="text-xs text-zinc-400">
            Clear your search or add a new term to bridge English, Sesotho/Sepedi, and isiZulu.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredTerms.map((term) => {
            const canDelete =
              !term.isBuiltIn &&
              (!term.syncedToCloud || term.ownerUid === currentUserUid);
            const showEn = displayLang === 'all' || displayLang === 'en';
            const showSt = displayLang === 'all' || displayLang === 'st';
            const showZu = displayLang === 'all' || displayLang === 'zu';

            return (
              <article
                key={term.id}
                className="bg-[#101322] border border-white/10 rounded-xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="text-xs text-zinc-400">
                      <span className="font-semibold text-[#E5B94E]">
                        {term.category}
                      </span>
                      <span aria-hidden="true" className="mx-1.5 text-zinc-600">
                        ·
                      </span>
                      <span>{term.isBuiltIn ? 'Core archive' : 'Community term'}</span>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          handleSpeak(
                            displayLang === 'st' && term.st
                              ? term.st
                              : displayLang === 'zu' && term.zu
                                ? term.zu
                                : term.en
                          )
                        }
                        aria-label={`Read aloud '${term.en}'`}
                        className="p-1.5 text-zinc-400 hover:text-[#38F2FF] rounded-md hover:bg-white/5 transition-colors cursor-pointer"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleCopyPhrase(term)}
                        aria-label={`Copy translation '${term.en}'`}
                        className="p-1.5 text-zinc-400 hover:text-white rounded-md hover:bg-white/5 transition-colors cursor-pointer"
                      >
                        {copiedId === term.id ? (
                          <Check className="w-3.5 h-3.5 text-[#C8FF00]" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                      {canDelete && (
                        <button
                          type="button"
                          onClick={() => void onDeleteTerm(term)}
                          aria-label={`Delete term '${term.en}'`}
                          className="p-1.5 text-zinc-500 hover:text-[#FF4DA6] rounded-md hover:bg-white/5 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Phrase Block */}
                  <div className="space-y-2">
                    {showEn && (
                      <div>
                        <span className="text-[11px] text-zinc-500 block">
                          English
                        </span>
                        <h3 className="font-display text-base font-bold text-white leading-snug">
                          {term.en}
                        </h3>
                      </div>
                    )}
                    {showSt && term.st && (
                      <div>
                        <span className="text-[11px] text-zinc-500 block">
                          Sesotho / Sepedi
                        </span>
                        <p className="text-sm font-medium text-[#F7DC94] leading-snug">
                          {term.st}
                        </p>
                      </div>
                    )}
                    {showZu && term.zu && (
                      <div>
                        <span className="text-[11px] text-zinc-500 block">
                          isiZulu
                        </span>
                        <p className="text-sm font-medium text-[#8FF6FF] leading-snug">
                          {term.zu}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Meaning & AI Blindspot */}
                  <div className="pt-3 border-t border-white/10 space-y-2 text-xs leading-relaxed">
                    <p className="text-zinc-200">{term.meaning}</p>
                    {term.aiMisses && (
                      <p className="text-zinc-400">
                        <span className="font-semibold text-[#FF4DA6]">
                          What AI often misses:
                        </span>{' '}
                        {term.aiMisses}
                      </p>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
