import type {
  MeetConferenceRecord,
  MeetParticipant,
  MeetParticipantSession,
  MeetRecording,
  MeetSpace,
  MeetSpaceConfig,
  MeetTranscript,
  MeetTranscriptEntry,
} from '../types/workspace';
import { classifyWorkspaceHttpError } from './workspaceHelpers';

const MEET_BASE = 'https://meet.googleapis.com/v2';

async function meetRequest<T>(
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

  const res = await fetch(`${MEET_BASE}${path}`, {
    ...init,
    headers,
  });

  if (res.status === 204) {
    return {} as T;
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw classifyWorkspaceHttpError(res.status, data, 'meet');
  }
  return data as T;
}

export async function createMeetSpace(
  accessToken: string,
  config?: MeetSpaceConfig
): Promise<MeetSpace> {
  const body = config ? { config } : {};
  return meetRequest<MeetSpace>(`/spaces`, accessToken, {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export async function getMeetSpace(
  accessToken: string,
  spaceName: string
): Promise<MeetSpace> {
  return meetRequest<MeetSpace>(`/${spaceName}`, accessToken);
}

export async function updateMeetSpaceConfig(
  accessToken: string,
  spaceName: string,
  config: MeetSpaceConfig
): Promise<MeetSpace> {
  const updateMasks: string[] = [];
  if (config.accessType) updateMasks.push('config.accessType');
  if (config.entryPointAccess) updateMasks.push('config.entryPointAccess');
  if (config.moderation) updateMasks.push('config.moderation');
  if (config.artifactConfig?.recordingConfig?.autoRecordingGeneration) {
    updateMasks.push('config.artifactConfig.recordingConfig.autoRecordingGeneration');
  }
  if (config.artifactConfig?.transcriptionConfig?.autoTranscriptionGeneration) {
    updateMasks.push('config.artifactConfig.transcriptionConfig.autoTranscriptionGeneration');
  }
  if (config.artifactConfig?.smartNotesConfig?.autoSmartNotesGeneration) {
    updateMasks.push('config.artifactConfig.smartNotesConfig.autoSmartNotesGeneration');
  }
  const maskQuery = updateMasks.length > 0 ? `?updateMask=${encodeURIComponent(updateMasks.join(','))}` : '';
  return meetRequest<MeetSpace>(`/${spaceName}${maskQuery}`, accessToken, {
    method: 'PATCH',
    body: JSON.stringify({ config }),
  });
}

export async function endActiveConference(
  accessToken: string,
  spaceName: string
): Promise<void> {
  await meetRequest<Record<string, never>>(
    `/${spaceName}:endActiveConference`,
    accessToken,
    {
      method: 'POST',
      body: JSON.stringify({}),
    }
  );
}

export async function listConferenceRecords(
  accessToken: string,
  pageSize = 25,
  filter?: string
): Promise<MeetConferenceRecord[]> {
  const filterQuery = filter?.trim() ? `&filter=${encodeURIComponent(filter.trim())}` : '';
  const data = await meetRequest<{ conferenceRecords?: MeetConferenceRecord[] }>(
    `/conferenceRecords?pageSize=${pageSize}${filterQuery}`,
    accessToken
  );
  return data.conferenceRecords ?? [];
}

export async function listConferenceParticipants(
  accessToken: string,
  conferenceRecordName: string
): Promise<MeetParticipant[]> {
  const data = await meetRequest<{ participants?: MeetParticipant[] }>(
    `/${conferenceRecordName}/participants?pageSize=50`,
    accessToken
  );
  return data.participants ?? [];
}

export async function listParticipantSessions(
  accessToken: string,
  participantName: string
): Promise<MeetParticipantSession[]> {
  const data = await meetRequest<{ participantSessions?: MeetParticipantSession[] }>(
    `/${participantName}/participantSessions?pageSize=30`,
    accessToken
  );
  return data.participantSessions ?? [];
}

export async function listConferenceRecordings(
  accessToken: string,
  conferenceRecordName: string
): Promise<MeetRecording[]> {
  const data = await meetRequest<{ recordings?: MeetRecording[] }>(
    `/${conferenceRecordName}/recordings?pageSize=30`,
    accessToken
  );
  return data.recordings ?? [];
}

export async function listConferenceTranscripts(
  accessToken: string,
  conferenceRecordName: string
): Promise<MeetTranscript[]> {
  const data = await meetRequest<{ transcripts?: MeetTranscript[] }>(
    `/${conferenceRecordName}/transcripts?pageSize=30`,
    accessToken
  );
  return data.transcripts ?? [];
}

export async function listTranscriptEntries(
  accessToken: string,
  transcriptName: string
): Promise<MeetTranscriptEntry[]> {
  const data = await meetRequest<{ transcriptEntries?: MeetTranscriptEntry[] }>(
    `/${transcriptName}/entries?pageSize=100`,
    accessToken
  );
  return data.transcriptEntries ?? [];
}
