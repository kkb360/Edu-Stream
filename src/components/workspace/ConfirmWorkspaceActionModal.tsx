import React from 'react';
import { AlertTriangle, CheckCircle2, Loader2, ShieldCheck, X } from 'lucide-react';
import type { WorkspaceConfirmAction } from '../../types/workspace';
import { useAppLanguage } from '../../lib/i18n';

interface ConfirmWorkspaceActionModalProps {
  action: WorkspaceConfirmAction | null;
  isSubmitting: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

const SERVICE_LABEL: Record<WorkspaceConfirmAction['service'], { en: string; zu: string }> = {
  contacts: { en: 'Google Contacts', zu: 'Oxhumana Nabo' },
  chat: { en: 'Google Chat', zu: 'Google Chat' },
  meet: { en: 'Google Meet', zu: 'Google Meet' },
};

export const ConfirmWorkspaceActionModal: React.FC<ConfirmWorkspaceActionModalProps> = ({
  action,
  isSubmitting,
  onConfirm,
  onCancel,
}) => {
  const { lang } = useAppLanguage();
  if (!action) return null;

  const isDestructive = Boolean(action.destructive);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="workspace-confirm-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSubmitting) onCancel();
      }}
    >
      <div className="w-full max-w-lg rounded-xl bg-[#14100C] border border-[#D6A964]/30 shadow-2xl overflow-hidden">
        <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-white/10">
          <div className="flex items-start gap-3">
            <div
              className={`mt-0.5 w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                isDestructive
                  ? 'bg-[#E0527A]/15 border border-[#E0527A]/40 text-[#FF88AA]'
                  : 'bg-[#5EDCE6]/15 border border-[#5EDCE6]/35 text-[#5EDCE6]'
              }`}
            >
              {isDestructive ? (
                <AlertTriangle className="w-4 h-4" />
              ) : (
                <ShieldCheck className="w-4 h-4" />
              )}
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#D6A964]">
                {SERVICE_LABEL[action.service][lang]} ·{' '}
                {lang === 'zu' ? 'Ukuqinisekisa' : 'Confirm Action'}
              </p>
              <h2
                id="workspace-confirm-title"
                className="font-display text-base font-bold text-[#F4EFE6] mt-0.5"
              >
                {action.title}
              </h2>
            </div>
          </div>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onCancel}
            aria-label={lang === 'zu' ? 'Vala' : 'Close'}
            className="p-1.5 rounded-md text-stone-400 hover:text-white hover:bg-white/5 cursor-pointer disabled:opacity-40"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-5 py-4 space-y-4 text-sm">
          <p className="text-stone-300 leading-relaxed">{action.description}</p>

          {action.details.length > 0 && (
            <dl className="rounded-lg bg-[#0C0907] border border-white/10 divide-y divide-white/10">
              {action.details.map((row, idx) => (
                <div key={`${row.label}-${idx}`} className="px-3.5 py-2 flex items-start justify-between gap-4 text-xs">
                  <dt className="text-stone-400 shrink-0">{row.label}</dt>
                  <dd className="text-[#F4EFE6] font-medium text-right break-words max-w-[65%]">
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>
          )}

          {action.warning && (
            <div className="rounded-lg bg-[#E0527A]/12 border border-[#E0527A]/35 px-3.5 py-2.5 text-xs text-pink-100 leading-relaxed">
              {action.warning}
            </div>
          )}
        </div>

        <div className="px-5 py-3.5 border-t border-white/10 bg-[#0E0B08] flex items-center justify-end gap-2.5">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onCancel}
            className="px-4 py-2 text-xs font-semibold text-stone-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 rounded-md transition-colors cursor-pointer disabled:opacity-50"
          >
            {lang === 'zu' ? 'Khansela' : 'Cancel'}
          </button>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onConfirm}
            className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-md transition-all cursor-pointer disabled:opacity-60 ${
              isDestructive
                ? 'bg-[#E0527A] hover:brightness-110 text-white'
                : 'bg-[#5EDCE6] hover:brightness-110 text-[#0C0907]'
            }`}
          >
            {isSubmitting ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <CheckCircle2 className="w-3.5 h-3.5" />
            )}
            <span>
              {isSubmitting
                ? lang === 'zu'
                  ? 'Iyasebenza...'
                  : 'Applying...'
                : action.confirmLabel}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
