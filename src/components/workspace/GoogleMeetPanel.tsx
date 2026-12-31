import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  Copy,
  ExternalLink,
  FileText,
  Film,
  Loader2,
  PhoneOff,
  Plus,
  RefreshCw,
  Search,
  Settings2,
  Users,
  Video,
} from 'lucide-react';
import type {
  MeetAccessType,
  MeetAutoArtifact,
  MeetConferenceRecord,
  MeetEntryPointAccess,
  MeetModeration,
  MeetParticipant,
  MeetParticipantSession,
  MeetRecording,
  MeetSpace,
  MeetTranscript,
  MeetTranscriptEntry,
  WorkspaceConfirmAction,
} from '../../types/workspace';
import {
  createMeetSpace,
  endActiveConference,
  getMeetSpace,
  listConferenceParticipants,
  listConferenceRecordings,
  listConferenceRecords,
  listConferenceTranscripts,
  listParticipantSessions,
  listTranscriptEntries,
  updateMeetSpaceConfig,
} from '../../lib/googleMeetApi';
import {
  formatMeetAccessLabel,
  formatShortTimestamp,
  normalizeMeetSpaceIdentifier,
  WorkspaceAuthError,
} from '../../lib/workspaceHelpers';
import { useAppLanguage } from '../../lib/i18n';

interface GoogleMeetPanelProps {
  accessToken: string;
  onTokenExpired: (message: string) => void;
  onRequestConfirm: (action: WorkspaceConfirmAction) => void;
  onToast: (message: string, tone?: 'success' | 'error') => void;
}

