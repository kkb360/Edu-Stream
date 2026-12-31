// Shared types for Google Contacts (People API), Google Chat API v1, and Google Meet API v2

export interface PersonName {
  displayName?: string;
  givenName?: string;
  familyName?: string;
  metadata?: { primary?: boolean };
}

export interface PersonEmail {
  value: string;
  type?: string;
  metadata?: { primary?: boolean };
}

export interface PersonPhone {
  value: string;
  type?: string;
  metadata?: { primary?: boolean };
}

export interface PersonAddress {
  formattedValue?: string;
  streetAddress?: string;
  city?: string;
  region?: string;
  postalCode?: string;
  country?: string;
  type?: string;
}

export interface PersonOrganization {
  name?: string;
  title?: string;
  department?: string;
  metadata?: { primary?: boolean };
}

export interface PersonBirthday {
  date?: { year?: number; month?: number; day?: number };
  text?: string;
}

export interface PersonGender {
  value?: string;
  formattedValue?: string;
}

export interface PersonPhoto {
  url?: string;
  default?: boolean;
}

export interface PersonBiography {
  value?: string;
}

export interface PersonResource {
  resourceName: string;
  etag?: string;
  names?: PersonName[];
  emailAddresses?: PersonEmail[];
  phoneNumbers?: PersonPhone[];
  addresses?: PersonAddress[];
  organizations?: PersonOrganization[];
  birthdays?: PersonBirthday[];
  genders?: PersonGender[];
  photos?: PersonPhoto[];
  biographies?: PersonBiography[];
}

export interface ContactGroupResource {
  resourceName: string;
  etag?: string;
  name?: string;
  formattedName?: string;
  groupType?: string;
  memberCount?: number;
  memberResourceNames?: string[];
}

export interface ContactDraft {
  givenName: string;
  familyName: string;
  email: string;
  phone: string;
  organization: string;
  jobTitle: string;
  address: string;
  notes: string;
}

// ---------- Google Chat API v1 ----------

export type ChatSpaceType = 'SPACE' | 'GROUP_CHAT' | 'DIRECT_MESSAGE' | 'SPACE_TYPE_UNSPECIFIED';

export interface ChatSpace {
  name: string;
  displayName?: string;
  type?: string;
  spaceType?: ChatSpaceType;
  spaceThreadingState?: string;
  singleUserBotDm?: boolean;
  externalUserAllowed?: boolean;
  spaceDetails?: {
    description?: string;
    guidelines?: string;
  };
  spaceHistoryState?: string;
  spaceUri?: string;
  memberCount?: {
    joinedDirectHumanUserCount?: number;
    joinedGroupCount?: number;
  };
  createTime?: string;
  lastActiveTime?: string;
  adminInstalled?: boolean;
}

export interface ChatUser {
  name?: string;
  displayName?: string;
  domainId?: string;
  type?: string;
  isAnonymous?: boolean;
}

export interface ChatEmoji {
  unicode?: string;
  customEmoji?: {
    name?: string;
    uid?: string;
    emojiName?: string;
    temporaryImageUri?: string;
  };
}

export interface ChatEmojiReactionSummary {
  emoji: ChatEmoji;
  reactionCount?: number;
}

export interface ChatReaction {
  name: string;
  user?: ChatUser;
  emoji: ChatEmoji;
}

export interface ChatMessage {
  name: string;
  sender?: ChatUser;
  createTime?: string;
  lastUpdateTime?: string;
  text?: string;
  formattedText?: string;
  thread?: {
    name?: string;
    threadKey?: string;
  };
  space?: { name?: string };
  emojiReactionSummaries?: ChatEmojiReactionSummary[];
}

export interface ChatMembership {
  name: string;
  state?: string;
  role?: 'ROLE_MEMBER' | 'ROLE_MANAGER' | 'MEMBERSHIP_ROLE_UNSPECIFIED';
  member?: ChatUser;
  createTime?: string;
}

export interface ChatCustomEmoji {
  name: string;
  uid?: string;
  emojiName: string;
  temporaryImageUri?: string;
}

export interface ChatSpaceReadState {
  name: string;
  lastReadTime?: string;
}

export interface ChatNotificationSetting {
  name: string;
  notificationSetting?: string;
  muteSetting?: string;
}

export interface ChatSection {
  name: string;
  displayName?: string;
  sortOrder?: number;
  type?: string;
}

export interface ChatSectionItem {
  name: string;
  space?: string;
}

// ---------- Google Meet REST API v2 ----------

export type MeetAccessType = 'ACCESS_TYPE_UNSPECIFIED' | 'OPEN' | 'TRUSTED' | 'RESTRICTED';
export type MeetEntryPointAccess = 'ENTRY_POINT_ACCESS_UNSPECIFIED' | 'ALL' | 'CREATOR_APP_ONLY';
export type MeetModeration = 'MODERATION_UNSPECIFIED' | 'OFF' | 'ON';
export type MeetAutoArtifact = 'AUTO_GENERATION_TYPE_UNSPECIFIED' | 'ON' | 'OFF';

export interface MeetSpaceConfig {
  accessType?: MeetAccessType;
  entryPointAccess?: MeetEntryPointAccess;
  moderation?: MeetModeration;
  moderationRestrictions?: {
    chatRestriction?: string;
    reactionRestriction?: string;
    presentRestriction?: string;
    defaultJoinAsViewerType?: string;
  };
  attendanceReportGenerationType?: string;
  artifactConfig?: {
    recordingConfig?: { autoRecordingGeneration?: MeetAutoArtifact };
    transcriptionConfig?: { autoTranscriptionGeneration?: MeetAutoArtifact };
    smartNotesConfig?: { autoSmartNotesGeneration?: MeetAutoArtifact };
  };
}

export interface MeetSpace {
  name: string;
  meetingUri?: string;
  meetingCode?: string;
  config?: MeetSpaceConfig;
  activeConference?: {
    conferenceRecord?: string;
  };
}

export interface MeetConferenceRecord {
  name: string;
  startTime?: string;
  endTime?: string;
  expireTime?: string;
  space?: string;
}

export interface MeetParticipant {
  name: string;
  earliestStartTime?: string;
  latestEndTime?: string;
  signedinUser?: { user?: string; displayName?: string };
  anonymousUser?: { displayName?: string };
  phoneUser?: { displayName?: string };
}

export interface MeetParticipantSession {
  name: string;
  startTime?: string;
  endTime?: string;
}

export interface MeetRecording {
  name: string;
  state?: string;
  startTime?: string;
  endTime?: string;
  driveDestination?: {
    file?: string;
    exportUri?: string;
  };
}

export interface MeetTranscript {
  name: string;
  state?: string;
  startTime?: string;
  endTime?: string;
  docsDestination?: {
    document?: string;
    exportUri?: string;
  };
}

export interface MeetTranscriptEntry {
  name: string;
  participant?: string;
  text?: string;
  languageCode?: string;
  startTime?: string;
  endTime?: string;
}

// ---------- Explicit User Confirmation Modal Actions ----------

export interface WorkspaceConfirmAction {
  id: string;
  service: 'contacts' | 'chat' | 'meet';
  title: string;
  description: string;
  details: { label: string; value: string }[];
  warning?: string;
  confirmLabel: string;
  destructive?: boolean;
  execute: () => Promise<void>;
}
