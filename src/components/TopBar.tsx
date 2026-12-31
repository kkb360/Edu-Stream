import React from 'react';
import { LogIn, LogOut, RefreshCw } from 'lucide-react';
import { WachawiLogo } from './WachawiLogo';
import { UI_COPY, useAppLanguage } from '../lib/i18n';

export type WorkspaceTab = 'stream' | 'bridge' | 'culture' | 'community' | 'workspace' | 'plan' | 'focus';

interface TopBarProps {
  isSignedIn: boolean;
  hasCalendarToken: boolean;
  userEmail?: string | null;
  activeTab: WorkspaceTab;
  onSelectTab: (tab: WorkspaceTab) => void;
  onLogoRefresh: () => void;
  onOpenSplash: () => void;
  onConnectCalendar: () => void;
  onSignOut: () => void;
  onRefresh: () => void;
  isSigningIn: boolean;
  isSyncing: boolean;
  isRefreshingApp?: boolean;
}

const NAV_ITEMS: { id: WorkspaceTab; key: 'stream' | 'bridge' | 'culture' | 'community' | 'workspace' | 'plan' }[] = [
  { id: 'stream', key: 'stream' },
  { id: 'bridge', key: 'bridge' },
  { id: 'culture', key: 'culture' },
  { id: 'community', key: 'community' },
  { id: 'workspace', key: 'workspace' },
  { id: 'plan', key: 'plan' },
];