export const GoogleMeetPanel: React.FC<GoogleMeetPanelProps> = ({
  accessToken,
  onTokenExpired,
  onRequestConfirm,
  onToast,
}) => {
  const { lang } = useAppLanguage();
  const [activeSpace, setActiveSpace] = useState<MeetSpace | null>(null);
  const [lookupInput, setLookupInput] = useState('');
  const [isLoadingSpace, setIsLoadingSpace] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Space config draft
  const [accessType, setAccessType] = useState<MeetAccessType>('TRUSTED');
  const [entryPointAccess, setEntryPointAccess] = useState<MeetEntryPointAccess>('ALL');
  const [moderation, setModeration] = useState<MeetModeration>('OFF');
  const [autoRecord, setAutoRecord] = useState<MeetAutoArtifact>('OFF');
  const [autoTranscribe, setAutoTranscribe] = useState<MeetAutoArtifact>('OFF');
  const [autoSmartNotes, setAutoSmartNotes] = useState<MeetAutoArtifact>('OFF');

  // Conference records
  const [records, setRecords] = useState<MeetConferenceRecord[]>([]);
  const [selectedRecord, setSelectedRecord] = useState<MeetConferenceRecord | null>(null);
  const [isLoadingRecords, setIsLoadingRecords] = useState(false);
  const [isLoadingArtifacts, setIsLoadingArtifacts] = useState(false);
  const [participants, setParticipants] = useState<MeetParticipant[]>([]);
  const [sessionsByParticipant, setSessionsByParticipant] = useState<
    Record<string, MeetParticipantSession[]>
  >({});
  const [recordings, setRecordings] = useState<MeetRecording[]>([]);
  const [transcripts, setTranscripts] = useState<MeetTranscript[]>([]);
  const [selectedTranscript, setSelectedTranscript] = useState<MeetTranscript | null>(null);
  const [transcriptEntries, setTranscriptEntries] = useState<MeetTranscriptEntry[]>([]);

  const handleApiError = useCallback(
    (err: unknown, fallback: string) => {
      if (err instanceof WorkspaceAuthError) {
        onTokenExpired(err.message);
        return;
      }
      setError(err instanceof Error ? err.message : fallback);
    },
    [onTokenExpired]
  );

  const syncFormFromSpace = (space: MeetSpace) => {
    setAccessType(space.config?.accessType || 'TRUSTED');
    setEntryPointAccess(space.config?.entryPointAccess || 'ALL');
    setModeration(space.config?.moderation || 'OFF');
    setAutoRecord(space.config?.artifactConfig?.recordingConfig?.autoRecordingGeneration || 'OFF');
    setAutoTranscribe(
      space.config?.artifactConfig?.transcriptionConfig?.autoTranscriptionGeneration || 'OFF'
    );
    setAutoSmartNotes(
      space.config?.artifactConfig?.smartNotesConfig?.autoSmartNotesGeneration || 'OFF'
    );
  };

  const loadRecords = useCallback(async () => {
    setIsLoadingRecords(true);
    setError(null);
    try {
      const list = await listConferenceRecords(accessToken);
      setRecords(list);
      setSelectedRecord((prev) =>
        prev ? list.find((r) => r.name === prev.name) ?? list[0] ?? null : list[0] ?? null
      );
    } catch (err) {
      handleApiError(err, 'Unable to load Google Meet conference records.');
    } finally {
      setIsLoadingRecords(false);
    }
  }, [accessToken, handleApiError]);

  useEffect(() => {
    void loadRecords();
  }, [loadRecords]);

  useEffect(() => {
    if (!selectedRecord) return;
    let cancelled = false;
    setIsLoadingArtifacts(true);
    setSelectedTranscript(null);
    setTranscriptEntries([]);
    Promise.all([
      listConferenceParticipants(accessToken, selectedRecord.name).catch(() => []),
      listConferenceRecordings(accessToken, selectedRecord.name).catch(() => []),
      listConferenceTranscripts(accessToken, selectedRecord.name).catch(() => []),
    ])
      .then(([pList, rList, tList]) => {
        if (cancelled) return;
        setParticipants(pList);
        setRecordings(rList);
        setTranscripts(tList);
      })
      .finally(() => {
        if (!cancelled) setIsLoadingArtifacts(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedRecord, accessToken]);

  const handleLoadSessions = async (participant: MeetParticipant) => {
    try {
      const list = await listParticipantSessions(accessToken, participant.name);
      setSessionsByParticipant((prev) => ({ ...prev, [participant.name]: list }));
    } catch (err) {
      handleApiError(err, 'Could not load participant sessions.');
    }
  };

  const handleOpenTranscript = async (transcript: MeetTranscript) => {
    setSelectedTranscript(transcript);
    try {
      setTranscriptEntries(await listTranscriptEntries(accessToken, transcript.name));
    } catch (err) {
      handleApiError(err, 'Could not load transcript entries.');
    }
  };

  const requestCreateSpace = () => {
    onRequestConfirm({
      id: `create-meet-${Date.now()}`,
      service: 'meet',
      title: lang === 'zu' ? 'Dala Isikhala se-Google Meet' : 'Create Google Meet Space',
      description: 'Creates a brand-new Google Meet video room with the configured policy.',
      details: [
        { label: 'Access Type', value: accessType },
        { label: 'Entry Points', value: entryPointAccess },
        { label: 'Host Moderation', value: moderation },
        { label: 'Auto Recording', value: autoRecord },
        { label: 'Auto Transcription', value: autoTranscribe },
      ],
      confirmLabel: lang === 'zu' ? 'Dala Umhlangano' : 'Create Meet Space',
      execute: async () => {
        const created = await createMeetSpace(accessToken, {
          accessType,
          entryPointAccess,
          moderation,
          artifactConfig: {
            recordingConfig: { autoRecordingGeneration: autoRecord },
            transcriptionConfig: { autoTranscriptionGeneration: autoTranscribe },
            smartNotesConfig: { autoSmartNotesGeneration: autoSmartNotes },
          },
        });
        setActiveSpace(created);
        syncFormFromSpace(created);
        onToast(`Created Meet room ${created.meetingCode || created.name}.`);
      },
    });
  };

  const handleLookupSpace = async (e: React.FormEvent) => {
    e.preventDefault();
    const normalized = normalizeMeetSpaceIdentifier(lookupInput);
    if (!normalized) {
      onToast('Enter a valid Meet code (e.g., abc-defg-hij), URL, or spaces/... ID.', 'error');
      return;
    }
    setIsLoadingSpace(true);
    setError(null);
    try {
      const space = await getMeetSpace(accessToken, normalized);
      setActiveSpace(space);
      syncFormFromSpace(space);
    } catch (err) {
      handleApiError(err, 'Could not find that Google Meet space.');
    } finally {
      setIsLoadingSpace(false);
    }
  };

  const requestUpdateSettings = () => {
    if (!activeSpace) return;
    const target = activeSpace;
    onRequestConfirm({
      id: `patch-meet-${target.name}`,
      service: 'meet',
      title: 'Update Google Meet Settings',
      description: `Applies updated access, moderation, and artifact settings to ${target.meetingCode || target.name}.`,
      details: [
        { label: 'Access Type', value: accessType },
        { label: 'Entry Point Access', value: entryPointAccess },
        { label: 'Host Moderation', value: moderation },
        { label: 'Auto Recording', value: autoRecord },
        { label: 'Auto Transcription', value: autoTranscribe },
        { label: 'Auto Smart Notes', value: autoSmartNotes },
      ],
      confirmLabel: 'Save Meet Settings',
      execute: async () => {
        const updated = await updateMeetSpaceConfig(accessToken, target.name, {
          accessType,
          entryPointAccess,
          moderation,
          artifactConfig: {
            recordingConfig: { autoRecordingGeneration: autoRecord },
            transcriptionConfig: { autoTranscriptionGeneration: autoTranscribe },
            smartNotesConfig: { autoSmartNotesGeneration: autoSmartNotes },
          },
        });
        setActiveSpace(updated);
        syncFormFromSpace(updated);
        onToast('Updated Google Meet space settings.');
      },
    });
  };

  const requestEndConference = () => {
    if (!activeSpace) return;
    const target = activeSpace;
    onRequestConfirm({
      id: `end-meet-${target.name}`,
      service: 'meet',
      title: 'End Active Conference',
      description: `Immediately disconnects all participants from ${target.meetingCode || target.name}.`,
      details: [{ label: 'Meeting Code', value: target.meetingCode || target.name }],
      warning: 'Everyone currently in the call will be disconnected right away.',
      confirmLabel: 'End Conference',
      destructive: true,
      execute: async () => {
        await endActiveConference(accessToken, target.name);
        const refreshed = await getMeetSpace(accessToken, target.name).catch(() => ({
          ...target,
          activeConference: undefined,
        }));
        setActiveSpace(refreshed);
        onToast('Active conference ended.');
      },
    });
  };

  const copyText = (value: string, label: string) => {
    void navigator.clipboard.writeText(value).then(() => {
      onToast(`Copied ${label} to clipboard.`);
    });
  };

  return (
    <div className="space-y-5">
      {error && (
        <div
          role="alert"
          className="rounded-lg bg-[#E0527A]/15 border border-[#E0527A]/40 px-4 py-3 text-xs text-pink-100 flex items-start gap-2.5"
        >
          <AlertCircle className="w-4 h-4 text-[#FF88AA] shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Space Lookup & Quick Create */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-5 rounded-xl bg-[#14100C] border border-white/10 p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-base font-bold text-[#F4EFE6] flex items-center gap-2">
              <Video className="w-4 h-4 text-[#E0527A]" />
              <span>{lang === 'zu' ? 'Izikhala Zemihlangano' : 'Meet Spaces'}</span>
            </h2>
            <button
              type="button"
              onClick={requestCreateSpace}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-[#E0527A] hover:brightness-110 text-white rounded-md cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{lang === 'zu' ? 'Dala Okusha' : 'New Space'}</span>
            </button>
          </div>

          <form onSubmit={(e) => void handleLookupSpace(e)} className="flex gap-2">
            <div className="relative flex-1">
              <Search className="w-3.5 h-3.5 text-stone-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={lookupInput}
                onChange={(e) => setLookupInput(e.target.value)}
                placeholder="abc-defg-hij or meet.google.com/..."
                className="w-full pl-8 pr-3 py-2 text-xs bg-[#0C0907] border border-white/15 rounded-md text-[#F4EFE6]"
              />
            </div>
            <button
              type="submit"
              disabled={isLoadingSpace}
              className="px-3.5 py-2 text-xs font-semibold bg-white/10 hover:bg-white/15 text-[#F4EFE6] rounded-md cursor-pointer disabled:opacity-50"
            >
              {isLoadingSpace ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : 'Lookup'}
            </button>
          </form>

          {activeSpace && (
            <div className="rounded-lg bg-[#0C0907] border border-[#5EDCE6]/30 p-4 space-y-3 text-xs">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-[#5EDCE6] font-bold">
                    {activeSpace.activeConference ? 'Active Conference' : 'Space Ready'}
                  </p>
                  <p className="font-mono text-sm font-bold text-[#F4EFE6] mt-0.5">
                    {activeSpace.meetingCode || activeSpace.name}
                  </p>
                  <p className="text-stone-400 mt-0.5">{formatMeetAccessLabel(activeSpace)}</p>
                </div>
                {activeSpace.meetingCode && (
                  <button
                    type="button"
                    onClick={() => copyText(activeSpace.meetingCode!, 'meeting code')}
                    className="p-1.5 text-stone-400 hover:text-white bg-white/5 rounded cursor-pointer"
                    title="Copy code"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {activeSpace.meetingUri && (
                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={activeSpace.meetingUri}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 font-bold bg-[#5EDCE6] text-[#0C0907] rounded-md"
                  >
                    <span>Join Meet</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                  <button
                    type="button"
                    onClick={() => copyText(activeSpace.meetingUri!, 'Meet link')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/8 text-stone-200 rounded-md cursor-pointer"
                  >
                    <Copy className="w-3 h-3" />
                    <span>Copy Link</span>
                  </button>
                  {activeSpace.activeConference && (
                    <button
                      type="button"
                      onClick={requestEndConference}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 font-bold bg-[#E0527A] text-white rounded-md cursor-pointer"
                    >
                      <PhoneOff className="w-3 h-3" />
                      <span>End Call</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Settings Card */}
        <div className="lg:col-span-7 rounded-xl bg-[#14100C] border border-white/10 p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-base font-bold text-[#F4EFE6] flex items-center gap-2">
              <Settings2 className="w-4 h-4 text-[#D6A964]" />
              <span>{lang === 'zu' ? 'Izilungiselelo Zesikhala' : 'Access, Moderation & Artifacts'}</span>
            </h2>
            {activeSpace && (
              <button
                type="button"
                onClick={requestUpdateSettings}
                className="px-3 py-1.5 text-xs font-bold bg-[#D6A964] text-[#0C0907] rounded-md cursor-pointer"
              >
                Apply to Space
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
            <label className="space-y-1">
              <span className="text-stone-400">Access Type</span>
              <select
                value={accessType}
                onChange={(e) => setAccessType(e.target.value as MeetAccessType)}
                className="w-full px-2.5 py-2 bg-[#0C0907] border border-white/15 rounded-md text-[#F4EFE6]"
              >
                <option value="OPEN">Open</option>
                <option value="TRUSTED">Trusted</option>
                <option value="RESTRICTED">Restricted</option>
              </select>
            </label>
            <label className="space-y-1">
              <span className="text-stone-400">Entry Points</span>
              <select
                value={entryPointAccess}
                onChange={(e) => setEntryPointAccess(e.target.value as MeetEntryPointAccess)}
                className="w-full px-2.5 py-2 bg-[#0C0907] border border-white/15 rounded-md text-[#F4EFE6]"
              >
                <option value="ALL">All entry points</option>
                <option value="CREATOR_APP_ONLY">Creator app only</option>
              </select>
            </label>
            <label className="space-y-1">
              <span className="text-stone-400">Host Moderation</span>
              <select
                value={moderation}
                onChange={(e) => setModeration(e.target.value as MeetModeration)}
                className="w-full px-2.5 py-2 bg-[#0C0907] border border-white/15 rounded-md text-[#F4EFE6]"
              >
                <option value="OFF">Off</option>
                <option value="ON">On</option>
              </select>
            </label>
            <label className="space-y-1">
              <span className="text-stone-400">Auto Recording</span>
              <select
                value={autoRecord}
                onChange={(e) => setAutoRecord(e.target.value as MeetAutoArtifact)}
                className="w-full px-2.5 py-2 bg-[#0C0907] border border-white/15 rounded-md text-[#F4EFE6]"
              >
                <option value="OFF">Off</option>
                <option value="ON">On</option>
              </select>
            </label>
            <label className="space-y-1">
              <span className="text-stone-400">Auto Transcription</span>
              <select
                value={autoTranscribe}
                onChange={(e) => setAutoTranscribe(e.target.value as MeetAutoArtifact)}
                className="w-full px-2.5 py-2 bg-[#0C0907] border border-white/15 rounded-md text-[#F4EFE6]"
              >
                <option value="OFF">Off</option>
                <option value="ON">On</option>
              </select>
            </label>
            <label className="space-y-1">
              <span className="text-stone-400">Auto Smart Notes</span>
              <select
                value={autoSmartNotes}
                onChange={(e) => setAutoSmartNotes(e.target.value as MeetAutoArtifact)}
                className="w-full px-2.5 py-2 bg-[#0C0907] border border-white/15 rounded-md text-[#F4EFE6]"
              >
                <option value="OFF">Off</option>
                <option value="ON">On</option>
              </select>
            </label>
          </div>
          <p className="text-[11px] text-stone-500">
            These settings apply when creating a new Meet space or updating the currently loaded space.
          </p>
        </div>
      </div>

      {/* Conference Records Browser */}
      <div className="rounded-xl bg-[#14100C] border border-white/10 p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-base font-bold text-[#F4EFE6]">
            {lang === 'zu' ? 'Amalogi Emihlangano Edlule' : 'Conference Records History'}
          </h2>
          <button
            type="button"
            onClick={() => void loadRecords()}
            disabled={isLoadingRecords}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs bg-white/8 hover:bg-white/15 text-stone-200 rounded-md cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoadingRecords ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div className="lg:col-span-4 rounded-lg bg-[#0C0907] border border-white/10 overflow-hidden">
            {isLoadingRecords ? (
              <div className="p-6 text-center text-xs text-stone-400">Loading records...</div>
            ) : records.length === 0 ? (
              <div className="p-6 text-center text-xs text-stone-500">
                No past conference records found.
              </div>
            ) : (
              <ul className="divide-y divide-white/8 max-h-[340px] overflow-y-auto">
                {records.map((rec) => {
                  const isActive = selectedRecord?.name === rec.name;
                  return (
                    <li key={rec.name}>
                      <button
                        type="button"
                        onClick={() => setSelectedRecord(rec)}
                        className={`w-full px-3.5 py-2.5 text-left text-xs cursor-pointer ${
                          isActive
                            ? 'bg-[#5EDCE6]/12 border-l-2 border-[#5EDCE6]'
                            : 'hover:bg-white/4 border-l-2 border-transparent'
                        }`}
                      >
                        <p className="font-mono text-[#F4EFE6] truncate">
                          {rec.space?.replace(/^spaces\//, '') || rec.name}
                        </p>
                        <p className="text-[11px] text-stone-400 mt-0.5">
                          {formatShortTimestamp(rec.startTime)}
                        </p>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div className="lg:col-span-8 space-y-4 text-xs">
            {!selectedRecord ? (
              <p className="text-stone-500 py-8 text-center">
                Select a conference record to inspect participants, recordings, and transcripts.
              </p>
            ) : isLoadingArtifacts ? (
              <p className="text-stone-400 py-6">Loading conference artifacts...</p>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="rounded-lg bg-[#0C0907] border border-white/10 p-3.5 space-y-2">
                    <p className="font-bold text-[#F4EFE6] flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-[#5EDCE6]" />
                      <span>Participants ({participants.length})</span>
                    </p>
                    {participants.length === 0 ? (
                      <p className="text-stone-500">None listed</p>
                    ) : (
                      <ul className="space-y-1.5 max-h-40 overflow-y-auto">
                        {participants.map((p) => {
                          const label =
                            p.signedinUser?.displayName ||
                            p.anonymousUser?.displayName ||
                            p.phoneUser?.displayName ||
                            'Participant';
                          const sess = sessionsByParticipant[p.name];
                          return (
                            <li key={p.name} className="space-y-0.5">
                              <button
                                type="button"
                                onClick={() => void handleLoadSessions(p)}
                                className="text-left text-stone-200 hover:text-[#5EDCE6] cursor-pointer"
                              >
                                {label}
                              </button>
                              {sess && (
                                <p className="text-[10px] text-stone-500">
                                  {sess.length} session(s)
                                </p>
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>

                  <div className="rounded-lg bg-[#0C0907] border border-white/10 p-3.5 space-y-2">
                    <p className="font-bold text-[#F4EFE6] flex items-center gap-1.5">
                      <Film className="w-3.5 h-3.5 text-[#D6A964]" />
                      <span>Recordings ({recordings.length})</span>
                    </p>
                    {recordings.length === 0 ? (
                      <p className="text-stone-500">No recordings</p>
                    ) : (
                      <ul className="space-y-1.5">
                        {recordings.map((r) => (
                          <li key={r.name}>
                            {r.driveDestination?.exportUri ? (
                              <a
                                href={r.driveDestination.exportUri}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[#5EDCE6] hover:underline inline-flex items-center gap-1"
                              >
                                <span>{formatShortTimestamp(r.startTime) || 'Open Recording'}</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            ) : (
                              <span className="text-stone-400">{r.state || 'Processing'}</span>
                            )}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="rounded-lg bg-[#0C0907] border border-white/10 p-3.5 space-y-2">
                    <p className="font-bold text-[#F4EFE6] flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-[#E0527A]" />
                      <span>Transcripts ({transcripts.length})</span>
                    </p>
                    {transcripts.length === 0 ? (
                      <p className="text-stone-500">No transcripts</p>
                    ) : (
                      <ul className="space-y-1.5">
                        {transcripts.map((tr) => (
                          <li key={tr.name} className="flex items-center justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => void handleOpenTranscript(tr)}
                              className="text-[#5EDCE6] hover:underline cursor-pointer"
                            >
                              {formatShortTimestamp(tr.startTime) || 'Read Entries'}
                            </button>
                            {tr.docsDestination?.exportUri && (
                              <a
                                href={tr.docsDestination.exportUri}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-stone-400 hover:text-white"
                                title="Open in Google Docs"
                              >
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            )}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>

                {selectedTranscript && (
                  <div className="rounded-lg bg-[#0C0907] border border-white/10 p-4 space-y-2">
                    <p className="font-bold text-[#F4EFE6]">Transcript Entries</p>
                    {transcriptEntries.length === 0 ? (
                      <p className="text-stone-500">No transcript entries returned.</p>
                    ) : (
                      <div className="space-y-2 max-h-56 overflow-y-auto">
                        {transcriptEntries.map((entry) => (
                          <div key={entry.name} className="border-b border-white/8 pb-2">
                            <p className="text-[11px] text-[#D6A964]">
                              {formatShortTimestamp(entry.startTime)} · {entry.languageCode || ''}
                            </p>
                            <p className="text-stone-200 mt-0.5">{entry.text}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
