import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  where,
} from 'firebase/firestore';
import type { CommunityPostDoc, CommunityPostTopic } from '../types/calendar';
import { db, handleFirestoreError, OperationType } from './googleAuth';
import { generateValidDocId } from './firestoreContent';
import {
  COMMUNITY_POST_TOPICS,
  POST_LIMITS,
  validatePostInput,
} from './communityPostsLogic';

function formatPostDateLabel(ts: unknown): string {
  if (ts instanceof Timestamp) {
    const d = ts.toDate();
    return d.toLocaleDateString([], {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }
  return 'Just now';
}

function getMillis(ts: unknown): number {
  if (ts instanceof Timestamp) return ts.toMillis();
  return Date.now();
}

function sanitizeAvatarUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('https://') && trimmed.length <= 1500) {
    return trimmed;
  }
  return '';
}

function mapDocToPost(id: string, data: Record<string, unknown>): CommunityPostDoc {
  const rawTopic = String(data.topic ?? 'Everyday AI');
  const topic = (
    COMMUNITY_POST_TOPICS.includes(rawTopic as CommunityPostTopic)
      ? rawTopic
      : 'Everyday AI'
  ) as CommunityPostTopic;

  return {
    id,
    authorUid: String(data.authorUid ?? ''),
    authorName: String(data.authorName ?? 'Community Member'),
    authorPhotoUrl: String(data.authorPhotoUrl ?? ''),
    topic,
    title: String(data.title ?? ''),
    body: String(data.body ?? ''),
    createdAt: data.createdAt,
    updatedAt: data.updatedAt,
    createdAtLabel: formatPostDateLabel(data.createdAt),
    isDemo: false,
  };
}

/**
 * Subscribes to public experience posts readable by everyone (signed in or out).
 * Includes explicit `where('topic', 'in', [...])` so Firestore static rule checks
 * pass without requiring authentication.
 */
export function subscribePublicPosts(
  onData: (posts: CommunityPostDoc[]) => void,
  onError?: (err: Error) => void
): () => void {
  const colRef = collection(db, 'communityPosts');
  const q = query(
    colRef,
    where('topic', 'in', [...COMMUNITY_POST_TOPICS]),
    limit(60)
  );

  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs
        .map((d) => mapDocToPost(d.id, d.data() as Record<string, unknown>))
        .sort((a, b) => getMillis(b.createdAt) - getMillis(a.createdAt));
      onData(items);
    },
    (err) => {
      handleFirestoreError(err, OperationType.LIST, 'communityPosts');
      onError?.(err instanceof Error ? err : new Error(String(err)));
    }
  );
}

export interface CreateCommunityPostParams {
  authorUid: string;
  authorName: string;
  authorPhotoUrl: string;
  topic: CommunityPostTopic;
  title: string;
  body: string;
}

export async function createCommunityPost(
  params: CreateCommunityPostParams
): Promise<string> {
  const validationError = validatePostInput({
    topic: params.topic,
    title: params.title,
    body: params.body,
  });
  if (validationError) {
    throw new Error(validationError);
  }

  const safeAuthorName = params.authorName
    .trim()
    .slice(0, POST_LIMITS.authorNameMax);
  if (safeAuthorName.length < POST_LIMITS.authorNameMin) {
    throw new Error('Display name is required to publish a post.');
  }

  const postId = generateValidDocId('post');
  const docRef = doc(db, 'communityPosts', postId);

  try {
    await setDoc(docRef, {
      authorUid: params.authorUid,
      authorName: safeAuthorName,
      authorPhotoUrl: sanitizeAvatarUrl(params.authorPhotoUrl),
      topic: params.topic,
      title: params.title.trim(),
      body: params.body.trim(),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return postId;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `communityPosts/${postId}`);
    throw err;
  }
}

export async function deleteCommunityPost(postId: string): Promise<void> {
  const docRef = doc(db, 'communityPosts', postId);
  try {
    await deleteDoc(docRef);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `communityPosts/${postId}`);
    throw err;
  }
}