export const TopBar: React.FC<TopBarProps> = ({
  isSignedIn,
  hasCalendarToken,
  userEmail,
  activeTab,
  onSelectTab,
  onLogoRefresh,
  onOpenSplash,
  onConnectCalendar,
  onSignOut,
  onRefresh,
  isSigningIn,
  isSyncing,
  isRefreshingApp = false,
}) => {
  const { lang, setLang, t } = useAppLanguage();

  return (
    <header className="sticky top-0 z-30 bg-[#0E0B08]/95 backdrop-blur-md border-b border-[#D6A964]/18">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-14 md:h-16 flex items-center justify-between gap-3 md:gap-6">
        {/* Zone 1: Official WACHAWI logo — pressing refreshes the page and live content */}
        <button
          type="button"
          onClick={onLogoRefresh}
          disabled={isRefreshingApp}
          aria-label="WACHAWI — Refresh page and content"
          title="Refresh WACHAWI page & content"
          className="inline-flex items-center shrink-0 py-1 rounded-md focus-visible:outline-2 focus-visible:outline-[#38F2FF] active:scale-95 transition-transform cursor-pointer disabled:cursor-wait"
        >
          <WachawiLogo
            className="h-9 md:h-12 w-auto"
            isRefreshing={isRefreshingApp}
          />
        </button>

        {/* Zone 2: Clean single-line navigation links (desktop) */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-5 lg:gap-7 overflow-x-auto"
        >
          {NAV_ITEMS.map((item) => {
            const isActive =
              activeTab === item.id ||
              (item.id === 'plan' && activeTab === 'focus');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`relative py-5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive ? 'text-[#5EDCE6]' : 'text-stone-400 hover:text-[#F4EFE6]'
                }`}
              >
                {t(UI_COPY.nav[item.key])}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-0.5 bg-gradient-to-r from-[#5EDCE6] via-[#D6A964] to-[#E0527A]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Language Switcher (English / isiZulu) + Primary action */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <div
            role="group"
            aria-label={t(UI_COPY.nav.languageAria)}
            className="inline-flex items-center p-0.5 rounded-md bg-[#18130E] border border-[#D6A964]/25 shrink-0"
          >
            <button
              type="button"
              onClick={() => setLang('en')}
              aria-pressed={lang === 'en'}
              title="English"
              className={`px-2 py-1 text-[11px] font-bold rounded transition-colors whitespace-nowrap cursor-pointer ${
                lang === 'en'
                  ? 'bg-[#38F2FF]/20 text-[#8FF6FF]'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLang('zu')}
              aria-pressed={lang === 'zu'}
              title="isiZulu"
              className={`px-2 py-1 text-[11px] font-bold rounded transition-colors whitespace-nowrap cursor-pointer ${
                lang === 'zu'
                  ? 'bg-[#E5B94E]/25 text-[#F7DC94]'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              isiZulu
            </button>
          </div>

          {isSignedIn ? (
            <>
              {userEmail && (
                <span className="hidden xl:inline text-xs text-zinc-400 truncate max-w-[160px]">
                  {userEmail}
                </span>
              )}
              {hasCalendarToken ? (
                <button
                  type="button"
                  onClick={onRefresh}
                  disabled={isSyncing}
                  aria-label={t(UI_COPY.nav.sync)}
                  title={t(UI_COPY.nav.sync)}
                  className="inline-flex items-center gap-2 px-3 py-2 text-xs font-medium text-zinc-100 bg-[#151524] border border-white/15 rounded-md hover:border-[#C8FF00]/60 hover:text-[#C8FF00] transition-colors whitespace-nowrap shrink-0 disabled:opacity-50 cursor-pointer"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`}
                  />
                  <span className="hidden sm:inline">
                    {isSyncing ? t(UI_COPY.nav.syncing) : t(UI_COPY.nav.sync)}
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onConnectCalendar}
                  disabled={isSigningIn}
                  className="relative overflow-hidden inline-flex items-center gap-2 px-3 py-2 text-xs font-semibold text-[#1F1F1F] bg-white hover:bg-[#F8F9FA] border border-[#DADCE0] rounded-md shadow-xs transition-all whitespace-nowrap shrink-0 disabled:opacity-50 cursor-pointer"
                >
                  <svg
                    className="w-4 h-4 shrink-0"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <rect x="3" y="4" width="18" height="17" rx="3" fill="#FFFFFF" stroke="#4285F4" strokeWidth="2" />
                    <path d="M3 8a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v2H3V8z" fill="#4285F4" />
                    <rect x="7" y="12.5" width="3.5" height="3.5" rx="0.5" fill="#EA4335" />
                    <rect x="13.5" y="12.5" width="3.5" height="3.5" rx="0.5" fill="#34A853" />
                    <rect x="7" y="17" width="3.5" height="2" rx="0.5" fill="#FBBC05" />
                    <path d="M8 2.5v3M16 2.5v3" stroke="#1967D2" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                  <span className="hidden sm:inline">
                    {isSigningIn
                      ? t(UI_COPY.nav.connecting)
                      : t(UI_COPY.nav.connectCalendar)}
                  </span>
                  <span
                    aria-hidden="true"
                    className="google-accent-bar absolute inset-x-0 bottom-0 h-[3px]"
                  />
                </button>
              )}
              <button
                type="button"
                onClick={onSignOut}
                aria-label={t(UI_COPY.nav.signOut)}
                title={t(UI_COPY.nav.signOut)}
                className="inline-flex items-center gap-1.5 px-2.5 py-2 text-xs font-medium text-zinc-400 hover:text-white hover:bg-white/5 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{t(UI_COPY.nav.signOut)}</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onOpenSplash}
              className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 text-xs font-bold tracking-wide text-white bg-gradient-to-r from-[#FF3B9A] to-[#2CE6FF] hover:brightness-110 rounded-md transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">{t(UI_COPY.nav.signIn)}</span>
              <span className="sm:hidden">
                {lang === 'zu' ? 'Ngena' : 'Sign In'}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Compact mobile navigation row */}
      <nav
        aria-label="Primary mobile"
        className="md:hidden border-t border-white/5 px-4 flex items-center gap-5 overflow-x-auto"
      >
        {NAV_ITEMS.map((item) => {
          const isActive =
            activeTab === item.id ||
            (item.id === 'plan' && activeTab === 'focus');
          return (
            <button
              key={`mobile-${item.id}`}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`relative py-2.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                isActive ? 'text-[#5EDCE6]' : 'text-stone-400 hover:text-[#F4EFE6]'
              }`}
            >
              {t(UI_COPY.nav[item.key])}
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-0.5 bg-gradient-to-r from-[#5EDCE6] via-[#D6A964] to-[#E0527A]"
                />
              )}
            </button>
          );
        })}
      </nav>
    </header>
  );
};
