import React, { useEffect, useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  BookOpen,
  Globe,
  Search,
  Send,
  Trash2,
  UserCircle2,
} from 'lucide-react';
import type { CommunityPostDoc, CommunityPostTopic } from '../types/calendar';
import { DEMO_EXPERIENCE_POSTS } from '../lib/communityDemoData';
import {
  createCommunityPost,
  deleteCommunityPost,
  subscribePublicPosts,
} from '../lib/communityPosts';
import {
  COMMUNITY_POST_TOPICS,
  filterPostsByTopic,
  mergePostsWithDemos,
  POST_LIMITS,
  validatePostInput,
} from '../lib/communityPostsLogic';
import { UI_COPY, useAppLanguage } from '../lib/i18n';

interface CommunityPostsFeedProps {
  user: User | null;
  canWrite: boolean;
  isStaff: boolean;
  displayName: string;
  displayPhotoUrl: string;
  onOpenSplash: () => void;
  onToast: (message: string, tone?: 'success' | 'error') => void;
}

const LOCAL_GUEST_POSTS_KEY = 'wachawi_guest_demo_posts_v1';

function loadGuestPreviewPosts(): CommunityPostDoc[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_GUEST_POSTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as CommunityPostDoc[]) : [];
  } catch {
    return [];
  }
}

