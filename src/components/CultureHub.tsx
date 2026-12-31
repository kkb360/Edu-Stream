import React, { useMemo, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import MuxPlayer from '@mux/mux-player-react';
import {
  Disc3,
  ExternalLink,
  Film,
  Newspaper,
  Pause,
  PauseCircle,
  Play,
  Search,
  Volume2,
  X,
} from 'lucide-react';
import type { ContentItem, ContentItemType } from '../types/calendar';
import { DEMO_TABLOIDS } from '../lib/demoTabloidsData';
import type { SignalOriginType } from '../lib/pauseProtocolData';
import { UI_COPY, useAppLanguage } from '../lib/i18n';
import { isMuxPlaybackId } from './WachawiStreamStage';

interface CultureHubProps {
  items: ContentItem[];
  isLoading: boolean;
  onOpenPauseProtocol?: (
    originType: SignalOriginType,
    sourceLabel: string
  ) => void;
}

function getYouTubeEmbedUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes('youtu.be')) {
      const id = parsed.pathname.slice(1);
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }
    if (parsed.hostname.includes('youtube.com')) {
      const v = parsed.searchParams.get('v');
      if (v) return `https://www.youtube.com/embed/${v}`;
      if (parsed.pathname.startsWith('/embed/')) return url;
    }
  } catch {
    return null;
  }
  return null;
}

