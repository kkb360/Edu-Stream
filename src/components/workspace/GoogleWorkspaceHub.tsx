import React, { useState } from 'react';
import { MessageSquare, Users, Video } from 'lucide-react';
import type { WorkspaceConfirmAction } from '../../types/workspace';
import { WorkspaceConnectGate } from './WorkspaceConnectGate';
import { ContactsPanel } from './ContactsPanel';
import { GoogleChatPanel } from './GoogleChatPanel';
import { GoogleMeetPanel } from './GoogleMeetPanel';
import { ConfirmWorkspaceActionModal } from './ConfirmWorkspaceActionModal';
import { WorkspaceAuthError } from '../../lib/workspaceHelpers';
import { useAppLanguage } from '../../lib/i18n';

export type GoogleWorkspaceSubTab = 'contacts' | 'chat' | 'meet';

interface GoogleWorkspaceHubProps {
  token: string | null;
  isSigningIn: boolean;
  authError: string | null;
  sessionExpired: boolean;
  initialSubTab?: GoogleWorkspaceSubTab;
  onConnect: () => void;
  onTokenExpired: (message: string) => void;
  onToast: (message: string, tone?: 'success' | 'error') => void;
}

export const GoogleWorkspaceHub: React.FC<GoogleWorkspaceHubProps> = ({
  token,
  isSigningIn,
  authError,
  sessionExpired,
  initialSubTab = 'contacts',
  onConnect,
  onTokenExpired,
  onToast,
}) => {
  const { lang } = useAppLanguage();
  const [subTab, setSubTab] = useState<GoogleWorkspaceSubTab>(initialSubTab);
  const [pendingAction, setPendingAction] = useState<WorkspaceConfirmAction | null>(null);
  const [isSubmittingAction, setIsSubmittingAction] = useState(false);

  const handleConfirm = async () => {
    if (!pendingAction) return;
    setIsSubmittingAction(true);
    try {
      await pendingAction.execute();
      setPendingAction(null);
    } catch (err) {
      if (err instanceof WorkspaceAuthError) {
        setPendingAction(null);
        onTokenExpired(err.message);
      } else {
        onToast(
          err instanceof Error ? err.message : 'Google Workspace action failed.',
          'error'
        );
        setPendingAction(null);
      }
    } finally {
      setIsSubmittingAction(false);
    }
  };

  const tabs: {
    id: GoogleWorkspaceSubTab;
    label: { en: string; zu: string };
    icon: React.FC<{ className?: string }>;
  }[] = [
    { id: 'contacts', label: { en: 'Contacts', zu: 'Oxhumana Nabo' }, icon: Users },
    { id: 'chat', label: { en: 'Google Chat', zu: 'Google Chat' }, icon: MessageSquare },
    { id: 'meet', label: { en: 'Google Meet', zu: 'Google Meet' }, icon: Video },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#D6A964]/20 pb-4">
        <div className="space-y-1">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#D6A964]">
            {lang === 'zu'
              ? 'Google Workspace · Abantu Ne-AI'
              : 'Google Workspace · Connected Hub'}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#F4EFE6]">
            {lang === 'zu'
              ? 'Oxhumana Nabo, Chat ne-Meet'
              : 'Contacts, Chat & Meet'}
          </h1>
          <p className="text-sm text-stone-400">
            {lang === 'zu'
              ? 'Zonke izinguquko zidinga ukuqinisekiswa kwakho kuqala.'
              : 'Every create, edit, send, or delete action requires explicit confirmation before running.'}
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Google Workspace tools"
          className="flex flex-wrap sm:inline-flex items-center gap-1 p-1 bg-[#14100C] border border-[#D6A964]/25 rounded-lg shrink-0 w-full md:w-auto"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = subTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSubTab(tab.id)}
                className={`inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 sm:py-2 text-[11px] sm:text-xs font-bold rounded-md whitespace-nowrap transition-colors cursor-pointer flex-1 sm:flex-initial ${
                  active
                    ? 'bg-[#5EDCE6]/18 text-[#5EDCE6]'
                    : 'text-stone-400 hover:text-[#F4EFE6]'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{tab.label[lang]}</span>
              </button>
            );
          })}
        </div>
      </div>

      {!token ? (
        <WorkspaceConnectGate
          onConnect={onConnect}
          isSigningIn={isSigningIn}
          errorMessage={authError}
          sessionExpired={sessionExpired}
        />
      ) : subTab === 'contacts' ? (
        <ContactsPanel
          accessToken={token}
          onTokenExpired={onTokenExpired}
          onRequestConfirm={setPendingAction}
          onToast={onToast}
        />
      ) : subTab === 'chat' ? (
        <GoogleChatPanel
          accessToken={token}
          onTokenExpired={onTokenExpired}
          onRequestConfirm={setPendingAction}
          onToast={onToast}
        />
      ) : (
        <GoogleMeetPanel
          accessToken={token}
          onTokenExpired={onTokenExpired}
          onRequestConfirm={setPendingAction}
          onToast={onToast}
        />
      )}

      <ConfirmWorkspaceActionModal
        action={pendingAction}
        isSubmitting={isSubmittingAction}
        onConfirm={() => void handleConfirm()}
        onCancel={() => {
          if (!isSubmittingAction) setPendingAction(null);
        }}
      />
    </div>
  );
};
