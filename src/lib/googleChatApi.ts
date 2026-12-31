import type {
  ChatCustomEmoji,
  ChatMembership,
  ChatMessage,
  ChatNotificationSetting,
  ChatReaction,
  ChatSection,
  ChatSectionItem,
  ChatSpace,
  ChatSpaceReadState,
} from '../types/workspace';
import { CHAT_CONSOLE_CONFIG_URL } from './googleAuth';
import { classifyWorkspaceHttpError } from './workspaceHelpers';

const CHAT_BASE = 'https://chat.googleapis.com/v1';

async function chatRequest<T>(
  path: string,
  accessToken: string,
  init: RequestInit = {}
): Promise<T> {
  const headers: Record<string, string> = {
    Authorization: `Bearer ${accessToken}`,
    ...(init.headers as Record<string, string> | undefined),
  };
  if (init.body && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(`${CHAT_BASE}${path}`, {
    ...init,
    headers,
  });

  if (res.status === 204) {
    return {} as T;
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw classifyWorkspaceHttpError(res.status, data, 'chat', CHAT_CONSOLE_CONFIG_URL);
  }
  return data as T;
}

// ---------- Spaces ----------

export async function listChatSpaces(
  accessToken: string,
  pageSize = 50
): Promise<ChatSpace[]> {
  const data = await chatRequest<{ spaces?: ChatSpace[] }>(
    `/spaces?pageSize=${pageSize}`,
    accessToken
  );
  return data.spaces ?? [];
}

export async function searchAdminChatSpaces(
  accessToken: string,
  query: string
): Promise<ChatSpace[]> {
  const encodedQuery = encodeURIComponent(query);
  const data = await chatRequest<{ spaces?: ChatSpace[] }>(
    `/spaces:search?useAdminAccess=true&query=${encodedQuery}&pageSize=30`,
    accessToken
  );
  return data.spaces ?? [];
}

export async function createChatSpace(
  accessToken: string,
  params: {
    displayName: string;
    description?: string;
    spaceType?: 'SPACE' | 'GROUP_CHAT';
    externalUserAllowed?: boolean;
  }
): Promise<ChatSpace> {
  const body: Record<string, unknown> = {
    spaceType: params.spaceType ?? 'SPACE',
    displayName: params.displayName.trim(),
    externalUserAllowed: Boolean(params.externalUserAllowed),
  };
  if (params.description?.trim()) {
    body.spaceDetails = { description: params.description.trim() };
  }
  return chatRequest<ChatSpace>(`/spaces`, accessToken, {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export async function setupChatSpace(
  accessToken: string,
  params: { displayName: string; memberEmails: string[]; spaceType?: 'SPACE' | 'DIRECT_MESSAGE' }
): Promise<ChatSpace> {
  const memberships = params.memberEmails
    .map((e) => e.trim())
    .filter(Boolean)
    .map((email) => ({
      member: {
        name: `users/${email}`,
        type: 'HUMAN',
      },
    }));

  const space: Record<string, unknown> = {
    spaceType: params.spaceType ?? 'SPACE',
  };
  if (params.displayName.trim()) {
    space.displayName = params.displayName.trim();
  }

  return chatRequest<ChatSpace>(`/spaces:setup`, accessToken, {
    method: 'POST',
    body: JSON.stringify({ space, memberships }),
  });
}

export async function updateChatSpace(
  accessToken: string,
  spaceName: string,
  params: { displayName?: string; description?: string; useAdminAccess?: boolean }
): Promise<ChatSpace> {
  const updateMasks: string[] = [];
  const body: Record<string, unknown> = {};
  if (params.displayName !== undefined) {
    body.displayName = params.displayName.trim();
    updateMasks.push('displayName');
  }
  if (params.description !== undefined) {
    body.spaceDetails = { description: params.description.trim() };
    updateMasks.push('spaceDetails.description');
  }
  const adminQuery = params.useAdminAccess ? '&useAdminAccess=true' : '';
  return chatRequest<ChatSpace>(
    `/${spaceName}?updateMask=${encodeURIComponent(updateMasks.join(','))}${adminQuery}`,
    accessToken,
    {
      method: 'PATCH',
      body: JSON.stringify(body),
    }
  );
}

export async function deleteChatSpace(
  accessToken: string,
  spaceName: string,
  useAdminAccess = false
): Promise<void> {
  const adminQuery = useAdminAccess ? '?useAdminAccess=true' : '';
  await chatRequest<Record<string, never>>(`/${spaceName}${adminQuery}`, accessToken, {
    method: 'DELETE',
  });
}

// ---------- Messages ----------

export async function listChatMessages(
  accessToken: string,
  spaceName: string,
  pageSize = 40
): Promise<ChatMessage[]> {
  const data = await chatRequest<{ messages?: ChatMessage[] }>(
    `/${spaceName}/messages?pageSize=${pageSize}&orderBy=${encodeURIComponent('createTime asc')}`,
    accessToken
  );
  return data.messages ?? [];
}

export async function createChatMessage(
  accessToken: string,
  spaceName: string,
  text: string,
  replyThreadName?: string
): Promise<ChatMessage> {
  const body: Record<string, unknown> = { text: text.trim() };
  let query = '';
  if (replyThreadName) {
    body.thread = { name: replyThreadName };
    query = '?messageReplyOption=REPLY_MESSAGE_FALLBACK_TO_NEW_THREAD';
  }
  return chatRequest<ChatMessage>(`/${spaceName}/messages${query}`, accessToken, {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export async function updateChatMessage(
  accessToken: string,
  messageName: string,
  text: string
): Promise<ChatMessage> {
  return chatRequest<ChatMessage>(`/${messageName}?updateMask=text`, accessToken, {
    method: 'PATCH',
    body: JSON.stringify({ text: text.trim() }),
  });
}

export async function deleteChatMessage(
  accessToken: string,
  messageName: string
): Promise<void> {
  await chatRequest<Record<string, never>>(`/${messageName}?force=true`, accessToken, {
    method: 'DELETE',
  });
}

// ---------- Reactions ----------

export async function listMessageReactions(
  accessToken: string,
  messageName: string
): Promise<ChatReaction[]> {
  const data = await chatRequest<{ reactions?: ChatReaction[] }>(
    `/${messageName}/reactions?pageSize=50`,
    accessToken
  );
  return data.reactions ?? [];
}

export async function createMessageReaction(
  accessToken: string,
  messageName: string,
  unicodeEmoji: string
): Promise<ChatReaction> {
  return chatRequest<ChatReaction>(`/${messageName}/reactions`, accessToken, {
    method: 'POST',
    body: JSON.stringify({
      emoji: { unicode: unicodeEmoji },
    }),
  });
}

export async function deleteMessageReaction(
  accessToken: string,
  reactionName: string
): Promise<void> {
  await chatRequest<Record<string, never>>(`/${reactionName}`, accessToken, {
    method: 'DELETE',
  });
}

// ---------- Memberships ----------

export async function listSpaceMemberships(
  accessToken: string,
  spaceName: string,
  useAdminAccess = false
): Promise<ChatMembership[]> {
  const adminQuery = useAdminAccess ? '&useAdminAccess=true' : '';
  const data = await chatRequest<{ memberships?: ChatMembership[] }>(
    `/${spaceName}/members?pageSize=50${adminQuery}`,
    accessToken
  );
  return data.memberships ?? [];
}

export async function createSpaceMembership(
  accessToken: string,
  spaceName: string,
  userEmailOrId: string,
  role: 'ROLE_MEMBER' | 'ROLE_MANAGER' = 'ROLE_MEMBER',
  useAdminAccess = false
): Promise<ChatMembership> {
  const adminQuery = useAdminAccess ? '?useAdminAccess=true' : '';
  const memberName = userEmailOrId.startsWith('users/')
    ? userEmailOrId
    : `users/${userEmailOrId.trim()}`;
  return chatRequest<ChatMembership>(`/${spaceName}/members${adminQuery}`, accessToken, {
    method: 'POST',
    body: JSON.stringify({
      role,
      member: { name: memberName, type: 'HUMAN' },
    }),
  });
}

export async function updateSpaceMembershipRole(
  accessToken: string,
  membershipName: string,
  role: 'ROLE_MEMBER' | 'ROLE_MANAGER',
  useAdminAccess = false
): Promise<ChatMembership> {
  const adminQuery = useAdminAccess ? '&useAdminAccess=true' : '';
  return chatRequest<ChatMembership>(
    `/${membershipName}?updateMask=role${adminQuery}`,
    accessToken,
    {
      method: 'PATCH',
      body: JSON.stringify({ role }),
    }
  );
}

export async function deleteSpaceMembership(
  accessToken: string,
  membershipName: string,
  useAdminAccess = false
): Promise<void> {
  const adminQuery = useAdminAccess ? '?useAdminAccess=true' : '';
  await chatRequest<Record<string, never>>(`/${membershipName}${adminQuery}`, accessToken, {
    method: 'DELETE',
  });
}

// ---------- Custom Emojis ----------

export async function listCustomEmojis(accessToken: string): Promise<ChatCustomEmoji[]> {
  const data = await chatRequest<{ customEmojis?: ChatCustomEmoji[] }>(
    `/customEmojis?pageSize=50`,
    accessToken
  );
  return data.customEmojis ?? [];
}

export async function createCustomEmoji(
  accessToken: string,
  params: { emojiName: string; filename: string; imageDataBase64: string }
): Promise<ChatCustomEmoji> {
  const normalizedName = params.emojiName.startsWith(':')
    ? params.emojiName
    : `:${params.emojiName.replace(/[^a-zA-Z0-9_-]/g, '').toLowerCase()}:`;
  return chatRequest<ChatCustomEmoji>(`/customEmojis`, accessToken, {
    method: 'POST',
    body: JSON.stringify({
      emojiName: normalizedName,
      payload: {
        filename: params.filename,
        fileContent: params.imageDataBase64,
      },
    }),
  });
}

export async function deleteCustomEmoji(
  accessToken: string,
  emojiResourceName: string
): Promise<void> {
  await chatRequest<Record<string, never>>(`/${emojiResourceName}`, accessToken, {
    method: 'DELETE',
  });
}

// ---------- Read State, Notification Settings & Sections ----------

export async function getSpaceReadState(
  accessToken: string,
  spaceId: string
): Promise<ChatSpaceReadState> {
  return chatRequest<ChatSpaceReadState>(
    `/users/me/spaces/${spaceId}/spaceReadState`,
    accessToken
  );
}

export async function markSpaceReadNow(
  accessToken: string,
  spaceId: string
): Promise<ChatSpaceReadState> {
  return chatRequest<ChatSpaceReadState>(
    `/users/me/spaces/${spaceId}/spaceReadState?updateMask=lastReadTime`,
    accessToken,
    {
      method: 'PATCH',
      body: JSON.stringify({ lastReadTime: new Date().toISOString() }),
    }
  );
}

export async function getSpaceNotificationSetting(
  accessToken: string,
  spaceId: string
): Promise<ChatNotificationSetting> {
  return chatRequest<ChatNotificationSetting>(
    `/users/me/spaces/${spaceId}/spaceNotificationSetting`,
    accessToken
  );
}

export async function updateSpaceNotificationSetting(
  accessToken: string,
  spaceId: string,
  params: { notificationSetting?: string; muteSetting?: string }
): Promise<ChatNotificationSetting> {
  const masks: string[] = [];
  const body: Record<string, string> = {};
  if (params.notificationSetting) {
    body.notificationSetting = params.notificationSetting;
    masks.push('notificationSetting');
  }
  if (params.muteSetting) {
    body.muteSetting = params.muteSetting;
    masks.push('muteSetting');
  }
  return chatRequest<ChatNotificationSetting>(
    `/users/me/spaces/${spaceId}/spaceNotificationSetting?updateMask=${encodeURIComponent(masks.join(','))}`,
    accessToken,
    {
      method: 'PATCH',
      body: JSON.stringify(body),
    }
  );
}

export async function listUserSections(accessToken: string): Promise<ChatSection[]> {
  const data = await chatRequest<{ sections?: ChatSection[] }>(
    `/users/me/sections?pageSize=50`,
    accessToken
  );
  return data.sections ?? [];
}

export async function createUserSection(
  accessToken: string,
  displayName: string
): Promise<ChatSection> {
  return chatRequest<ChatSection>(`/users/me/sections`, accessToken, {
    method: 'POST',
    body: JSON.stringify({ displayName: displayName.trim(), type: 'CUSTOM_SECTION' }),
  });
}

export async function deleteUserSection(
  accessToken: string,
  sectionName: string
): Promise<void> {
  await chatRequest<Record<string, never>>(`/${sectionName}`, accessToken, {
    method: 'DELETE',
  });
}

export async function listSectionItems(
  accessToken: string,
  sectionName: string
): Promise<ChatSectionItem[]> {
  const data = await chatRequest<{ sectionItems?: ChatSectionItem[] }>(
    `/${sectionName}/items?pageSize=50`,
    accessToken
  );
  return data.sectionItems ?? [];
}
