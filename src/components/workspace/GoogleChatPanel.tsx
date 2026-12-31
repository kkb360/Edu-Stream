import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  Bell,
  CheckCheck,
  ExternalLink,
  FolderKanban,
  Loader2,
  MessageSquare,
  Pencil,
  Plus,
  RefreshCw,
  Reply,
  Search,
  Send,
  SmilePlus,
  Trash2,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import type {
  ChatCustomEmoji,
  ChatMembership,
  ChatMessage,
  ChatNotificationSetting,
  ChatSection,
  ChatSpace,
  ChatSpaceReadState,
  WorkspaceConfirmAction,
} from '../../types/workspace';
import { CHAT_CONSOLE_CONFIG_URL } from '../../lib/googleAuth';
import {
  createChatMessage,
  createChatSpace,
  createCustomEmoji,
  createMessageReaction,
  createSpaceMembership,
  createUserSection,
  deleteChatMessage,
  deleteChatSpace,
  deleteCustomEmoji,
  deleteSpaceMembership,
  deleteUserSection,
  getSpaceNotificationSetting,
  getSpaceReadState,
  listChatMessages,
  listChatSpaces,
  listCustomEmojis,
  listSpaceMemberships,
  listUserSections,
  markSpaceReadNow,
  searchAdminChatSpaces,
  setupChatSpace,
  updateChatMessage,
  updateChatSpace,
  updateSpaceMembershipRole,
  updateSpaceNotificationSetting,
} from '../../lib/googleChatApi';
import {
  formatShortTimestamp,
  WorkspaceAuthError,
  WorkspaceNotConfiguredError,
} from '../../lib/workspaceHelpers';
import { useAppLanguage } from '../../lib/i18n';

interface GoogleChatPanelProps {
  accessToken: string;
  onTokenExpired: (message: string) => void;
  onRequestConfirm: (action: WorkspaceConfirmAction) => void;
  onToast: (message: string, tone?: 'success' | 'error') => void;
}

type SidePanelTab = 'messages' | 'members' | 'settings' | 'emojis' | 'sections';

const QUICK_REACTIONS = ['👍', '❤️', '🙏', '🔥', '✅'];

