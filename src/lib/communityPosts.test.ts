import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  COMMUNITY_POST_TOPICS,
  createDemoChatReply,
  filterPostsByTopic,
  mergePostsWithDemos,
  validatePostInput,
} from './communityPostsLogic.ts';
import { DEMO_TABLOIDS } from './demoTabloidsData.ts';
import {
  DEMO_CHAT_MESSAGES,
  DEMO_EXPERIENCE_POSTS,
} from './communityDemoData.ts';

describe('communityPostsLogic & demo content', () => {
  it('validates experience post drafts against blueprint bounds', () => {
    assert.equal(
      validatePostInput({
        topic: 'AI Safety',
        title: 'Hi',
        body: 'This body is definitely long enough to pass.',
      }),
      'Headline must be at least 3 characters.'
    );
    assert.equal(
      validatePostInput({
        topic: 'Human-AI Health',
        title: 'Helpful clinic triage check',
        body: 'Too short',
      }),
      'Share at least 10 characters about your experience.'
    );
    assert.equal(
      validatePostInput({
        topic: 'Neural & Wearables',
        title: 'My running watch and doctor review',
        body: 'Sharing how a quick doctor review turned a noisy heart-rate alert into calm, practical advice.',
      }),
      null
    );
  });

  it('merges live public posts ahead of demo posts without duplicates', () => {
    const live = [
      {
        id: 'live-1',
        authorUid: 'u1',
        authorName: 'Zinhle',
        authorPhotoUrl: '',
        topic: 'AI Safety' as const,
        title: 'Live Story',
        body: 'This is a real published experience post.',
        isDemo: false,
      },
      {
        ...DEMO_EXPERIENCE_POSTS[0],
        isDemo: false,
      },
    ];
    const merged = mergePostsWithDemos(live, DEMO_EXPERIENCE_POSTS, true);
    assert.equal(merged[0].id, 'live-1');
    assert.equal(merged.length, DEMO_EXPERIENCE_POSTS.length + 1);
    assert.equal(mergePostsWithDemos(live, DEMO_EXPERIENCE_POSTS, false).length, 2);
  });

  it('filters posts by topic and bilingual search query', () => {
    const healthOnly = filterPostsByTopic(DEMO_EXPERIENCE_POSTS, 'Human-AI Health');
    assert.ok(healthOnly.length >= 1);
    assert.ok(healthOnly.every((p) => p.topic === 'Human-AI Health'));

    const zuluSearch = filterPostsByTopic(DEMO_EXPERIENCE_POSTS, 'all', 'isiZulu');
    assert.ok(zuluSearch.length >= 1);
  });

  it('produces contextual demo chat replies', () => {
    assert.match(createDemoChatReply('general', 'How about clinic health?'), /Living Bridge/i);
    assert.match(createDemoChatReply('general', 'Sawubona friend'), /isiZulu/i);
    assert.match(createDemoChatReply('music-drops', 'New amapiano track'), /#music-drops/i);
  });

  it('includes Transparency-tagged demo tabloids and low-bandwidth queued Music/Video placeholders', () => {
    const tabloids = DEMO_TABLOIDS.filter((item) => item.type === 'tabloid');
    const queuedMusic = DEMO_TABLOIDS.filter(
      (item) => item.type === 'music' && item.isQueuedPlaceholder
    );
    const queuedVideo = DEMO_TABLOIDS.filter(
      (item) => item.type === 'video' && item.isQueuedPlaceholder
    );

    assert.equal(tabloids.length, 4);
    assert.ok(queuedMusic.length >= 1);
    assert.ok(queuedVideo.length >= 1);

    for (const item of tabloids) {
      assert.equal(item.isStarterFallback, true);
      assert.equal(item.transparencyTag, true);
      assert.ok(item.sourceContextStamp?.trainingGeography.en.length);
      assert.ok(item.sourceContextStamp?.trainingGeography.zu.length);
      assert.ok(item.sourceContextStamp?.confidenceCaveat.en.length);
      assert.ok(item.sourceContextStamp?.confidenceCaveat.zu.length);
      assert.ok(item.title.length > 10);
      assert.ok(item.titleZu && item.titleZu.length > 10);
      assert.ok(item.coverUrl.startsWith('/src/assets/images/'));
      assert.ok(item.bodyMarkdown.length > 200);
      assert.ok(item.bodyMarkdownZu && item.bodyMarkdownZu.length > 120);
    }

    for (const placeholder of [...queuedMusic, ...queuedVideo]) {
      assert.equal(placeholder.mediaUrl, '');
      assert.equal(placeholder.coverUrl, '');
      assert.equal(placeholder.isQueuedPlaceholder, true);
    }
  });

  it('seeds demo chat rooms and demo posts with valid topics', () => {
    assert.ok(DEMO_CHAT_MESSAGES.general.length >= 3);
    assert.ok(DEMO_CHAT_MESSAGES['ai-creators'].length >= 2);
    assert.ok(DEMO_CHAT_MESSAGES['music-drops'].length >= 2);
    for (const post of DEMO_EXPERIENCE_POSTS) {
      assert.equal(post.isDemo, true);
      assert.ok(COMMUNITY_POST_TOPICS.includes(post.topic));
    }
  });
});
