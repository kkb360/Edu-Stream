import type { CommunityPostDoc, CommunityPostTopic } from '../types/calendar';

export const COMMUNITY_POST_TOPICS: readonly CommunityPostTopic[] = [
  'AI Safety',
  'Human-AI Health',
  'Neural & Wearables',
  'Everyday AI',
  'Language & Culture',
] as const;

export const POST_LIMITS = {
  titleMin: 3,
  titleMax: 140,
  bodyMin: 10,
  bodyMax: 3000,
  authorNameMin: 1,
  authorNameMax: 100,
} as const;

export interface PostDraftInput {
  topic: CommunityPostTopic;
  title: string;
  body: string;
}

export function validatePostInput(draft: PostDraftInput): string | null {
  if (!COMMUNITY_POST_TOPICS.includes(draft.topic)) {
    return 'Please select a valid topic category.';
  }
  const title = draft.title.trim();
  if (title.length < POST_LIMITS.titleMin) {
    return `Headline must be at least ${POST_LIMITS.titleMin} characters.`;
  }
  if (title.length > POST_LIMITS.titleMax) {
    return `Headline must be ${POST_LIMITS.titleMax} characters or fewer.`;
  }
  const body = draft.body.trim();
  if (body.length < POST_LIMITS.bodyMin) {
    return `Share at least ${POST_LIMITS.bodyMin} characters about your experience.`;
  }
  if (body.length > POST_LIMITS.bodyMax) {
    return `Experience post must be ${POST_LIMITS.bodyMax} characters or fewer.`;
  }
  return null;
}

export function mergePostsWithDemos(
  livePosts: CommunityPostDoc[],
  demoPosts: CommunityPostDoc[],
  showDemos = true
): CommunityPostDoc[] {
  if (!showDemos) return livePosts;
  const seenIds = new Set(livePosts.map((p) => p.id));
  const nonDuplicateDemos = demoPosts.filter((p) => !seenIds.has(p.id));
  return [...livePosts, ...nonDuplicateDemos];
}

export function filterPostsByTopic(
  posts: CommunityPostDoc[],
  topic: 'all' | CommunityPostTopic,
  searchQuery = ''
): CommunityPostDoc[] {
  const q = searchQuery.trim().toLowerCase();
  return posts.filter((post) => {
    if (topic !== 'all' && post.topic !== topic) return false;
    if (!q) return true;
    return (
      post.title.toLowerCase().includes(q) ||
      post.body.toLowerCase().includes(q) ||
      post.authorName.toLowerCase().includes(q) ||
      post.topic.toLowerCase().includes(q) ||
      (post.titleZu ?? '').toLowerCase().includes(q) ||
      (post.bodyZu ?? '').toLowerCase().includes(q)
    );
  });
}

export function createDemoChatReply(roomId: string, userMessage: string): string {
  const lower = userMessage.toLowerCase();
  if (lower.includes('health') || lower.includes('clinic') || lower.includes('doctor')) {
    return 'Great point! In the Living Bridge Health AI Demos, every clinic flow keeps a human pause right before action.';
  }
  if (lower.includes('safety') || lower.includes('privacy') || lower.includes('rule')) {
    return 'Agreed — clear safety cases and on-device privacy keep human trust front and center.';
  }
  if (lower.includes('zulu') || lower.includes('sawubona') || lower.includes('yebo')) {
    return 'Yebo! You can toggle English and isiZulu in the top bar anytime to read demos in both languages.';
  }
  if (roomId === 'music-drops') {
    return 'Demo preview reply: Sign in with a verified account to share live audio previews with everyone in #music-drops.';
  }
  return 'Demo preview reply: Your test message is visible only here on your device. Sign in to join live cloud chat with the whole community!';
}