export const CultureHub: React.FC<CultureHubProps> = ({
  items,
  isLoading,
  onOpenPauseProtocol,
}) => {
  const { lang, t } = useAppLanguage();
  const [channel, setChannel] = useState<'all' | ContentItemType>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTabloid, setActiveTabloid] = useState<ContentItem | null>(null);
  const [activeVideo, setActiveVideo] = useState<ContentItem | null>(null);
  const [activeQueuedItem, setActiveQueuedItem] = useState<ContentItem | null>(
    null
  );
  const [activeTrack, setActiveTrack] = useState<ContentItem | null>(null);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [audioProgress, setAudioProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Merge real Firestore items first with curated AI Safety & Human-AI demo tabloids
  const displayItems = useMemo(() => {
    const liveIds = new Set(items.map((item) => item.id));
    const demos = DEMO_TABLOIDS.filter((item) => !liveIds.has(item.id));
    return [...items, ...demos];
  }, [items]);

  const localizeTitle = (item: ContentItem) =>
    lang === 'zu' && item.titleZu ? item.titleZu : item.title;
  const localizeSubtitle = (item: ContentItem) =>
    lang === 'zu' && item.subtitleZu ? item.subtitleZu : item.subtitle;
  const localizeBody = (item: ContentItem) =>
    lang === 'zu' && item.bodyMarkdownZu
      ? item.bodyMarkdownZu
      : item.bodyMarkdown || item.subtitle;

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return displayItems.filter((item) => {
      if (channel !== 'all' && item.type !== channel) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        (item.titleZu ?? '').toLowerCase().includes(q) ||
        (item.subtitleZu ?? '').toLowerCase().includes(q) ||
        item.creator.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.city.toLowerCase().includes(q)
      );
    });
  }, [displayItems, channel, searchQuery]);

  const counts = useMemo(
    () => ({
      all: displayItems.length,
      tabloid: displayItems.filter((i) => i.type === 'tabloid').length,
      music: displayItems.filter((i) => i.type === 'music').length,
      video: displayItems.filter((i) => i.type === 'video').length,
    }),
    [displayItems]
  );

  const handlePlayTrack = (track: ContentItem) => {
    if (track.isQueuedPlaceholder || !track.mediaUrl) {
      setActiveQueuedItem(track);
      return;
    }
    if (activeTrack?.id === track.id) {
      if (audioRef.current) {
        if (isPlayingAudio) {
          audioRef.current.pause();
          setIsPlayingAudio(false);
        } else {
          void audioRef.current.play().catch(() => {});
          setIsPlayingAudio(true);
        }
      }
      return;
    }
    setActiveTrack(track);
    setAudioProgress(0);
    setIsPlayingAudio(true);
    window.requestAnimationFrame(() => {
      if (audioRef.current) {
        audioRef.current.src = track.mediaUrl;
        void audioRef.current.play().catch(() => setIsPlayingAudio(false));
      }
    });
  };

  const featuredSpotlight = useMemo(
    () => filteredItems.find((i) => i.featured) ?? filteredItems[0] ?? null,
    [filteredItems]
  );

  const gridItems = useMemo(
    () =>
      featuredSpotlight
        ? filteredItems.filter((i) => i.id !== featuredSpotlight.id)
        : filteredItems,
    [filteredItems, featuredSpotlight]
  );

  const accentForType = (type: ContentItemType) => {
    if (type === 'tabloid') return 'text-[#FF2A85]';
    if (type === 'music' || type === 'ai_music') return 'text-[#FFB800]';
    if (type === 'ai_images') return 'text-[#C084FC]';
    if (type === 'ai_podcast') return 'text-[#C8FF00]';
    return 'text-[#00F0FF]';
  };

  const labelForType = (type: ContentItemType) => {
    switch (type) {
      case 'ai_movies':
        return 'AI Movie';
      case 'ai_shorts':
        return 'AI Short';
      case 'ai_images':
        return 'AI Image';
      case 'ai_music':
        return 'AI Music';
      case 'ai_podcast':
        return 'AI Podcast';
      case 'tabloid':
        return 'Tabloid';
      case 'music':
        return 'Music';
      default:
        return 'Video';
    }
  };

  return (
    <div className="space-y-6 pb-20">
      {/* Hidden native audio element powering the bottom music deck */}
      <audio
        ref={audioRef}
        onTimeUpdate={(e) => {
          const el = e.currentTarget;
          if (el.duration > 0) {
            setAudioProgress((el.currentTime / el.duration) * 100);
          }
        }}
        onEnded={() => setIsPlayingAudio(false)}
      />

      {/* Culture Hub Header & Channel Filter */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#D6A964]/18 pb-5">
        <div>
          <p className="text-xs font-medium text-[#E0527A]">
            {t(UI_COPY.culture.eyebrow)}
          </p>
          <h1
            className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#F4EFE6] mt-1"
            style={{ textWrap: 'balance' }}
          >
            {t(UI_COPY.culture.title)}
          </h1>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div
            role="tablist"
            aria-label="Filter content channel"
            className="inline-flex items-center p-1 bg-[#14100C] border border-[#D6A964]/20 rounded-md overflow-x-auto"
          >
            {(
              [
                { id: 'all', label: t(UI_COPY.culture.allDrops), count: counts.all },
                { id: 'tabloid', label: t(UI_COPY.culture.tabloids), count: counts.tabloid },
                { id: 'music', label: t(UI_COPY.culture.music), count: counts.music },
                { id: 'video', label: t(UI_COPY.culture.videos), count: counts.video },
              ] as const
            ).map((tab) => {
              const active = channel === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setChannel(tab.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                    active
                      ? 'bg-[#E5B94E] text-[#0C0907] font-semibold'
                      : 'text-stone-400 hover:text-[#F4EFE6]'
                  }`}
                >
                  {tab.label} ({tab.count})
                </button>
              );
            })}
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-stone-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                lang === 'zu'
                  ? 'Sesha idolobha, isihloko...'
                  : 'Search city, topic, beat...'
              }
              className="w-full sm:w-56 pl-8 pr-3 py-2 text-xs text-[#F4EFE6] placeholder-stone-500 bg-[#14100C] border border-[#D6A964]/20 rounded-md focus:border-[#5EDCE6] focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Loading Skeleton */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="bg-[#12121E] border border-white/10 rounded-lg overflow-hidden animate-pulse"
            >
              <div className="aspect-[16/10] bg-white/5" />
              <div className="p-5 space-y-2.5">
                <div className="h-3 w-32 bg-white/10 rounded" />
                <div className="h-5 w-full bg-white/10 rounded" />
                <div className="h-3 w-3/4 bg-white/5 rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="bg-[#12121E] border border-white/10 rounded-lg p-12 text-center">
          <p className="text-sm font-semibold text-white">
            No drops match your filter right now.
          </p>
          <p className="text-xs text-zinc-400 mt-1">
            Try clearing your search or switching channels.
          </p>
        </div>
      ) : (
        <>
          {/* Featured Spotlight */}
          {featuredSpotlight && (
            <article className="bg-[#14100C] border border-[#D6A964]/20 rounded-lg overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
              <div className="lg:col-span-7 relative min-h-[260px] bg-[#1A140F] overflow-hidden">
                {featuredSpotlight.coverUrl ? (
                  <img
                    src={featuredSpotlight.coverUrl}
                    alt={localizeTitle(featuredSpotlight)}
                    referrerPolicy="no-referrer"
                    decoding="async"
                    className="w-full h-full object-cover object-[50%_20%]"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-[#D6A964]/18 via-[#14100C] to-[#5EDCE6]/15 flex items-center justify-center">
                    {featuredSpotlight.type === 'music' ? (
                      <Disc3 className="w-12 h-12 text-[#D6A964]/60" />
                    ) : featuredSpotlight.type === 'video' ? (
                      <Film className="w-12 h-12 text-[#5EDCE6]/60" />
                    ) : (
                      <Newspaper className="w-12 h-12 text-white/30" />
                    )}
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#0C0907]/85 via-transparent to-transparent" />
              </div>

              <div className="lg:col-span-5 p-6 lg:p-8 flex flex-col justify-between gap-5">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-stone-400">
                    <span
                      className={`font-semibold ${accentForType(featuredSpotlight.type)}`}
                    >
                      Spotlight {labelForType(featuredSpotlight.type)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{featuredSpotlight.category}</span>
                    {featuredSpotlight.transparencyTag && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-[#5EDCE6]">
                          {t(UI_COPY.culture.transparencyTag)}
                        </span>
                      </>
                    )}
                    {featuredSpotlight.isQueuedPlaceholder && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-[#E5B94E]">
                          {t(UI_COPY.culture.queuedDrop)}
                        </span>
                      </>
                    )}
                  </div>

                  <h2
                    className="font-display text-2xl font-bold text-[#F4EFE6] leading-snug"
                    style={{ textWrap: 'balance' }}
                  >
                    {localizeTitle(featuredSpotlight)}
                  </h2>

                  <p className="text-sm text-stone-300 leading-relaxed">
                    {localizeSubtitle(featuredSpotlight)}
                  </p>

                  {featuredSpotlight.sourceContextStamp && (
                    <div className="rounded-md bg-[#0C0907] border border-[#D6A964]/25 px-3 py-2 text-[11px] leading-relaxed text-stone-300 space-y-1">
                      <div>
                        <span className="font-semibold text-[#D6A964]">
                          {t(UI_COPY.culture.trainingGeo)}:
                        </span>{' '}
                        {lang === 'zu'
                          ? featuredSpotlight.sourceContextStamp.trainingGeography.zu
                          : featuredSpotlight.sourceContextStamp.trainingGeography.en}
                      </div>
                      <div>
                        <span className="font-semibold text-[#5EDCE6]">
                          {t(UI_COPY.culture.confidenceCaveat)}:
                        </span>{' '}
                        {lang === 'zu'
                          ? featuredSpotlight.sourceContextStamp.confidenceCaveat.zu
                          : featuredSpotlight.sourceContextStamp.confidenceCaveat.en}
                      </div>
                    </div>
                  )}
                </div>

                <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs text-stone-400">
                    <span className="text-[#F4EFE6] font-medium">
                      {featuredSpotlight.creator}
                    </span>
                    {featuredSpotlight.duration && (
                      <>
                        <span aria-hidden="true"> · </span>
                        <span className="font-mono tabular-nums">
                          {featuredSpotlight.duration}
                        </span>
                      </>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {featuredSpotlight.pauseProtocolOrigin &&
                      onOpenPauseProtocol && (
                        <button
                          type="button"
                          onClick={() =>
                            onOpenPauseProtocol(
                              featuredSpotlight.pauseProtocolOrigin!,
                              localizeTitle(featuredSpotlight)
                            )
                          }
                          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#0C0907] bg-[#D6A964] hover:brightness-110 rounded-md transition-all whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <PauseCircle className="w-3.5 h-3.5" />
                          <span>{t(UI_COPY.culture.openPauseProtocol)}</span>
                        </button>
                      )}

                    {featuredSpotlight.type === 'tabloid' && (
                      <button
                        type="button"
                        onClick={() => setActiveTabloid(featuredSpotlight)}
                        className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#E0527A] hover:brightness-110 rounded-md transition-all whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Newspaper className="w-3.5 h-3.5" />
                        <span>{t(UI_COPY.culture.readStory)}</span>
                      </button>
                    )}

                    {featuredSpotlight.type === 'music' && (
                      <button
                        type="button"
                        onClick={() => handlePlayTrack(featuredSpotlight)}
                        className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#0C0907] bg-[#E5B94E] hover:brightness-110 rounded-md transition-all whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {featuredSpotlight.isQueuedPlaceholder ? (
                          <>
                            <Disc3 className="w-3.5 h-3.5" />
                            <span>{lang === 'zu' ? 'Bona Imininingwane' : 'View Queue Note'}</span>
                          </>
                        ) : activeTrack?.id === featuredSpotlight.id &&
                          isPlayingAudio ? (
                          <>
                            <Pause className="w-3.5 h-3.5" />
                            <span>Pause Track</span>
                          </>
                        ) : (
                          <>
                            <Play className="w-3.5 h-3.5" />
                            <span>Play Track</span>
                          </>
                        )}
                      </button>
                    )}

                    {featuredSpotlight.type === 'video' && (
                      <button
                        type="button"
                        onClick={() =>
                          featuredSpotlight.isQueuedPlaceholder ||
                          !featuredSpotlight.mediaUrl
                            ? setActiveQueuedItem(featuredSpotlight)
                            : setActiveVideo(featuredSpotlight)
                        }
                        className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#0C0907] bg-[#5EDCE6] hover:brightness-110 rounded-md transition-all whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Film className="w-3.5 h-3.5" />
                        <span>
                          {featuredSpotlight.isQueuedPlaceholder
                            ? lang === 'zu'
                              ? 'Bona Imininingwane'
                              : 'View Queue Note'
                            : 'Watch Video'}
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </article>
          )}

          {/* Secondary Grid */}
          {gridItems.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {gridItems.map((item) => {
                const isThisTrackPlaying =
                  item.type === 'music' &&
                  activeTrack?.id === item.id &&
                  isPlayingAudio;

                return (
                  <article
                    key={item.id}
                    className="bg-[#14100C] border border-[#D6A964]/18 hover:border-[#D6A964]/45 rounded-lg overflow-hidden flex flex-col transition-colors"
                  >
                    <div className="aspect-[16/10] bg-[#1A140F] relative overflow-hidden">
                      {item.coverUrl ? (
                        <img
                          src={item.coverUrl}
                          alt={localizeTitle(item)}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover object-[50%_20%]"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-[#D6A964]/14 via-[#14100C] to-[#5EDCE6]/14 flex flex-col items-center justify-center gap-2 px-4 text-center">
                          {item.type === 'music' ? (
                            <Disc3 className="w-9 h-9 text-[#E5B94E]/75" />
                          ) : item.type === 'video' ? (
                            <Film className="w-9 h-9 text-[#5EDCE6]/75" />
                          ) : (
                            <Newspaper className="w-9 h-9 text-white/30" />
                          )}
                          {item.isQueuedPlaceholder && (
                            <span className="text-[11px] font-semibold text-[#E8CFA0]">
                              {t(UI_COPY.culture.queuedDrop)}
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-stone-400">
                          <span
                            className={`font-semibold ${accentForType(item.type)}`}
                          >
                            {labelForType(item.type)}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{item.city}</span>
                          {item.transparencyTag && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-[#5EDCE6] font-semibold">
                                {t(UI_COPY.culture.transparencyTag)}
                              </span>
                            </>
                          )}
                          {item.isQueuedPlaceholder && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-[#E5B94E] font-semibold">
                                0 KB
                              </span>
                            </>
                          )}
                        </div>

                        <h3 className="font-display text-base font-bold text-[#F4EFE6] leading-snug">
                          {localizeTitle(item)}
                        </h3>

                        {localizeSubtitle(item) && (
                          <p className="text-xs text-stone-400 leading-relaxed line-clamp-2">
                            {localizeSubtitle(item)}
                          </p>
                        )}

                        {item.sourceContextStamp && (
                          <div className="rounded bg-[#0C0907] border border-white/10 px-2.5 py-2 text-[11px] text-stone-300 leading-snug">
                            <span className="font-semibold text-[#D6A964]">
                              {t(UI_COPY.culture.trainingGeo)}:
                            </span>{' '}
                            {lang === 'zu'
                              ? item.sourceContextStamp.trainingGeography.zu
                              : item.sourceContextStamp.trainingGeography.en}
                          </div>
                        )}
                      </div>

                      <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
                        <div className="text-xs text-stone-400 truncate">
                          <span className="text-stone-200">{item.creator}</span>
                          {item.duration && (
                            <span className="font-mono tabular-nums text-stone-500">
                              {' '}
                              · {item.duration}
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          {item.pauseProtocolOrigin && onOpenPauseProtocol && (
                            <button
                              type="button"
                              onClick={() =>
                                onOpenPauseProtocol(
                                  item.pauseProtocolOrigin!,
                                  localizeTitle(item)
                                )
                              }
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#0C0907] bg-[#D6A964] hover:brightness-110 rounded-md transition-all whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              <PauseCircle className="w-3 h-3" />
                              <span>{t(UI_COPY.planner.pauseProtocolCta)}</span>
                            </button>
                          )}

                          {item.type === 'tabloid' && (
                            <button
                              type="button"
                              onClick={() => setActiveTabloid(item)}
                              className="px-3 py-1.5 text-xs font-semibold text-[#FF7A9E] bg-[#E0527A]/12 hover:bg-[#E0527A]/22 border border-[#E0527A]/35 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              {t(UI_COPY.culture.read)}
                            </button>
                          )}

                          {item.type === 'music' && (
                            <button
                              type="button"
                              onClick={() => handlePlayTrack(item)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0C0907] bg-[#E5B94E] hover:brightness-110 rounded-md transition-all whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              {item.isQueuedPlaceholder ? (
                                <span>{lang === 'zu' ? 'Imininingwane' : 'Details'}</span>
                              ) : isThisTrackPlaying ? (
                                <>
                                  <Pause className="w-3 h-3" />
                                  <span>Pause</span>
                                </>
                              ) : (
                                <>
                                  <Play className="w-3 h-3" />
                                  <span>Listen</span>
                                </>
                              )}
                            </button>
                          )}

                          {item.type === 'video' && (
                            <button
                              type="button"
                              onClick={() =>
                                item.isQueuedPlaceholder || !item.mediaUrl
                                  ? setActiveQueuedItem(item)
                                  : setActiveVideo(item)
                              }
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0C0907] bg-[#5EDCE6] hover:brightness-110 rounded-md transition-all whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              {item.isQueuedPlaceholder ? (
                                <span>{lang === 'zu' ? 'Imininingwane' : 'Details'}</span>
                              ) : (
                                <>
                                  <Play className="w-3 h-3" />
                                  <span>Watch</span>
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Tabloid Full Markdown Reader Modal */}
      {activeTabloid && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="tabloid-reader-title"
          onClick={() => setActiveTabloid(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs"
        >
          <article
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[88vh] bg-[#14100C] border border-[#D6A964]/30 rounded-lg overflow-hidden flex flex-col shadow-2xl"
          >
            <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between gap-4 bg-[#1A140F]">
              <div className="text-xs text-stone-400">
                <span className="text-[#E0527A] font-semibold">Tabloid</span>
                <span aria-hidden="true"> · </span>
                <span>{activeTabloid.category}</span>
                {activeTabloid.transparencyTag && (
                  <>
                    <span aria-hidden="true"> · </span>
                    <span className="text-[#5EDCE6] font-semibold">
                      {t(UI_COPY.culture.transparencyTag)}
                    </span>
                  </>
                )}
              </div>
              <button
                type="button"
                onClick={() => setActiveTabloid(null)}
                aria-label="Close article"
                className="text-stone-400 hover:text-white p-1 rounded cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="overflow-y-auto">
              {activeTabloid.coverUrl && (
                <div className="aspect-[16/9] bg-[#1A140F] overflow-hidden">
                  <img
                    src={activeTabloid.coverUrl}
                    alt={localizeTitle(activeTabloid)}
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-[50%_20%]"
                  />
                </div>
              )}

              <div className="p-6 sm:p-8 space-y-4">
                <h2
                  id="tabloid-reader-title"
                  className="font-display text-2xl sm:text-3xl font-bold text-[#F4EFE6] leading-tight"
                >
                  {localizeTitle(activeTabloid)}
                </h2>
                <p className="text-sm text-stone-300 leading-relaxed">
                  {localizeSubtitle(activeTabloid)}
                </p>

                {activeTabloid.sourceContextStamp && (
                  <div className="rounded-lg bg-[#0C0907] border border-[#D6A964]/30 px-4 py-3 text-xs text-stone-300 leading-relaxed space-y-1">
                    <p>
                      <span className="font-semibold text-[#D6A964]">
                        {t(UI_COPY.culture.trainingGeo)}:
                      </span>{' '}
                      {lang === 'zu'
                        ? activeTabloid.sourceContextStamp.trainingGeography.zu
                        : activeTabloid.sourceContextStamp.trainingGeography.en}
                    </p>
                    <p>
                      <span className="font-semibold text-[#5EDCE6]">
                        {t(UI_COPY.culture.confidenceCaveat)}:
                      </span>{' '}
                      {lang === 'zu'
                        ? activeTabloid.sourceContextStamp.confidenceCaveat.zu
                        : activeTabloid.sourceContextStamp.confidenceCaveat.en}
                    </p>
                  </div>
                )}

                {activeTabloid.pauseProtocolOrigin && onOpenPauseProtocol && (
                  <button
                    type="button"
                    onClick={() => {
                      const origin = activeTabloid.pauseProtocolOrigin!;
                      const label = localizeTitle(activeTabloid);
                      setActiveTabloid(null);
                      onOpenPauseProtocol(origin, label);
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-[#0C0907] bg-[#D6A964] hover:brightness-110 rounded-lg transition-all cursor-pointer"
                  >
                    <PauseCircle className="w-4 h-4" />
                    <span>{t(UI_COPY.culture.openPauseProtocol)}</span>
                  </button>
                )}

                <div className="text-xs text-stone-400 pb-4 border-b border-white/10">
                  By <span className="text-stone-200">{activeTabloid.creator}</span>
                  {activeTabloid.duration && (
                    <span className="font-mono tabular-nums">
                      {' '}
                      · {activeTabloid.duration}
                    </span>
                  )}
                </div>
                <div className="markdown-prose pt-1">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {localizeBody(activeTabloid)}
                  </ReactMarkdown>
                </div>
              </div>
            </div>
          </article>
        </div>
      )}

      {/* Low-Bandwidth Queued Post-Cutoff Placeholder Modal */}
      {activeQueuedItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="queued-modal-title"
          onClick={() => setActiveQueuedItem(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-[#14100C] border border-[#D6A964]/35 rounded-lg overflow-hidden shadow-2xl"
          >
            <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between gap-3 bg-[#1A140F]">
              <span className="text-xs font-semibold text-[#E5B94E]">
                {t(UI_COPY.culture.queuedDropTitle)}
              </span>
              <button
                type="button"
                onClick={() => setActiveQueuedItem(null)}
                aria-label="Close notice"
                className="text-stone-400 hover:text-white p-1 rounded cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <h2
                id="queued-modal-title"
                className="font-display text-lg font-bold text-[#F4EFE6]"
              >
                {localizeTitle(activeQueuedItem)}
              </h2>
              <p className="text-sm text-stone-300 leading-relaxed">
                {localizeBody(activeQueuedItem)}
              </p>
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/10">
                <span className="font-mono text-xs text-stone-400">
                  {activeQueuedItem.city} · {activeQueuedItem.duration}
                </span>
                {onOpenPauseProtocol && (
                  <button
                    type="button"
                    onClick={() => {
                      setActiveQueuedItem(null);
                      onOpenPauseProtocol('clinic_tablet', localizeTitle(activeQueuedItem));
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-[#0C0907] bg-[#D6A964] hover:brightness-110 rounded-md cursor-pointer"
                  >
                    <PauseCircle className="w-3.5 h-3.5" />
                    <span>{t(UI_COPY.culture.openPauseProtocol)}</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Video Player Modal */}
      {activeVideo && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="video-modal-title"
          onClick={() => setActiveVideo(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl max-h-[90vh] bg-[#10101A] border border-white/15 rounded-lg overflow-hidden flex flex-col shadow-2xl"
          >
            <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between gap-4 bg-[#141422]">
              <div className="min-w-0">
                <div className="text-xs text-[#00F0FF] font-semibold">
                  Video · {activeVideo.city}
                </div>
                <h2
                  id="video-modal-title"
                  className="font-display text-base font-bold text-white truncate"
                >
                  {activeVideo.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveVideo(null)}
                aria-label="Close video player"
                className="text-zinc-400 hover:text-white p-1 rounded cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="overflow-y-auto">
              <div className="aspect-video bg-black">
                {(() => {
                  if (isMuxPlaybackId(activeVideo.mediaUrl)) {
                    return (
                      <MuxPlayer
                        playbackId={activeVideo.mediaUrl.trim()}
                        streamType="on-demand"
                        accentColor="#C8FF00"
                        primaryColor="#FFFFFF"
                        secondaryColor="#09090F"
                        metadata={{ video_title: activeVideo.title }}
                        style={{ width: '100%', height: '100%', display: 'block' }}
                      />
                    );
                  }
                  const yt = getYouTubeEmbedUrl(activeVideo.mediaUrl);
                  if (yt) {
                    return (
                      <iframe
                        src={yt}
                        title={activeVideo.title}
                        className="w-full h-full"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    );
                  }
                  if (activeVideo.mediaUrl) {
                    return (
                      <video
                        src={activeVideo.mediaUrl}
                        poster={activeVideo.coverUrl}
                        controls
                        autoPlay
                        className="w-full h-full object-contain"
                      />
                    );
                  }
                  return (
                    <div className="w-full h-full flex items-center justify-center text-xs text-zinc-400">
                      No video stream URL configured for this drop.
                    </div>
                  );
                })()}
              </div>

              <div className="p-6 space-y-3">
                <div className="flex items-center justify-between gap-3 text-xs text-zinc-400">
                  <span>
                    {activeVideo.creator} · {activeVideo.category}
                  </span>
                  {activeVideo.mediaUrl &&
                    activeVideo.mediaUrl.startsWith('http') && (
                      <a
                        href={activeVideo.mediaUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[#00F0FF] hover:underline"
                      >
                        <span>Open stream</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                </div>
                {activeVideo.bodyMarkdown && (
                  <div className="markdown-prose pt-2 border-t border-white/10">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {activeVideo.bodyMarkdown}
                    </ReactMarkdown>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Persistent Neon Audio Deck when playing a Music drop */}
      {activeTrack && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-2xl bg-[#141422]/95 backdrop-blur-md border border-[#FFB800]/40 rounded-lg px-4 py-3 shadow-2xl flex items-center gap-4">
          {activeTrack.coverUrl && (
            <img
              src={activeTrack.coverUrl}
              alt={activeTrack.title}
              referrerPolicy="no-referrer"
              className="w-11 h-11 rounded object-cover shrink-0 border border-white/10"
            />
          )}

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <Volume2 className="w-3.5 h-3.5 text-[#FFB800] shrink-0" />
              <p className="text-xs font-semibold text-white truncate">
                {activeTrack.title}
              </p>
            </div>
            <p className="text-[11px] text-zinc-400 truncate mt-0.5">
              {activeTrack.creator} · {activeTrack.city}
            </p>
            <div className="mt-2 h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#FFB800] transition-all duration-150"
                style={{ width: `${audioProgress}%` }}
              />
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handlePlayTrack(activeTrack)}
              aria-label={isPlayingAudio ? 'Pause track' : 'Play track'}
              className="w-9 h-9 rounded-full bg-[#FFB800] hover:bg-[#ffc838] text-[#09090F] flex items-center justify-center transition-colors cursor-pointer"
            >
              {isPlayingAudio ? (
                <Pause className="w-4 h-4" />
              ) : (
                <Play className="w-4 h-4 ml-0.5" />
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                audioRef.current?.pause();
                setIsPlayingAudio(false);
                setActiveTrack(null);
              }}
              aria-label="Close music player"
              className="p-1.5 text-zinc-400 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