export const GoogleChatPanel: React.FC<GoogleChatPanelProps> = ({
  accessToken,
  onTokenExpired,
  onRequestConfirm,
  onToast,
}) => {
  const { lang } = useAppLanguage();
  const [spaces, setSpaces] = useState<ChatSpace[]>([]);
  const [selectedSpace, setSelectedSpace] = useState<ChatSpace | null>(null);
  const [sideTab, setSideTab] = useState<SidePanelTab>('messages');
  const [adminSearchQuery, setAdminSearchQuery] = useState('');
  const [isAdminSearchMode, setIsAdminSearchMode] = useState(false);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [memberships, setMemberships] = useState<ChatMembership[]>([]);
  const [readState, setReadState] = useState<ChatSpaceReadState | null>(null);
  const [notifSetting, setNotifSetting] = useState<ChatNotificationSetting | null>(null);
  const [customEmojis, setCustomEmojis] = useState<ChatCustomEmoji[]>([]);
  const [sections, setSections] = useState<ChatSection[]>([]);

  const [isLoadingSpaces, setIsLoadingSpaces] = useState(false);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [configUrlError, setConfigUrlError] = useState<string | null>(null);

  // Message composer & editing
  const [composerText, setComposerText] = useState('');
  const [replyTarget, setReplyTarget] = useState<ChatMessage | null>(null);
  const [editingMessage, setEditingMessage] = useState<ChatMessage | null>(null);
  const [editMessageText, setEditMessageText] = useState('');

  // Create / Setup Space modal
  const [showCreateSpace, setShowCreateSpace] = useState(false);
  const [newSpaceName, setNewSpaceName] = useState('');
  const [newSpaceDesc, setNewSpaceDesc] = useState('');
  const [newSpaceType, setNewSpaceType] = useState<'SPACE' | 'GROUP_CHAT'>('SPACE');
  const [newSpaceExternal, setNewSpaceExternal] = useState(false);
  const [setupEmails, setSetupEmails] = useState('');

  // Edit Space form
  const [editSpaceName, setEditSpaceName] = useState('');
  const [editSpaceDesc, setEditSpaceDesc] = useState('');

  // Member add form
  const [newMemberEmail, setNewMemberEmail] = useState('');
  const [newMemberRole, setNewMemberRole] = useState<'ROLE_MEMBER' | 'ROLE_MANAGER'>('ROLE_MEMBER');

  // Custom Emoji & Section forms
  const [newEmojiName, setNewEmojiName] = useState('');
  const [newEmojiFile, setNewEmojiFile] = useState<File | null>(null);
  const [newSectionName, setNewSectionName] = useState('');

  const handleApiError = useCallback(
    (err: unknown, fallback: string) => {
      if (err instanceof WorkspaceAuthError) {
        onTokenExpired(err.message);
        return;
      }
      if (err instanceof WorkspaceNotConfiguredError) {
        setConfigUrlError(err.configUrl || CHAT_CONSOLE_CONFIG_URL);
        setError(err.message);
        return;
      }
      setConfigUrlError(null);
      setError(err instanceof Error ? err.message : fallback);
    },
    [onTokenExpired]
  );

  const loadSpaces = useCallback(async () => {
    setIsLoadingSpaces(true);
    setError(null);
    setConfigUrlError(null);
    setIsAdminSearchMode(false);
    try {
      const list = await listChatSpaces(accessToken);
      setSpaces(list);
      setSelectedSpace((prev) =>
        prev ? list.find((s) => s.name === prev.name) ?? list[0] ?? null : list[0] ?? null
      );
    } catch (err) {
      handleApiError(err, 'Unable to load Google Chat spaces.');
    } finally {
      setIsLoadingSpaces(false);
    }
  }, [accessToken, handleApiError]);

  useEffect(() => {
    void loadSpaces();
  }, [loadSpaces]);

  const loadSpaceDetails = useCallback(
    async (space: ChatSpace, tab: SidePanelTab) => {
      setIsLoadingDetail(true);
      setError(null);
      const spaceId = space.name.replace(/^spaces\//, '');
      try {
        if (tab === 'messages') {
          const list = await listChatMessages(accessToken, space.name);
          setMessages(list);
        } else if (tab === 'members') {
          const list = await listSpaceMemberships(accessToken, space.name, isAdminSearchMode);
          setMemberships(list);
        } else if (tab === 'settings') {
          setEditSpaceName(space.displayName || '');
          setEditSpaceDesc(space.spaceDetails?.description || '');
          const [rs, ns] = await Promise.all([
            getSpaceReadState(accessToken, spaceId).catch(() => null),
            getSpaceNotificationSetting(accessToken, spaceId).catch(() => null),
          ]);
          setReadState(rs);
          setNotifSetting(ns);
        }
      } catch (err) {
        handleApiError(err, 'Unable to load Google Chat details.');
      } finally {
        setIsLoadingDetail(false);
      }
    },
    [accessToken, handleApiError, isAdminSearchMode]
  );

  const loadGlobalTab = useCallback(
    async (tab: SidePanelTab) => {
      setIsLoadingDetail(true);
      setError(null);
      try {
        if (tab === 'emojis') {
          setCustomEmojis(await listCustomEmojis(accessToken));
        } else if (tab === 'sections') {
          setSections(await listUserSections(accessToken));
        }
      } catch (err) {
        handleApiError(err, 'Unable to load Google Chat data.');
      } finally {
        setIsLoadingDetail(false);
      }
    },
    [accessToken, handleApiError]
  );

  useEffect(() => {
    if (sideTab === 'emojis' || sideTab === 'sections') {
      void loadGlobalTab(sideTab);
    } else if (selectedSpace) {
      void loadSpaceDetails(selectedSpace, sideTab);
    }
  }, [selectedSpace, sideTab, loadSpaceDetails, loadGlobalTab]);

  const handleAdminSpaceSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = adminSearchQuery.trim();
    if (!q) {
      await loadSpaces();
      return;
    }
    setIsLoadingSpaces(true);
    setError(null);
    setConfigUrlError(null);
    try {
      const results = await searchAdminChatSpaces(
        accessToken,
        `display_name:"${q}"`
      );
      setSpaces(results);
      setIsAdminSearchMode(true);
      setSelectedSpace(results[0] ?? null);
    } catch (err) {
      handleApiError(err, 'Admin space search failed.');
    } finally {
      setIsLoadingSpaces(false);
    }
  };

  const requestCreateSpace = (e: React.FormEvent) => {
    e.preventDefault();
    const name = newSpaceName.trim();
    if (!name) return;
    const memberEmails = setupEmails
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    onRequestConfirm({
      id: `create-space-${Date.now()}`,
      service: 'chat',
      title: memberEmails.length > 0 ? 'Set Up Google Chat Space' : 'Create Google Chat Space',
      description:
        memberEmails.length > 0
          ? 'Creates a new Google Chat space and invites the listed Workspace members.'
          : 'Creates a new Google Chat space in your Workspace account.',
      details: [
        { label: 'Space Name', value: name },
        { label: 'Type', value: newSpaceType },
        { label: 'External Users', value: newSpaceExternal ? 'Allowed' : 'Org only' },
        { label: 'Invited Emails', value: memberEmails.length ? memberEmails.join(', ') : 'Just you' },
      ],
      confirmLabel: 'Create Space',
      execute: async () => {
        const created =
          memberEmails.length > 0
            ? await setupChatSpace(accessToken, {
                displayName: name,
                memberEmails,
                spaceType: 'SPACE',
              })
            : await createChatSpace(accessToken, {
                displayName: name,
                description: newSpaceDesc,
                spaceType: newSpaceType,
                externalUserAllowed: newSpaceExternal,
              });
        setSpaces((prev) => [created, ...prev]);
        setSelectedSpace(created);
        setShowCreateSpace(false);
        setNewSpaceName('');
        setNewSpaceDesc('');
        setSetupEmails('');
        onToast(`Created Google Chat space "${created.displayName || name}".`);
      },
    });
  };

  const requestSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSpace || !composerText.trim()) return;
    const text = composerText.trim();
    const space = selectedSpace;
    const threadName = replyTarget?.thread?.name;

    onRequestConfirm({
      id: `send-msg-${Date.now()}`,
      service: 'chat',
      title: threadName ? 'Send Thread Reply' : 'Send Google Chat Message',
      description: 'Posts this message visibly to members of the selected Google Chat space.',
      details: [
        { label: 'Space', value: space.displayName || space.name },
        { label: 'Message', value: text },
        ...(threadName ? [{ label: 'Replying in', value: 'Existing thread' }] : []),
      ],
      confirmLabel: 'Send Message',
      execute: async () => {
        const sent = await createChatMessage(accessToken, space.name, text, threadName);
        setMessages((prev) => [...prev, sent]);
        setComposerText('');
        setReplyTarget(null);
        onToast('Message sent to Google Chat.');
      },
    });
  };

  const requestUpdateMessage = (msg: ChatMessage) => {
    const nextText = editMessageText.trim();
    if (!nextText) return;
    onRequestConfirm({
      id: `edit-msg-${msg.name}`,
      service: 'chat',
      title: 'Update Chat Message',
      description: 'Replaces the text of this Google Chat message.',
      details: [{ label: 'New Text', value: nextText }],
      confirmLabel: 'Update Message',
      execute: async () => {
        const updated = await updateChatMessage(accessToken, msg.name, nextText);
        setMessages((prev) => prev.map((m) => (m.name === updated.name ? updated : m)));
        setEditingMessage(null);
        setEditMessageText('');
        onToast('Updated Google Chat message.');
      },
    });
  };

  const requestDeleteMessage = (msg: ChatMessage) => {
    onRequestConfirm({
      id: `del-msg-${msg.name}`,
      service: 'chat',
      title: 'Delete Chat Message',
      description: 'Permanently deletes this message from Google Chat.',
      details: [{ label: 'Preview', value: msg.text || '(attachment/card)' }],
      confirmLabel: 'Delete Message',
      destructive: true,
      execute: async () => {
        await deleteChatMessage(accessToken, msg.name);
        setMessages((prev) => prev.filter((m) => m.name !== msg.name));
        onToast('Message deleted.');
      },
    });
  };

  const requestAddReaction = (msg: ChatMessage, emoji: string) => {
    onRequestConfirm({
      id: `react-${msg.name}-${emoji}`,
      service: 'chat',
      title: 'Add Emoji Reaction',
      description: `Add ${emoji} reaction to this message in Google Chat.`,
      details: [{ label: 'Reaction', value: emoji }],
      confirmLabel: 'Add Reaction',
      execute: async () => {
        await createMessageReaction(accessToken, msg.name, emoji);
        if (selectedSpace) {
          setMessages(await listChatMessages(accessToken, selectedSpace.name));
        }
        onToast(`Added ${emoji} reaction.`);
      },
    });
  };

  const requestUpdateSpace = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSpace) return;
    const target = selectedSpace;
    onRequestConfirm({
      id: `update-space-${target.name}`,
      service: 'chat',
      title: 'Update Space Metadata',
      description: 'Updates the display name and description for this Google Chat space.',
      details: [
        { label: 'Display Name', value: editSpaceName || '—' },
        { label: 'Description', value: editSpaceDesc || '—' },
      ],
      confirmLabel: 'Save Space Settings',
      execute: async () => {
        const updated = await updateChatSpace(accessToken, target.name, {
          displayName: editSpaceName,
          description: editSpaceDesc,
          useAdminAccess: isAdminSearchMode,
        });
        setSpaces((prev) => prev.map((s) => (s.name === updated.name ? updated : s)));
        setSelectedSpace(updated);
        onToast('Space settings updated.');
      },
    });
  };

  const requestDeleteSpace = (space: ChatSpace) => {
    onRequestConfirm({
      id: `delete-space-${space.name}`,
      service: 'chat',
      title: 'Delete Google Chat Space',
      description: 'Deletes this space and removes member access to its messages and files.',
      details: [{ label: 'Space', value: space.displayName || space.name }],
      warning: 'This destructive action cannot be undone.',
      confirmLabel: 'Delete Space',
      destructive: true,
      execute: async () => {
        await deleteChatSpace(accessToken, space.name, isAdminSearchMode);
        setSpaces((prev) => prev.filter((s) => s.name !== space.name));
        setSelectedSpace(null);
        setMessages([]);
        onToast('Google Chat space deleted.');
      },
    });
  };

  const requestAddMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSpace || !newMemberEmail.trim()) return;
    const space = selectedSpace;
    const email = newMemberEmail.trim();
    onRequestConfirm({
      id: `add-chat-member-${Date.now()}`,
      service: 'chat',
      title: 'Add Space Member',
      description: `Adds ${email} to "${space.displayName || space.name}".`,
      details: [
        { label: 'Member', value: email },
        { label: 'Role', value: newMemberRole === 'ROLE_MANAGER' ? 'Manager' : 'Member' },
      ],
      confirmLabel: 'Add Member',
      execute: async () => {
        const created = await createSpaceMembership(
          accessToken,
          space.name,
          email,
          newMemberRole,
          isAdminSearchMode
        );
        setMemberships((prev) => [...prev, created]);
        setNewMemberEmail('');
        onToast(`Added ${email} to space.`);
      },
    });
  };

  const requestToggleMemberRole = (m: ChatMembership) => {
    const nextRole = m.role === 'ROLE_MANAGER' ? 'ROLE_MEMBER' : 'ROLE_MANAGER';
    onRequestConfirm({
      id: `role-${m.name}`,
      service: 'chat',
      title: 'Update Member Role',
      description: `Change role for ${m.member?.displayName || m.member?.name || 'member'}.`,
      details: [
        { label: 'Current Role', value: m.role || 'ROLE_MEMBER' },
        { label: 'New Role', value: nextRole },
      ],
      confirmLabel: 'Update Role',
      execute: async () => {
        const updated = await updateSpaceMembershipRole(
          accessToken,
          m.name,
          nextRole,
          isAdminSearchMode
        );
        setMemberships((prev) => prev.map((x) => (x.name === updated.name ? updated : x)));
        onToast('Member role updated.');
      },
    });
  };

  const requestRemoveMember = (m: ChatMembership) => {
    onRequestConfirm({
      id: `rm-member-${m.name}`,
      service: 'chat',
      title: 'Remove Space Member',
      description: `Removes ${m.member?.displayName || m.member?.name || 'this member'} from the space.`,
      details: [{ label: 'Member', value: m.member?.displayName || m.member?.name || m.name }],
      confirmLabel: 'Remove Member',
      destructive: true,
      execute: async () => {
        await deleteSpaceMembership(accessToken, m.name, isAdminSearchMode);
        setMemberships((prev) => prev.filter((x) => x.name !== m.name));
        onToast('Member removed from space.');
      },
    });
  };

  const requestMarkRead = () => {
    if (!selectedSpace) return;
    const spaceId = selectedSpace.name.replace(/^spaces\//, '');
    onRequestConfirm({
      id: `read-state-${spaceId}`,
      service: 'chat',
      title: 'Mark Space as Read',
      description: 'Updates your last-read timestamp to now for this space.',
      details: [{ label: 'Space', value: selectedSpace.displayName || selectedSpace.name }],
      confirmLabel: 'Mark Read',
      execute: async () => {
        setReadState(await markSpaceReadNow(accessToken, spaceId));
        onToast('Marked space as read.');
      },
    });
  };

  const requestUpdateNotifications = (muteSetting: 'MUTED' | 'UNMUTED') => {
    if (!selectedSpace) return;
    const spaceId = selectedSpace.name.replace(/^spaces\//, '');
    onRequestConfirm({
      id: `notif-${spaceId}-${muteSetting}`,
      service: 'chat',
      title: muteSetting === 'MUTED' ? 'Mute Space' : 'Unmute Space',
      description: 'Updates your notification preference for this space.',
      details: [{ label: 'Mute Setting', value: muteSetting }],
      confirmLabel: muteSetting === 'MUTED' ? 'Mute' : 'Unmute',
      execute: async () => {
        setNotifSetting(await updateSpaceNotificationSetting(accessToken, spaceId, { muteSetting }));
        onToast(`Space ${muteSetting === 'MUTED' ? 'muted' : 'unmuted'}.`);
      },
    });
  };

  const requestCreateEmoji = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmojiName.trim() || !newEmojiFile) return;
    const file = newEmojiFile;
    const emojiName = newEmojiName.trim();
    onRequestConfirm({
      id: `emoji-${Date.now()}`,
      service: 'chat',
      title: 'Create Custom Emoji',
      description: 'Uploads this image as an organization custom emoji in Google Chat.',
      details: [
        { label: 'Emoji Name', value: emojiName },
        { label: 'File', value: file.name },
      ],
      confirmLabel: 'Upload Emoji',
      execute: async () => {
        const buffer = await file.arrayBuffer();
        const bytes = new Uint8Array(buffer);
        let binary = '';
        for (let i = 0; i < bytes.byteLength; i++) binary += String.fromCharCode(bytes[i]);
        const created = await createCustomEmoji(accessToken, {
          emojiName,
          filename: file.name,
          imageDataBase64: btoa(binary),
        });
        setCustomEmojis((prev) => [created, ...prev]);
        setNewEmojiName('');
        setNewEmojiFile(null);
        onToast(`Created custom emoji ${created.emojiName}.`);
      },
    });
  };

  const requestDeleteEmoji = (emoji: ChatCustomEmoji) => {
    onRequestConfirm({
      id: `del-emoji-${emoji.name}`,
      service: 'chat',
      title: 'Delete Custom Emoji',
      description: `Removes ${emoji.emojiName} from your organization.`,
      details: [{ label: 'Emoji', value: emoji.emojiName }],
      confirmLabel: 'Delete Emoji',
      destructive: true,
      execute: async () => {
        await deleteCustomEmoji(accessToken, emoji.name);
        setCustomEmojis((prev) => prev.filter((e) => e.name !== emoji.name));
        onToast(`Deleted ${emoji.emojiName}.`);
      },
    });
  };

  const requestCreateSection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSectionName.trim()) return;
    const name = newSectionName.trim();
    onRequestConfirm({
      id: `section-${Date.now()}`,
      service: 'chat',
      title: 'Create Sidebar Section',
      description: 'Creates a custom section to organize your Google Chat spaces.',
      details: [{ label: 'Section Name', value: name }],
      confirmLabel: 'Create Section',
      execute: async () => {
        const created = await createUserSection(accessToken, name);
        setSections((prev) => [...prev, created]);
        setNewSectionName('');
        onToast(`Created section "${created.displayName || name}".`);
      },
    });
  };

  const requestDeleteSection = (section: ChatSection) => {
    onRequestConfirm({
      id: `del-section-${section.name}`,
      service: 'chat',
      title: 'Delete Section',
      description: 'Deletes this custom section from your Google Chat sidebar.',
      details: [{ label: 'Section', value: section.displayName || section.name }],
      confirmLabel: 'Delete Section',
      destructive: true,
      execute: async () => {
        await deleteUserSection(accessToken, section.name);
        setSections((prev) => prev.filter((s) => s.name !== section.name));
        onToast('Deleted section.');
      },
    });
  };

  return (
    <div className="space-y-4">
      {/* Honest Prerequisite Notice */}
      <div className="rounded-lg bg-[#1A140E] border border-[#D6A964]/25 px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-stone-300">
        <span>
          {lang === 'zu'
            ? 'I-Google Chat API idinga i-akhawunti ye-Business/Enterprise Google Workspace kanye nesilungiselelo se-Chat app ku-Cloud Console.'
            : 'Requires a Business/Enterprise Google Workspace account and one-time Chat app setup in Google Cloud Console.'}
        </span>
        <a
          href={CHAT_CONSOLE_CONFIG_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-[#5EDCE6] hover:underline font-semibold shrink-0"
        >
          <span>Chat Console</span>
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg bg-[#E0527A]/15 border border-[#E0527A]/40 px-4 py-3 text-xs text-pink-100 flex items-start gap-2.5"
        >
          <AlertCircle className="w-4 h-4 text-[#FF88AA] shrink-0 mt-0.5" />
          <div className="space-y-1.5">
            <p className="leading-relaxed">{error}</p>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => void loadSpaces()}
                className="text-[#5EDCE6] hover:underline font-semibold cursor-pointer"
              >
                Retry
              </button>
              {configUrlError && (
                <a
                  href={configUrlError}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[#F2D196] hover:underline font-semibold"
                >
                  <span>Configure Chat App in Google Cloud Console</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Main Chat Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {([
            { id: 'messages', label: lang === 'zu' ? 'Imilayezo' : 'Messages', icon: MessageSquare },
            { id: 'members', label: lang === 'zu' ? 'Amalungu' : 'Members', icon: Users },
            { id: 'settings', label: lang === 'zu' ? 'Izilungiselelo' : 'Space Settings', icon: Bell },
            { id: 'emojis', label: lang === 'zu' ? 'Ama-emoji' : 'Custom Emojis', icon: SmilePlus },
            { id: 'sections', label: lang === 'zu' ? 'Izigaba' : 'Sections', icon: FolderKanban },
          ] as const).map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSideTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap shrink-0 cursor-pointer ${
                  sideTab === tab.id
                    ? 'bg-[#D6A964]/20 text-[#F2D196] border border-[#D6A964]/45'
                    : 'bg-[#14100C] text-stone-400 hover:text-white border border-white/10'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => void loadSpaces()}
            disabled={isLoadingSpaces}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-stone-200 bg-[#14100C] border border-white/15 rounded-md cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoadingSpaces ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={() => setShowCreateSpace(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-[#D6A964] text-[#0C0907] rounded-md cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Space</span>
          </button>
        </div>
      </div>

      {/* Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Spaces Sidebar */}
        <aside className="lg:col-span-4 rounded-xl bg-[#14100C] border border-white/10 overflow-hidden">
          <form onSubmit={(e) => void handleAdminSpaceSearch(e)} className="p-3 border-b border-white/10 flex gap-2">
            <div className="relative flex-1">
              <Search className="w-3.5 h-3.5 text-stone-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={adminSearchQuery}
                onChange={(e) => setAdminSearchQuery(e.target.value)}
                placeholder="Admin space search..."
                className="w-full pl-8 pr-2.5 py-1.5 text-xs bg-[#0C0907] border border-white/15 rounded-md text-[#F4EFE6]"
              />
            </div>
            <button
              type="submit"
              className="px-2.5 py-1.5 text-xs font-semibold bg-white/8 hover:bg-white/15 text-stone-200 rounded-md cursor-pointer"
            >
              Find
            </button>
          </form>

          {isLoadingSpaces ? (
            <div className="p-6 flex justify-center text-xs text-stone-400">
              <Loader2 className="w-4 h-4 animate-spin mr-2 text-[#5EDCE6]" />
              Loading spaces...
            </div>
          ) : spaces.length === 0 ? (
            <div className="p-6 text-center text-xs text-stone-500 space-y-1">
              <MessageSquare className="w-6 h-6 text-stone-600 mx-auto" />
              <p>No Google Chat spaces returned.</p>
            </div>
          ) : (
            <ul className="divide-y divide-white/8 max-h-[460px] overflow-y-auto">
              {spaces.map((space) => {
                const isActive = selectedSpace?.name === space.name;
                return (
                  <li key={space.name}>
                    <button
                      type="button"
                      onClick={() => setSelectedSpace(space)}
                      className={`w-full px-4 py-3 text-left transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#D6A964]/12 border-l-2 border-[#D6A964]'
                          : 'hover:bg-white/4 border-l-2 border-transparent'
                      }`}
                    >
                      <p className="text-sm font-semibold text-[#F4EFE6] truncate">
                        {space.displayName || space.name}
                      </p>
                      <p className="text-[11px] text-stone-400 mt-0.5 truncate">
                        {space.spaceType || space.type || 'SPACE'}
                        {space.memberCount?.joinedDirectHumanUserCount
                          ? ` · ${space.memberCount.joinedDirectHumanUserCount} members`
                          : ''}
                      </p>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </aside>

        {/* Active Right Pane */}
        <section className="lg:col-span-8 rounded-xl bg-[#14100C] border border-white/10 p-5 min-h-[420px] flex flex-col">
          {sideTab === 'emojis' ? (
            <div className="space-y-4">
              <h2 className="font-display text-lg font-bold text-[#F4EFE6]">Custom Emojis</h2>
              <form onSubmit={requestCreateEmoji} className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  value={newEmojiName}
                  onChange={(e) => setNewEmojiName(e.target.value)}
                  placeholder=":ubuntu_wave:"
                  className="px-3 py-2 text-xs bg-[#0C0907] border border-white/15 rounded-md text-[#F4EFE6]"
                />
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/gif"
                  onChange={(e) => setNewEmojiFile(e.target.files?.[0] ?? null)}
                  className="text-xs text-stone-300 file:mr-2 file:py-1.5 file:px-2.5 file:rounded file:border-0 file:bg-white/10 file:text-stone-100"
                />
                <button
                  type="submit"
                  disabled={!newEmojiName.trim() || !newEmojiFile}
                  className="px-3 py-2 text-xs font-bold bg-[#5EDCE6] text-[#0C0907] rounded-md cursor-pointer disabled:opacity-40"
                >
                  Upload Emoji
                </button>
              </form>
              {isLoadingDetail ? (
                <p className="text-xs text-stone-400">Loading emojis...</p>
              ) : customEmojis.length === 0 ? (
                <p className="text-xs text-stone-500">No custom emojis found.</p>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {customEmojis.map((em) => (
                    <div
                      key={em.name}
                      className="rounded-lg bg-[#0C0907] border border-white/10 p-3 flex items-center justify-between gap-2"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        {em.temporaryImageUri && (
                          <img src={em.temporaryImageUri} alt="" className="w-6 h-6 object-contain" />
                        )}
                        <span className="text-xs text-[#F4EFE6] truncate">{em.emojiName}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => requestDeleteEmoji(em)}
                        className="p-1 text-stone-400 hover:text-[#FF88AA] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : sideTab === 'sections' ? (
            <div className="space-y-4">
              <h2 className="font-display text-lg font-bold text-[#F4EFE6]">My Chat Sections</h2>
              <form onSubmit={requestCreateSection} className="flex gap-2">
                <input
                  type="text"
                  value={newSectionName}
                  onChange={(e) => setNewSectionName(e.target.value)}
                  placeholder="New section name (e.g., Health Triage)..."
                  className="flex-1 px-3 py-2 text-xs bg-[#0C0907] border border-white/15 rounded-md text-[#F4EFE6]"
                />
                <button
                  type="submit"
                  disabled={!newSectionName.trim()}
                  className="px-4 py-2 text-xs font-bold bg-[#D6A964] text-[#0C0907] rounded-md cursor-pointer disabled:opacity-40"
                >
                  Create
                </button>
              </form>
              {isLoadingDetail ? (
                <p className="text-xs text-stone-400">Loading sections...</p>
              ) : sections.length === 0 ? (
                <p className="text-xs text-stone-500">No sections found.</p>
              ) : (
                <ul className="space-y-2">
                  {sections.map((sec) => (
                    <li
                      key={sec.name}
                      className="rounded-lg bg-[#0C0907] border border-white/10 px-4 py-3 flex items-center justify-between"
                    >
                      <div>
                        <p className="text-sm font-medium text-[#F4EFE6]">
                          {sec.displayName || sec.name}
                        </p>
                        <p className="text-[11px] text-stone-500">{sec.type}</p>
                      </div>
                      {sec.type === 'CUSTOM_SECTION' && (
                        <button
                          type="button"
                          onClick={() => requestDeleteSection(sec)}
                          className="p-1.5 text-stone-400 hover:text-[#FF88AA] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ) : !selectedSpace ? (
            <div className="my-auto text-center text-xs text-stone-500">
              Select a Google Chat space on the left to inspect messages, members, or settings.
            </div>
          ) : sideTab === 'messages' ? (
            <div className="flex flex-col flex-1 gap-4">
              <div className="pb-3 border-b border-white/10 flex items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-lg font-bold text-[#F4EFE6]">
                    {selectedSpace.displayName || selectedSpace.name}
                  </h2>
                  {selectedSpace.spaceDetails?.description && (
                    <p className="text-xs text-stone-400">{selectedSpace.spaceDetails.description}</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => void loadSpaceDetails(selectedSpace, 'messages')}
                  className="p-2 text-stone-400 hover:text-white rounded-md bg-white/5 cursor-pointer"
                  aria-label="Reload messages"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isLoadingDetail ? 'animate-spin' : ''}`} />
                </button>
              </div>

              <div className="flex-1 space-y-3 max-h-[360px] overflow-y-auto pr-1">
                {isLoadingDetail ? (
                  <p className="text-xs text-stone-400">Loading messages...</p>
                ) : messages.length === 0 ? (
                  <p className="text-xs text-stone-500">No messages in this space yet.</p>
                ) : (
                  messages.map((msg) => {
                    const isEditing = editingMessage?.name === msg.name;
                    return (
                      <article
                        key={msg.name}
                        className="rounded-lg bg-[#0C0907] border border-white/10 p-3 space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-[#D6A964]">
                            {msg.sender?.displayName || msg.sender?.name || 'Member'}
                          </span>
                          <span className="text-[11px] text-stone-500">
                            {formatShortTimestamp(msg.createTime)}
                          </span>
                        </div>

                        {isEditing ? (
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={editMessageText}
                              onChange={(e) => setEditMessageText(e.target.value)}
                              className="flex-1 px-2.5 py-1.5 text-xs bg-[#14100C] border border-[#5EDCE6]/40 rounded text-[#F4EFE6]"
                            />
                            <button
                              type="button"
                              onClick={() => requestUpdateMessage(msg)}
                              className="px-2.5 py-1 text-xs font-bold bg-[#5EDCE6] text-[#0C0907] rounded cursor-pointer"
                            >
                              Save
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingMessage(null)}
                              className="px-2 py-1 text-xs text-stone-400 cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <p className="text-sm text-[#F4EFE6] whitespace-pre-wrap break-words">
                            {msg.text || msg.formattedText || '(no text)'}
                          </p>
                        )}

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                          <div className="flex flex-wrap items-center gap-1">
                            {msg.emojiReactionSummaries?.map((sum, idx) => (
                              <span
                                key={idx}
                                className="px-1.5 py-0.5 text-[11px] rounded bg-white/8 text-stone-200"
                              >
                                {sum.emoji.unicode || sum.emoji.customEmoji?.emojiName || '☺'}{' '}
                                {sum.reactionCount ?? 1}
                              </span>
                            ))}
                            {QUICK_REACTIONS.map((emoji) => (
                              <button
                                key={emoji}
                                type="button"
                                onClick={() => requestAddReaction(msg, emoji)}
                                className="px-1 py-0.5 text-[11px] opacity-60 hover:opacity-100 hover:bg-white/10 rounded cursor-pointer"
                                title={`React with ${emoji}`}
                              >
                                {emoji}
                              </button>
                            ))}
                          </div>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => setReplyTarget(msg)}
                              className="p-1 text-stone-400 hover:text-[#5EDCE6] cursor-pointer"
                              title="Reply in thread"
                            >
                              <Reply className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingMessage(msg);
                                setEditMessageText(msg.text || '');
                              }}
                              className="p-1 text-stone-400 hover:text-[#D6A964] cursor-pointer"
                              title="Edit message"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => requestDeleteMessage(msg)}
                              className="p-1 text-stone-400 hover:text-[#FF88AA] cursor-pointer"
                              title="Delete message"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })
                )}
              </div>

              <form onSubmit={requestSendMessage} className="space-y-2 pt-2 border-t border-white/10">
                {replyTarget && (
                  <div className="flex items-center justify-between text-[11px] text-[#5EDCE6] bg-[#5EDCE6]/10 px-2.5 py-1 rounded">
                    <span>Replying in thread to: {replyTarget.text?.slice(0, 50) || 'message'}</span>
                    <button
                      type="button"
                      onClick={() => setReplyTarget(null)}
                      className="cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                )}
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={composerText}
                    onChange={(e) => setComposerText(e.target.value)}
                    placeholder="Write a message to Google Chat..."
                    className="flex-1 px-3 py-2 text-sm bg-[#0C0907] border border-white/15 rounded-lg text-[#F4EFE6]"
                  />
                  <button
                    type="submit"
                    disabled={!composerText.trim()}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold bg-[#5EDCE6] text-[#0C0907] rounded-lg cursor-pointer disabled:opacity-40"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Send</span>
                  </button>
                </div>
              </form>
            </div>
          ) : sideTab === 'members' ? (
            <div className="space-y-4">
              <h2 className="font-display text-lg font-bold text-[#F4EFE6]">
                Members · {selectedSpace.displayName || selectedSpace.name}
              </h2>
              <form onSubmit={requestAddMember} className="flex flex-col sm:flex-row gap-2">
                <input
                  type="email"
                  value={newMemberEmail}
                  onChange={(e) => setNewMemberEmail(e.target.value)}
                  placeholder="Workspace email to add..."
                  className="flex-1 px-3 py-2 text-xs bg-[#0C0907] border border-white/15 rounded-md text-[#F4EFE6]"
                />
                <select
                  value={newMemberRole}
                  onChange={(e) =>
                    setNewMemberRole(e.target.value as 'ROLE_MEMBER' | 'ROLE_MANAGER')
                  }
                  className="px-3 py-2 text-xs bg-[#0C0907] border border-white/15 rounded-md text-[#F4EFE6]"
                >
                  <option value="ROLE_MEMBER">Member</option>
                  <option value="ROLE_MANAGER">Manager</option>
                </select>
                <button
                  type="submit"
                  disabled={!newMemberEmail.trim()}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-bold bg-[#D6A964] text-[#0C0907] rounded-md cursor-pointer disabled:opacity-40"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Add</span>
                </button>
              </form>

              {isLoadingDetail ? (
                <p className="text-xs text-stone-400">Loading memberships...</p>
              ) : (
                <ul className="divide-y divide-white/8">
                  {memberships.map((m) => (
                    <li key={m.name} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                      <div>
                        <p className="font-semibold text-[#F4EFE6]">
                          {m.member?.displayName || m.member?.name || m.name}
                        </p>
                        <p className="text-stone-400">
                          {m.role === 'ROLE_MANAGER' ? 'Manager' : 'Member'} · {m.state || 'JOINED'}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => requestToggleMemberRole(m)}
                          className="px-2.5 py-1 bg-white/8 hover:bg-white/15 rounded text-stone-200 cursor-pointer"
                        >
                          Toggle Role
                        </button>
                        <button
                          type="button"
                          onClick={() => requestRemoveMember(m)}
                          className="p-1.5 text-stone-400 hover:text-[#FF88AA] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ) : (
            <div className="space-y-5">
              <h2 className="font-display text-lg font-bold text-[#F4EFE6]">
                Space Settings & Read State
              </h2>

              <form onSubmit={requestUpdateSpace} className="space-y-3 text-xs">
                <label className="block space-y-1">
                  <span className="text-stone-400">Display Name</span>
                  <input
                    type="text"
                    value={editSpaceName}
                    onChange={(e) => setEditSpaceName(e.target.value)}
                    className="w-full px-3 py-2 bg-[#0C0907] border border-white/15 rounded-md text-[#F4EFE6]"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-stone-400">Description</span>
                  <textarea
                    rows={2}
                    value={editSpaceDesc}
                    onChange={(e) => setEditSpaceDesc(e.target.value)}
                    className="w-full px-3 py-2 bg-[#0C0907] border border-white/15 rounded-md text-[#F4EFE6]"
                  />
                </label>
                <button
                  type="submit"
                  className="px-4 py-2 font-bold bg-[#5EDCE6] text-[#0C0907] rounded-md cursor-pointer"
                >
                  Save Space Details
                </button>
              </form>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-white/10 text-xs">
                <div className="rounded-lg bg-[#0C0907] border border-white/10 p-3.5 space-y-2">
                  <p className="font-bold text-stone-300">Read State</p>
                  <p className="text-stone-500">
                    Last read: {formatShortTimestamp(readState?.lastReadTime) || 'Unavailable'}
                  </p>
                  <button
                    type="button"
                    onClick={requestMarkRead}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/10 hover:bg-white/15 rounded text-[#F4EFE6] cursor-pointer"
                  >
                    <CheckCheck className="w-3.5 h-3.5 text-[#5EDCE6]" />
                    <span>Mark Read Now</span>
                  </button>
                </div>

                <div className="rounded-lg bg-[#0C0907] border border-white/10 p-3.5 space-y-2">
                  <p className="font-bold text-stone-300">Notifications</p>
                  <p className="text-stone-500">
                    Status: {notifSetting?.muteSetting || notifSetting?.notificationSetting || 'Default'}
                  </p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => requestUpdateNotifications('MUTED')}
                      className="px-3 py-1.5 bg-white/10 hover:bg-white/15 rounded text-[#F4EFE6] cursor-pointer"
                    >
                      Mute
                    </button>
                    <button
                      type="button"
                      onClick={() => requestUpdateNotifications('UNMUTED')}
                      className="px-3 py-1.5 bg-white/10 hover:bg-white/15 rounded text-[#F4EFE6] cursor-pointer"
                    >
                      Unmute
                    </button>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => requestDeleteSpace(selectedSpace)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-[#FF88AA] bg-[#E0527A]/12 border border-[#E0527A]/40 hover:bg-[#E0527A]/20 rounded-md cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete This Space</span>
                </button>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Create Space Modal */}
      {showCreateSpace && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs"
        >
          <form
            onSubmit={requestCreateSpace}
            className="w-full max-w-md rounded-xl bg-[#14100C] border border-[#D6A964]/35 shadow-2xl overflow-hidden"
          >
            <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-[#F4EFE6]">
                Create Google Chat Space
              </h3>
              <button
                type="button"
                onClick={() => setShowCreateSpace(false)}
                className="p-1 text-stone-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-3 text-xs">
              <label className="block space-y-1">
                <span className="text-stone-400">Space Name</span>
                <input
                  type="text"
                  required
                  value={newSpaceName}
                  onChange={(e) => setNewSpaceName(e.target.value)}
                  className="w-full px-3 py-2 bg-[#0C0907] border border-white/15 rounded-md text-[#F4EFE6]"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-stone-400">Description</span>
                <input
                  type="text"
                  value={newSpaceDesc}
                  onChange={(e) => setNewSpaceDesc(e.target.value)}
                  className="w-full px-3 py-2 bg-[#0C0907] border border-white/15 rounded-md text-[#F4EFE6]"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-stone-400">Type</span>
                <select
                  value={newSpaceType}
                  onChange={(e) => setNewSpaceType(e.target.value as 'SPACE' | 'GROUP_CHAT')}
                  className="w-full px-3 py-2 bg-[#0C0907] border border-white/15 rounded-md text-[#F4EFE6]"
                >
                  <option value="SPACE">Named Space</option>
                  <option value="GROUP_CHAT">Group Chat</option>
                </select>
              </label>
              <label className="block space-y-1">
                <span className="text-stone-400">Invite Emails (optional, comma-separated)</span>
                <input
                  type="text"
                  value={setupEmails}
                  onChange={(e) => setSetupEmails(e.target.value)}
                  placeholder="nurse@org.org, doctor@org.org"
                  className="w-full px-3 py-2 bg-[#0C0907] border border-white/15 rounded-md text-[#F4EFE6]"
                />
              </label>
              <label className="flex items-center gap-2 text-stone-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={newSpaceExternal}
                  onChange={(e) => setNewSpaceExternal(e.target.checked)}
                />
                <span>Allow external users</span>
              </label>
            </div>
            <div className="px-5 py-3 border-t border-white/10 bg-[#0E0B08] flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowCreateSpace(false)}
                className="px-4 py-2 text-xs text-stone-300 bg-white/5 rounded-md cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-bold bg-[#D6A964] text-[#0C0907] rounded-md cursor-pointer"
              >
                Review & Create
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
