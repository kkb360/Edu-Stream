import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type {
  BridgeLanguage,
  PromptBuilderOptions,
} from '../../types/livingBridge';
import {
  STORYBOARD_SCENES,
  STORYBOARD_TOTAL_SECONDS,
} from '../../lib/livingBridgeData';
import {
  buildMasterPrompt,
  formatStoryboardTime,
  getActiveSceneForTime,
} from '../../lib/livingBridgeLogic';

import { useAppLanguage } from '../../lib/i18n';

export const StoryboardStudio: React.FC = () => {
  const { lang } = useAppLanguage();
  const [currentSec, setCurrentSec] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [scriptLang, setScriptLang] = useState<BridgeLanguage>(
    lang === 'zu' ? 'zu' : 'all'
  );
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  useEffect(() => {
    setScriptLang(lang === 'zu' ? 'zu' : 'all');
  }, [lang]);
  const [promptOptions, setPromptOptions] = useState<PromptBuilderOptions>({
    includeEmbroidery: true,
    includeBotanicalFloor: true,
    crystalStance: 'pause_ring',
    lightingMood: 'star_white',
  });

  const activeScene = useMemo(
    () => getActiveSceneForTime(currentSec, STORYBOARD_SCENES),
    [currentSec]
  );

  const builtPrompt = useMemo(
    () => buildMasterPrompt(promptOptions),
    [promptOptions]
  );

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setCurrentSec((prev) => {
        if (prev + 1 >= STORYBOARD_TOTAL_SECONDS) {
          setIsPlaying(false);
          return STORYBOARD_TOTAL_SECONDS;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleSelectScene = (startSec: number) => {
    setCurrentSec(startSec);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  };

  const handleReset = () => {
    setIsPlaying(false);
    setCurrentSec(0);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  };

  const handleToggleSpeak = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }
    const text =
      scriptLang === 'st'
        ? activeScene.voiceover.st
        : scriptLang === 'zu'
          ? activeScene.voiceover.zu
          : activeScene.voiceover.en;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.92;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(builtPrompt);
      setCopiedPrompt(true);
      window.setTimeout(() => setCopiedPrompt(false), 1800);
    } catch {
      // Clipboard blocked
    }
  };

  const progressPct = Math.min(
    100,
    Math.round((currentSec / STORYBOARD_TOTAL_SECONDS) * 100)
  );

  return (
    <div className="space-y-8">
      {/* Two-Zone Interactive Storyboard Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Visual Stage & Timeline Controls */}
        <section className="lg:col-span-7 bg-[#101322] border border-white/10 rounded-xl overflow-hidden flex flex-col">
          <div className="relative aspect-video bg-[#090B14] w-full overflow-hidden">
            <img
              src={activeScene.imageUrl}
              alt={activeScene.imageAlt}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover transition-opacity duration-300"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#090B14]/85 via-transparent to-transparent" />
            <div className="absolute bottom-4 left-5 right-5 flex flex-wrap items-end justify-between gap-2">
              <div>
                <p className="text-xs font-semibold text-[#E5B94E]">
                  Scene {activeScene.number} · {activeScene.timingLabel}
                </p>
                <h2 className="font-display text-lg sm:text-xl font-bold text-white leading-snug">
                  {activeScene.title}
                </h2>
              </div>
              <span className="font-mono tabular-nums text-xs text-zinc-200 bg-[#090B14]/75 border border-white/15 px-2.5 py-1 rounded-md">
                {formatStoryboardTime(currentSec)} / {formatStoryboardTime(STORYBOARD_TOTAL_SECONDS)}
              </span>
            </div>
          </div>

          <div className="p-5 space-y-4 flex-1 flex flex-col justify-between">
            {/* Scrubber & Playback */}
            <div className="space-y-3">
              <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#E5B94E] to-[#38F2FF] transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsPlaying((prev) => !prev)}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#E5B94E] hover:bg-[#efc866] text-[#11100A] text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {isPlaying ? (
                      <>
                        <Pause className="w-3.5 h-3.5" />
                        <span>Pause</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>Play Story</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleReset}
                    aria-label="Reset storyboard timer"
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-zinc-200 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleToggleSpeak}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#090B14] hover:bg-white/5 border border-[#38F2FF]/35 text-xs font-medium text-[#8FF6FF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {isSpeaking ? (
                    <>
                      <VolumeX className="w-3.5 h-3.5" />
                      <span>Stop Voice</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>Read Aloud</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="pt-3 border-t border-white/10 space-y-1.5 text-xs text-zinc-300 leading-relaxed">
              <p>{activeScene.visualDirection}</p>
              <p className="text-[#E5B94E] font-medium">
                Key lesson: {activeScene.collaborationTakeaway}
              </p>
            </div>
          </div>
        </section>

        {/* Right: Synchronized Trilingual Script Reader */}
        <section className="lg:col-span-5 bg-[#101322] border border-white/10 rounded-xl p-6 flex flex-col gap-5">
          <div className="space-y-3">
            <h3 className="font-display text-base font-bold text-white">
              Three-Act Trilingual Script
            </h3>

            <div className="flex flex-wrap items-center gap-1 p-1 bg-[#090B14] border border-white/10 rounded-lg">
              {(
                [
                  { id: 'all', label: 'All 3' },
                  { id: 'en', label: 'English' },
                  { id: 'st', label: 'Sesotho / Sepedi' },
                  { id: 'zu', label: 'isiZulu' },
                ] as { id: BridgeLanguage; label: string }[]
              ).map((lang) => (
                <button
                  key={lang.id}
                  type="button"
                  onClick={() => setScriptLang(lang.id)}
                  className={`flex-1 px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    scriptLang === lang.id
                      ? 'bg-white/12 text-white'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {lang.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4 flex-1">
            {(scriptLang === 'all' || scriptLang === 'en') && (
              <div className="space-y-1">
                <span className="text-[11px] font-semibold text-zinc-400">
                  English Voiceover
                </span>
                <p className="text-sm text-zinc-100 leading-relaxed">
                  {activeScene.voiceover.en}
                </p>
              </div>
            )}
            {(scriptLang === 'all' || scriptLang === 'st') && (
              <div className="space-y-1 pt-2 border-t border-white/10">
                <span className="text-[11px] font-semibold text-[#E5B94E]">
                  Sesotho / Sepedi
                </span>
                <p className="text-sm text-[#F7DC94] leading-relaxed">
                  {activeScene.voiceover.st}
                </p>
              </div>
            )}
            {(scriptLang === 'all' || scriptLang === 'zu') && (
              <div className="space-y-1 pt-2 border-t border-white/10">
                <span className="text-[11px] font-semibold text-[#38F2FF]">
                  isiZulu
                </span>
                <p className="text-sm text-[#B8F8FF] leading-relaxed">
                  {activeScene.voiceover.zu}
                </p>
              </div>
            )}
          </div>

          {/* Scene Selector Strip */}
          <div className="grid grid-cols-3 gap-2 pt-3 border-t border-white/10">
            {STORYBOARD_SCENES.map((scene) => {
              const active = scene.id === activeScene.id;
              return (
                <button
                  key={scene.id}
                  type="button"
                  onClick={() => handleSelectScene(scene.startSec)}
                  className={`p-2.5 rounded-lg border text-left transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#E5B94E]/12 border-[#E5B94E]/55 text-white'
                      : 'bg-[#090B14] border-white/10 text-zinc-400 hover:border-white/25 hover:text-zinc-200'
                  }`}
                >
                  <span className="block text-[11px] font-mono tabular-nums text-[#E5B94E]">
                    Act {scene.number}
                  </span>
                  <span className="block text-xs font-semibold truncate mt-0.5">
                    {scene.timingLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* Master Visual Style Prompt Studio */}
      <section className="bg-[#101322] border border-white/10 rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h3 className="font-display text-base font-bold text-white">
              Visual Style Master Prompt Builder
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              Keep character design, lighting, and human–AI balance consistent when generating animation stills.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void handleCopyPrompt()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#38F2FF]/15 hover:bg-[#38F2FF]/25 border border-[#38F2FF]/45 text-xs font-semibold text-[#8FF6FF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copiedPrompt ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#C8FF00]" />
                <span className="text-[#E8FF99]">Copied Prompt</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Prompt</span>
              </>
            )}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <label className="flex items-center gap-2.5 p-3 rounded-lg bg-[#090B14] border border-white/10 cursor-pointer">
            <input
              type="checkbox"
              checked={promptOptions.includeEmbroidery}
              onChange={(e) =>
                setPromptOptions((prev) => ({
                  ...prev,
                  includeEmbroidery: e.target.checked,
                }))
              }
              className="accent-[#E5B94E] cursor-pointer"
            />
            <span className="text-zinc-200">Ndebele embroidery</span>
          </label>

          <label className="flex items-center gap-2.5 p-3 rounded-lg bg-[#090B14] border border-white/10 cursor-pointer">
            <input
              type="checkbox"
              checked={promptOptions.includeBotanicalFloor}
              onChange={(e) =>
                setPromptOptions((prev) => ({
                  ...prev,
                  includeBotanicalFloor: e.target.checked,
                }))
              }
              className="accent-[#E5B94E] cursor-pointer"
            />
            <span className="text-zinc-200">Botanical circuit floor</span>
          </label>

          <div className="flex flex-col gap-1 p-2.5 rounded-lg bg-[#090B14] border border-white/10">
            <label htmlFor="pm-stance" className="text-[11px] text-zinc-400">
              AI Crystal Stance
            </label>
            <select
              id="pm-stance"
              value={promptOptions.crystalStance}
              onChange={(e) =>
                setPromptOptions((prev) => ({
                  ...prev,
                  crystalStance: e.target
                    .value as PromptBuilderOptions['crystalStance'],
                }))
              }
              className="bg-transparent text-xs text-white focus:outline-none cursor-pointer"
            >
              <option value="confident_outsider" className="bg-[#101322]">
                Confident Outsider
              </option>
              <option value="pause_ring" className="bg-[#101322]">
                Geometric Pause Ring
              </option>
              <option value="listening_harmony" className="bg-[#101322]">
                Listening Harmony
              </option>
            </select>
          </div>

          <div className="flex flex-col gap-1 p-2.5 rounded-lg bg-[#090B14] border border-white/10">
            <label htmlFor="pm-lighting" className="text-[11px] text-zinc-400">
              Stage Lighting
            </label>
            <select
              id="pm-lighting"
              value={promptOptions.lightingMood}
              onChange={(e) =>
                setPromptOptions((prev) => ({
                  ...prev,
                  lightingMood: e.target
                    .value as PromptBuilderOptions['lightingMood'],
                }))
              }
              className="bg-transparent text-xs text-white focus:outline-none cursor-pointer"
            >
              <option value="star_white" className="bg-[#101322]">
                Star-White Stage
              </option>
              <option value="twilight_gold" className="bg-[#101322]">
                Twilight Gold Stage
              </option>
            </select>
          </div>
        </div>

        <p className="p-4 rounded-lg bg-[#090B14] border border-white/10 font-mono text-xs text-zinc-200 leading-relaxed">
          {builtPrompt}
        </p>
      </section>
    </div>
  );
};
