import React from 'react';
import {
  AlertCircle,
  ExternalLink,
  MessageSquare,
  ShieldCheck,
  Users,
  Video,
} from 'lucide-react';
import { GoogleSignInButton } from '../GoogleSignInButton';
import { CHAT_CONSOLE_CONFIG_URL } from '../../lib/googleAuth';
import { useAppLanguage } from '../../lib/i18n';

interface WorkspaceConnectGateProps {
  onConnect: () => void;
  isSigningIn: boolean;
  errorMessage: string | null;
  sessionExpired: boolean;
}

export const WorkspaceConnectGate: React.FC<WorkspaceConnectGateProps> = ({
  onConnect,
  isSigningIn,
  errorMessage,
  sessionExpired,
}) => {
  const { lang } = useAppLanguage();

  return (
    <section className="max-w-4xl mx-auto rounded-2xl bg-[#14100C] border border-[#D6A964]/25 p-6 sm:p-8 shadow-2xl space-y-6">
      <div className="space-y-2">
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#D6A964]">
          {lang === 'zu'
            ? 'Google Workspace · Xhuma I-akhawunti Yakho'
            : 'Google Workspace · Connect Your Account'}
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#F4EFE6]">
          {sessionExpired
            ? lang === 'zu'
              ? 'Isikhathi se-Google Workspace siphelile'
              : 'Reconnect Google Workspace'
            : lang === 'zu'
              ? 'Oxhumana Nabo, Google Chat ne-Google Meet'
              : 'Contacts, Google Chat & Google Meet'}
        </h1>
        <p className="text-sm text-stone-300 leading-relaxed max-w-2xl">
          {lang === 'zu'
            ? 'Ngena nge-Google ukuze usebenzise oxhumana nabo bangempela, izikhala ze-Google Chat, namakamelo e-Google Meet ngaphakathi kwe-WACHAWI. Alukho ulwazi lwesibonelo noma oluyimfihlo olugcinwayo — konke kuqondiswa ku-akhawunti yakho ye-Google.'
            : 'Sign in with Google to manage your real Contacts, Google Chat spaces, and Google Meet rooms inside WACHAWI. Zero mock data is shown — every request connects directly to your Google account with an explicit confirmation prompt before any change.'}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-xl bg-[#0C0907] border border-white/10 p-4 space-y-2">
          <div className="w-9 h-9 rounded-lg bg-[#5EDCE6]/12 border border-[#5EDCE6]/30 flex items-center justify-center text-[#5EDCE6]">
            <Users className="w-4 h-4" />
          </div>
          <h2 className="font-display text-sm font-bold text-[#F4EFE6]">
            {lang === 'zu' ? 'Oxhumana Nabo (People)' : 'Google Contacts'}
          </h2>
          <p className="text-xs text-stone-400 leading-relaxed">
            {lang === 'zu'
              ? 'Buka iphrofayela yakho, phatha oxhumana nabo, amaqembu, abanye oxhumana nabo, kanye ne-directory yenhlangano.'
              : 'Profile details, full contact CRUD, search, CSV export, contact groups, Other Contacts, and org directory lookup.'}
          </p>
        </div>

        <div className="rounded-xl bg-[#0C0907] border border-white/10 p-4 space-y-2">
          <div className="w-9 h-9 rounded-lg bg-[#D6A964]/15 border border-[#D6A964]/35 flex items-center justify-center text-[#F2D196]">
            <MessageSquare className="w-4 h-4" />
          </div>
          <h2 className="font-display text-sm font-bold text-[#F4EFE6]">
            Google Chat
          </h2>
          <p className="text-xs text-stone-400 leading-relaxed">
            {lang === 'zu'
              ? 'Izikhala, imilayezo, izimpendulo, ama-emoji, amalungu, izilungiselelo zezaziso nezigaba. Kudinga i-akhawunti ye-Workspace.'
              : 'Spaces, admin search, threaded messages, reactions, memberships, custom emojis, read states, notifications, and sections.'}
          </p>
        </div>

        <div className="rounded-xl bg-[#0C0907] border border-white/10 p-4 space-y-2">
          <div className="w-9 h-9 rounded-lg bg-[#E0527A]/15 border border-[#E0527A]/35 flex items-center justify-center text-[#FF99B6]">
            <Video className="w-4 h-4" />
          </div>
          <h2 className="font-display text-sm font-bold text-[#F4EFE6]">
            Google Meet
          </h2>
          <p className="text-xs text-stone-400 leading-relaxed">
            {lang === 'zu'
              ? 'Dala izikhala zemihlangano, lungisa ukulawula nokufinyelela, qeda imihlangano esebenzayo, ubuke amalogi nokubhaliwe.'
              : 'Create spaces, inspect by code, update access & moderation settings, end active calls, and browse recordings & transcripts.'}
          </p>
        </div>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="rounded-lg bg-[#E0527A]/15 border border-[#E0527A]/40 px-4 py-3 flex items-start gap-2.5 text-xs text-pink-100"
        >
          <AlertCircle className="w-4 h-4 text-[#FF88AA] shrink-0 mt-0.5" />
          <span>{errorMessage}</span>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center gap-4 pt-1">
        <div className="w-full sm:w-auto sm:min-w-[260px]">
          <GoogleSignInButton
            onClick={onConnect}
            disabled={isSigningIn}
            label={
              isSigningIn
                ? lang === 'zu'
                  ? 'Iyaxhuma...'
                  : 'Connecting...'
                : lang === 'zu'
                  ? 'Xhuma i-Google Workspace'
                  : 'Connect Google Workspace'
            }
          />
        </div>
        <div className="flex items-center gap-2 text-xs text-stone-400">
          <ShieldCheck className="w-4 h-4 text-[#5EDCE6] shrink-0" />
          <span>
            {lang === 'zu'
              ? 'Amathokheni agcinwa ememori kuphela; awagcinwa kwisiphequluli.'
              : 'Access tokens stay in memory only and are never saved to browser storage.'}
          </span>
        </div>
      </div>

      <div className="rounded-lg bg-[#0C0907] border border-[#D6A964]/20 px-4 py-3 text-xs text-stone-400 space-y-1.5">
        <p className="font-semibold text-[#F2D196]">
          {lang === 'zu'
            ? 'Qaphela Nge-akhawunti Ye-Google Workspace'
            : 'Workspace Account Prerequisites'}
        </p>
        <p>
          {lang === 'zu'
            ? 'I-Google Chat API kanye ne-Organization Directory zidinga i-akhawunti ye-Business noma Enterprise Google Workspace (ama-akhawunti ajwayelekile @gmail.com awasekelwa). I-Google Chat app kumele ilungiswe kanye ku-Cloud Console.'
            : 'Google Chat API and Organization Directory require a Business or Enterprise Google Workspace account (consumer @gmail.com accounts are not supported). Chat API also requires a one-time Chat app setup in Google Cloud Console.'}
        </p>
        <a
          href={CHAT_CONSOLE_CONFIG_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-[#5EDCE6] hover:underline font-medium"
        >
          <span>
            {lang === 'zu'
              ? 'Vula Isilungiselelo se-Google Chat API'
              : 'Open Google Chat API Configuration'}
          </span>
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>
    </section>
  );
};