export const CommunityPostsFeed: React.FC<CommunityPostsFeedProps> = ({
  user,
  canWrite,
  isStaff,
  displayName,
  displayPhotoUrl,
  onOpenSplash,
  onToast,
}) => {
  const { lang, t } = useAppLanguage();
  const [livePosts, setLivePosts] = useState<CommunityPostDoc[]>([]);
  const [guestPreviewPosts, setGuestPreviewPosts] = useState<CommunityPostDoc[]>(
    () => (typeof window === 'undefined' ? [] : loadGuestPreviewPosts())
  );
  const [isLoading, setIsLoading] = useState(true);
  const [activeTopic, setActiveTopic] = useState<'all' | CommunityPostTopic>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showDemoPosts, setShowDemoPosts] = useState(true);

  const [postTopic, setPostTopic] = useState<CommunityPostTopic>('Human-AI Health');
  const [postTitle, setPostTitle] = useState('');
  const [postBody, setPostBody] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const unsub = subscribePublicPosts(
      (items) => {
        setLivePosts(items);
        setIsLoading(false);
      },
      (err) => {
        setIsLoading(false);
        console.warn('Community posts subscription warning:', err.message);
      }
    );
    return unsub;
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        LOCAL_GUEST_POSTS_KEY,
        JSON.stringify(guestPreviewPosts.slice(0, 12))
      );
    } catch {
      // ignore storage errors
    }
  }, [guestPreviewPosts]);

  const combinedPosts = useMemo(() => {
    const allLive = [...guestPreviewPosts, ...livePosts];
    return mergePostsWithDemos(allLive, DEMO_EXPERIENCE_POSTS, showDemoPosts);
  }, [guestPreviewPosts, livePosts, showDemoPosts]);

  const visiblePosts = useMemo(
    () => filterPostsByTopic(combinedPosts, activeTopic, searchQuery),
    [combinedPosts, activeTopic, searchQuery]
  );

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationError = validatePostInput({
      topic: postTopic,
      title: postTitle,
      body: postBody,
    });
    if (validationError) {
      onToast(validationError, 'error');
      return;
    }

    // Signed-out guest: create an instant local-only preview post so they can test how posting feels
    if (!user) {
      const localPost: CommunityPostDoc = {
        id: `local-demo-${Date.now()}`,
        authorUid: 'local-guest',
        authorName: 'Guest Preview (Local only)',
        authorPhotoUrl: '',
        topic: postTopic,
        title: postTitle.trim(),
        body: postBody.trim(),
        createdAtLabel: 'Demo · visible to you',
        isDemo: true,
      };
      setGuestPreviewPosts((prev) => [localPost, ...prev]);
      setPostTitle('');
      setPostBody('');
      onToast('Preview post added locally. Sign in to publish for everyone.');
      return;
    }

    if (!canWrite) {
      onToast('Please verify your email before publishing a public post.', 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      await createCommunityPost({
        authorUid: user.uid,
        authorName: displayName,
        authorPhotoUrl: displayPhotoUrl,
        topic: postTopic,
        title: postTitle,
        body: postBody,
      });
      setPostTitle('');
      setPostBody('');
      setActiveTopic('all');
      onToast('Published! Everyone visiting WACHAWI can now read your post.');
    } catch (err) {
      onToast(
        err instanceof Error ? err.message : 'Could not publish your post.',
        'error'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (post: CommunityPostDoc) => {
    if (post.id.startsWith('local-demo-')) {
      setGuestPreviewPosts((prev) => prev.filter((p) => p.id !== post.id));
      onToast('Removed local preview post.');
      return;
    }
    try {
      await deleteCommunityPost(post.id);
      onToast('Post deleted.');
    } catch (err) {
      onToast(
        err instanceof Error ? err.message : 'Could not delete post.',
        'error'
      );
    }
  };

  const accentForTopic = (topic: CommunityPostTopic) => {
    switch (topic) {
      case 'AI Safety':
        return 'text-[#FF4DA6]';
      case 'Human-AI Health':
        return 'text-[#C8FF00]';
      case 'Neural & Wearables':
        return 'text-[#38F2FF]';
      case 'Language & Culture':
        return 'text-[#FFB800]';
      default:
        return 'text-zinc-300';
    }
  };

  return (
    <div className="space-y-6">
      {/* Share Your Experience Composer */}
      <section className="bg-[#12121E] border border-white/10 rounded-xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <Globe className="w-5 h-5 text-[#C8FF00] shrink-0 mt-0.5" />
            <div>
              <h2 className="font-display text-lg font-bold text-white">
                {t(UI_COPY.community.shareTitle)}
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                {user
                  ? t(UI_COPY.community.shareSubtitle)
                  : 'Browse public stories below. Try posting a local preview now, or sign in to publish live for everyone.'}
              </p>
            </div>
          </div>

          {!user && (
            <button
              type="button"
              onClick={onOpenSplash}
              className="px-4 py-2 text-xs font-bold text-white bg-gradient-to-r from-[#FF3B9A] to-[#2CE6FF] rounded-md whitespace-nowrap shrink-0 cursor-pointer"
            >
              Sign In to Post Live
            </button>
          )}
        </div>

        <form onSubmit={(e) => void handlePublish(e)} className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <select
              aria-label="Choose post topic"
              value={postTopic}
              onChange={(e) => setPostTopic(e.target.value as CommunityPostTopic)}
              className="md:col-span-4 px-3.5 py-2.5 text-xs font-medium bg-[#09090F] border border-white/15 rounded-lg text-white focus:border-[#38F2FF] focus:outline-none"
            >
              {COMMUNITY_POST_TOPICS.map((topic) => (
                <option key={topic} value={topic}>
                  {topic}
                </option>
              ))}
            </select>

            <input
              type="text"
              required
              minLength={POST_LIMITS.titleMin}
              maxLength={POST_LIMITS.titleMax}
              value={postTitle}
              onChange={(e) => setPostTitle(e.target.value)}
              placeholder="Headline (e.g., How AI triage helped at our local clinic)"
              className="md:col-span-8 px-3.5 py-2.5 text-sm bg-[#09090F] border border-white/15 rounded-lg text-white placeholder-zinc-500 focus:border-[#38F2FF] focus:outline-none"
            />
          </div>

          <textarea
            rows={3}
            required
            minLength={POST_LIMITS.bodyMin}
            maxLength={POST_LIMITS.bodyMax}
            value={postBody}
            onChange={(e) => setPostBody(e.target.value)}
            placeholder="Share what worked, what felt risky, or what humans handled better than AI..."
            className="w-full px-3.5 py-2.5 text-sm bg-[#09090F] border border-white/15 rounded-lg text-white placeholder-zinc-500 focus:border-[#38F2FF] focus:outline-none resize-y"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-[11px] text-zinc-500">
              {user
                ? canWrite
                  ? `Publishing publicly as ${displayName} · visible to everyone`
                  : 'Verify your email to publish live posts.'
                : 'Guest mode: saves locally on your device so you can preview how posts look.'}
            </span>

            <button
              type="submit"
              disabled={isSubmitting || (Boolean(user) && !canWrite)}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-[#09090F] bg-[#C8FF00] hover:brightness-110 rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{user ? 'Publish Public Post' : 'Post Local Preview'}</span>
            </button>
          </div>
        </form>
      </section>

      {/* Filter & Search Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(['all', ...COMMUNITY_POST_TOPICS] as const).map((topic) => {
            const active = activeTopic === topic;
            return (
              <button
                key={topic}
                type="button"
                onClick={() => setActiveTopic(topic)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#38F2FF] text-[#09090F] font-semibold'
                    : 'bg-[#12121E] border border-white/10 text-zinc-400 hover:text-white'
                }`}
              >
                {topic === 'all' ? 'All Topics' : topic}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setShowDemoPosts((v) => !v)}
            className="text-[11px] font-medium text-zinc-400 hover:text-white underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {showDemoPosts ? 'Hide demo posts' : 'Show demo posts'}
          </button>
          <div className="relative flex-1 sm:flex-none">
            <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search stories..."
              className="w-full sm:w-48 pl-8 pr-3 py-1.5 text-xs text-white placeholder-zinc-500 bg-[#12121E] border border-white/10 rounded-md focus:border-[#38F2FF] focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Public Experience Posts Feed */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2].map((n) => (
            <div
              key={n}
              className="bg-[#12121E] border border-white/10 rounded-xl p-5 space-y-3 animate-pulse"
            >
              <div className="h-3 w-28 bg-white/10 rounded" />
              <div className="h-5 w-3/4 bg-white/10 rounded" />
              <div className="h-14 w-full bg-white/5 rounded" />
            </div>
          ))}
        </div>
      ) : visiblePosts.length === 0 ? (
        <div className="bg-[#12121E] border border-white/10 rounded-xl p-12 text-center space-y-2">
          <BookOpen className="w-8 h-8 text-zinc-500 mx-auto" />
          <p className="text-sm font-semibold text-white">
            No experience posts match your filter.
          </p>
          <p className="text-xs text-zinc-400">
            Clear the search or publish the first story in this topic above.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {visiblePosts.map((post) => {
            const title =
              lang === 'zu' && post.titleZu ? post.titleZu : post.title;
            const body = lang === 'zu' && post.bodyZu ? post.bodyZu : post.body;
            const canDelete =
              post.id.startsWith('local-demo-') ||
              (!post.isDemo && user && (post.authorUid === user.uid || isStaff));
            const initials = post.authorName
              .split(/\s+/)
              .map((p) => p[0])
              .join('')
              .slice(0, 2)
              .toUpperCase();

            return (
              <article
                key={post.id}
                className="bg-[#12121E] border border-white/10 hover:border-white/20 rounded-xl p-5 flex flex-col justify-between gap-4 transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      {post.authorPhotoUrl ? (
                        <img
                          src={post.authorPhotoUrl}
                          alt={post.authorName}
                          className="w-8 h-8 rounded-full object-cover border border-white/15 shrink-0"
                        />
                      ) : post.isDemo ? (
                        <div
                          aria-hidden="true"
                          className="w-8 h-8 rounded-full bg-gradient-to-br from-[#FF3B9A]/35 to-[#38F2FF]/35 border border-white/15 flex items-center justify-center text-[10px] font-bold text-white shrink-0"
                        >
                          {initials || 'D'}
                        </div>
                      ) : (
                        <UserCircle2 className="w-8 h-8 text-[#38F2FF] shrink-0" />
                      )}
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-zinc-100 truncate">
                          {post.authorName}
                        </div>
                        <div className="flex flex-wrap items-center gap-x-2 text-[11px] text-zinc-400">
                          <span className={`font-medium ${accentForTopic(post.topic)}`}>
                            {post.topic}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">
                            {post.createdAtLabel || 'Just now'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => void handleDelete(post)}
                        aria-label="Delete post"
                        className="p-1.5 text-zinc-500 hover:text-red-400 rounded cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <h3 className="font-display text-base font-bold text-white leading-snug">
                    {title}
                  </h3>

                  <p className="text-sm text-zinc-300 leading-relaxed whitespace-pre-wrap break-words">
                    {body}
                  </p>
                </div>

                <div className="pt-3 border-t border-white/10 flex items-center justify-between text-[11px] text-zinc-500">
                  <span>
                    {post.isDemo
                      ? post.id.startsWith('local-demo-')
                        ? 'Local preview · visible only to you'
                        : 'Sample community story'
                      : 'Public · visible to everyone'}
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
