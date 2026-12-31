import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Flame,
  LayoutGrid,
  Lock,
  Mail,
  Play,
  Radio,
  Star,
  Terminal,
  User as UserIcon,
} from 'lucide-react';
import type { WorkspaceTab } from './TopBar';
import { WachawiLogo } from './WachawiLogo';
import { UI_COPY, useAppLanguage } from '../lib/i18n';

interface WachawiSplashPageProps {
  onGoogleSignIn: () => Promise<void>;
  onEmailSignIn: (email: string, password: string) => Promise<void>;
  onEmailSignUp: (
    email: string,
    password: string,
    displayName: string
  ) => Promise<void>;
  onForgotPassword: (email: string) => Promise<void>;
  onEnterApp: (tab: WorkspaceTab) => void;
  onLogoRefresh: () => void;
  onOpenAdminConsole: () => void;
  isSigningIn: boolean;
  errorMessage?: string | null;
  onClearError: () => void;
}

export const WachawiSplashPage: React.FC<WachawiSplashPageProps> = ({
  onGoogleSignIn,
  onEmailSignIn,
  onEmailSignUp,
  onForgotPassword,
  onEnterApp,
  onLogoRefresh,
  onOpenAdminConsole,
  isSigningIn,
  errorMessage,
  onClearError,
}) => {
  const { lang, setLang, t } = useAppLanguage();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isSubmittingEmail, setIsSubmittingEmail] = useState(false);

  const activeError = localError || errorMessage;

  const switchMode = (nextMode: 'signin' | 'signup') => {
    setMode(nextMode);
    setLocalError(null);
    setStatusMessage(null);
    onClearError();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    setStatusMessage(null);
    onClearError();

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setLocalError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setLocalError('Password must be at least 6 characters.');
      return;
    }

    setIsSubmittingEmail(true);
    try {
      if (mode === 'signin') {
        await onEmailSignIn(trimmedEmail, password);
      } else {
        await onEmailSignUp(trimmedEmail, password, displayName.trim());
      }
    } catch (err) {
      setLocalError(
        err instanceof Error
          ? err.message
          : 'Unable to complete authentication. Please try again.'
      );
    } finally {
      setIsSubmittingEmail(false);
    }
  };

  const handleResetPassword = async () => {
    setLocalError(null);
    setStatusMessage(null);
    onClearError();

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setLocalError(
        'Enter your email address above first so we can send a password reset link.'
      );
      return;
    }

    setIsSubmittingEmail(true);
    try {
      await onForgotPassword(trimmedEmail);
      setStatusMessage(
        `Password reset link sent to ${trimmedEmail}. Check your inbox.`
      );
    } catch (err) {
      setLocalError(
        err instanceof Error
          ? err.message
          : 'Unable to send password reset email.'
      );
    } finally {
      setIsSubmittingEmail(false);
    }
  };

  const busy = isSigningIn || isSubmittingEmail;

  return (
    <div className="min-h-screen bg-[#0C0907] text-[#F4EFE6] flex flex-col">
      {/* Top Splash Navigation Bar — harmonized with warm earth & crystal palette */}
      <header className="sticky top-0 z-30 h-16 bg-[#100C09]/92 backdrop-blur-md border-b border-[#D6A964]/20">
        <div className="max-w-[1440px] mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 md:gap-8">
          {/* Zone 1: Official WACHAWI logo — pressing refreshes the page and content */}
          <button
            type="button"
            onClick={onLogoRefresh}
            aria-label="WACHAWI — Refresh page and content"
            title="Refresh WACHAWI page & content"
            className="inline-flex items-center shrink-0 py-1 rounded-md focus-visible:outline-2 focus-visible:outline-[#38F2FF] active:scale-95 transition-transform cursor-pointer"
          >
            <WachawiLogo className="h-12 w-auto" />
          </button>

          {/* Zone 2: Clean single-line navigation links */}
          <nav
            aria-label="Splash navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-zinc-300"
          >
            <button
              type="button"
              onClick={() => onEnterApp('culture')}
              className="inline-flex items-center gap-1.5 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LayoutGrid className="w-4 h-4 text-zinc-400" />
              <span>Browse</span>
            </button>
            <button
              type="button"
              onClick={() => onEnterApp('stream')}
              className="inline-flex items-center gap-1.5 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Flame className="w-4 h-4 text-zinc-400" />
              <span>Trending</span>
            </button>
            <button
              type="button"
              onClick={() => onEnterApp('bridge')}
              className="inline-flex items-center gap-1.5 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Star className="w-4 h-4 text-[#E5B94E]" />
              <span>Living Bridge</span>
            </button>
            <button
              type="button"
              onClick={() => onEnterApp('plan')}
              className="inline-flex items-center gap-1.5 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Star className="w-4 h-4 text-zinc-400" />
              <span>Planner</span>
            </button>
          </nav>

          {/* Zone 3: Language Switcher + LIVE NOW */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div
              role="group"
              aria-label={t(UI_COPY.nav.languageAria)}
              className="inline-flex items-center p-0.5 rounded-md bg-[#18130E] border border-[#D6A964]/25 shrink-0"
            >
              <button
                type="button"
                onClick={() => setLang('en')}
                aria-pressed={lang === 'en'}
                className={`px-2 py-1 text-[11px] font-bold rounded transition-colors whitespace-nowrap cursor-pointer ${
                  lang === 'en'
                    ? 'bg-[#5EDCE6]/20 text-[#9CF2F8]'
                    : 'text-stone-400 hover:text-white'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang('zu')}
                aria-pressed={lang === 'zu'}
                className={`px-2 py-1 text-[11px] font-bold rounded transition-colors whitespace-nowrap cursor-pointer ${
                  lang === 'zu'
                    ? 'bg-[#D6A964]/25 text-[#F6DDB0]'
                    : 'text-stone-400 hover:text-white'
                }`}
              >
                isiZulu
              </button>
            </div>
            <button
              type="button"
              onClick={() => onEnterApp('stream')}
              className="relative inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold tracking-wide text-[#F4EFE6] bg-gradient-to-r from-[#B85A3A]/35 via-[#D6A964]/25 to-[#5EDCE6]/25 border border-[#D6A964]/65 hover:border-[#5EDCE6] shadow-[0_0_20px_rgba(214,169,100,0.22)] transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Radio className="w-3.5 h-3.5 text-[#5EDCE6]" />
              <span>LIVE NOW</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Full-Bleed Healer & Diagnosis Sign-Up Canvas */}
      <main className="relative flex-1 flex items-center overflow-hidden">
        {/* Background Artwork: The Healer and the Diagnosis */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden select-none">
          <img
            src="/assets/aistudio/healdiag_a4fe7b95.jpeg"
            alt="The Healer and the Diagnosis — Zululand indigenous healer and young Zulu woman doctor holding a luminous crystal hologram"
            decoding="async"
            className="w-full h-full object-cover object-[64%_20%] lg:object-[76%_16%]"
          />
          {/* Balanced warm espresso scrim so both the auth card and the two healers stay sharp & visible */}
          <div
            aria-hidden="true"
            className="hidden lg:block absolute inset-0 bg-[linear-gradient(90deg,rgba(12,9,7,0.72)_0%,rgba(12,9,7,0.44)_36%,rgba(12,9,7,0.08)_70%,rgba(12,9,7,0.24)_100%)]"
          />
          <div
            aria-hidden="true"
            className="lg:hidden absolute inset-0 bg-[#0C0907]/58"
          />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-[#0C0907]/60 to-transparent"
          />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#0C0907]/75 to-transparent"
          />
        </div>

        {/* Interactive Foreground Container */}
        <div className="relative z-10 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10">
          <div className="w-full max-w-[392px] mx-auto lg:mx-0">
            {/* Translucent Frosted Glass Sign In / Sign Up Card tuned to clay/ochre/crystal tones */}
            <section
              aria-label="Sign in or create account"
              className="relative rounded-2xl bg-[#16110C]/58 backdrop-blur-md border border-[#D6A964]/35 shadow-[0_24px_64px_rgba(0,0,0,0.52)] overflow-hidden"
            >
              {/* Subtle ochre & crystal rim lights echoing the hologram & clay rondavel */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-2/3 h-[2px] bg-gradient-to-r from-transparent via-[#D6A964] to-transparent opacity-90"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 w-2/3 h-[2px] bg-gradient-to-r from-transparent via-[#5EDCE6]/80 to-transparent opacity-80"
              />

              <div className="p-7 sm:p-8 space-y-6 drop-shadow-[0_1px_2px_rgba(0,0,0,0.65)]">
                {/* Title */}
                <div>
                  <p className="text-xs font-medium text-[#E8CFA0]">
                    {lang === 'zu'
                      ? 'Ukusakaza Nempilo · Ibhuloho Labantu Ne-AI'
                      : 'Indigenous Wisdom × AI · South African Health & Youth Hub'}
                  </p>
                  <h1 className="font-display text-2xl sm:text-[26px] font-bold tracking-tight text-[#F4EFE6] mt-1">
                    {t(UI_COPY.nav.signIn)}
                  </h1>
                </div>

                {/* Underline Tab Switcher: SIGN IN | SIGN UP */}
                <div
                  role="tablist"
                  aria-label="Authentication mode"
                  className="grid grid-cols-2 border-b border-white/15"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === 'signin'}
                    onClick={() => switchMode('signin')}
                    className={`relative pb-3 text-sm font-bold tracking-wider transition-colors cursor-pointer whitespace-nowrap ${
                      mode === 'signin'
                        ? 'text-[#38F2FF]'
                        : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    SIGN IN
                    {mode === 'signin' && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 bottom-[-1px] h-[2.5px] bg-[#38F2FF] shadow-[0_0_12px_#38F2FF]"
                      />
                    )}
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === 'signup'}
                    onClick={() => switchMode('signup')}
                    className={`relative pb-3 text-sm font-bold tracking-wider transition-colors cursor-pointer whitespace-nowrap ${
                      mode === 'signup'
                        ? 'text-[#FF4DA6]'
                        : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    SIGN UP
                    {mode === 'signup' && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 bottom-[-1px] h-[2.5px] bg-[#FF4DA6] shadow-[0_0_12px_#FF4DA6]"
                      />
                    )}
                  </button>
                </div>

                {/* Greeting Copy */}
                <div>
                  <h2 className="font-display text-lg font-bold text-white">
                    {mode === 'signin'
                      ? 'Welcome back, Streamer!'
                      : 'Create your WACHAWI account'}
                  </h2>
                  <p className="text-xs text-zinc-300 mt-1">
                    {mode === 'signin'
                      ? 'Enter your details to start streaming and unlock your focus planner.'
                      : 'Sign up to stream WACHAWI drops, save notes, and sync your day.'}
                  </p>
                </div>

                {/* Validation / Auth Error Feedback */}
                {activeError && (
                  <div
                    role="alert"
                    className="p-3 rounded-lg bg-[#FF2A85]/15 border border-[#FF4DA6]/45 text-xs text-pink-100 flex items-start gap-2.5 leading-relaxed"
                  >
                    <AlertCircle className="w-4 h-4 text-[#FF4DA6] shrink-0 mt-0.5" />
                    <span>{activeError}</span>
                  </div>
                )}

                {/* Success Status Feedback (e.g. password reset sent) */}
                {statusMessage && (
                  <div
                    role="status"
                    className="p-3 rounded-lg bg-[#38F2FF]/12 border border-[#38F2FF]/40 text-xs text-cyan-100 flex items-start gap-2.5 leading-relaxed"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#38F2FF] shrink-0 mt-0.5" />
                    <span>{statusMessage}</span>
                  </div>
                )}

                {/* Email / Password Form */}
                <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
                  {mode === 'signup' && (
                    <div className="space-y-1.5">
                      <label
                        htmlFor="wachawi-display-name"
                        className="block text-xs font-medium text-zinc-200"
                      >
                        Display Name
                      </label>
                      <div className="relative">
                        <UserIcon className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          id="wachawi-display-name"
                          type="text"
                          value={displayName}
                          onChange={(e) => setDisplayName(e.target.value)}
                          placeholder="Sanele M."
                          autoComplete="name"
                          disabled={busy}
                          className="w-full h-11 pl-10 pr-3.5 rounded-lg bg-[#14182D]/28 border border-white/20 text-sm text-white placeholder-zinc-300 focus:border-[#FF4DA6] focus:outline-none transition-colors"
                        />
                      </div>
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label
                      htmlFor="wachawi-email"
                      className="block text-xs font-medium text-zinc-200"
                    >
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="wachawi-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@example.com"
                        autoComplete="email"
                        required
                        disabled={busy}
                        className="w-full h-11 pl-10 pr-3.5 rounded-lg bg-[#14182D]/28 border border-white/20 text-sm text-white placeholder-zinc-300 focus:border-[#38F2FF] focus:outline-none transition-colors"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="wachawi-password"
                      className="block text-xs font-medium text-zinc-200"
                    >
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="wachawi-password"
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder={
                          mode === 'signin'
                            ? 'Enter your password'
                            : 'Create a password (min. 6 chars)'
                        }
                        autoComplete={
                          mode === 'signin'
                            ? 'current-password'
                            : 'new-password'
                        }
                        required
                        disabled={busy}
                        className="w-full h-11 pl-10 pr-11 rounded-lg bg-[#14182D]/28 border border-white/20 text-sm text-white placeholder-zinc-300 focus:border-[#38F2FF] focus:outline-none transition-colors"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={
                          showPassword ? 'Hide password' : 'Show password'
                        }
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-zinc-400 hover:text-white transition-colors cursor-pointer"
                      >
                        {showPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>

                    {mode === 'signin' && (
                      <div className="flex justify-end pt-0.5">
                        <button
                          type="button"
                          onClick={() => void handleResetPassword()}
                          disabled={busy}
                          className="text-xs font-medium text-[#38F2FF] hover:text-[#86F8FF] transition-colors cursor-pointer disabled:opacity-50"
                        >
                          Forgot Password?
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Primary Warm Ochre-to-Crystal Action Button */}
                  <button
                    type="submit"
                    disabled={busy}
                    className="w-full h-11 rounded-lg font-display text-sm font-bold tracking-wider text-[#0C0907] bg-gradient-to-r from-[#D6A964] via-[#E5C687] to-[#5EDCE6] hover:brightness-110 active:scale-[0.99] shadow-[0_8px_28px_rgba(214,169,100,0.28)] transition-all disabled:opacity-60 cursor-pointer whitespace-nowrap"
                  >
                    {isSubmittingEmail
                      ? mode === 'signin'
                        ? 'SIGNING IN...'
                        : 'CREATING ACCOUNT...'
                      : mode === 'signin'
                        ? lang === 'zu' ? 'NGENA' : 'SIGN IN'
                        : lang === 'zu' ? 'BHALISA' : 'SIGN UP'}
                  </button>
                </form>

                {/* Subtle Divider */}
                <div className="flex items-center gap-3">
                  <div className="h-px flex-1 bg-white/10" />
                  <span className="text-[11px] text-zinc-400">or continue</span>
                  <div className="h-px flex-1 bg-white/10" />
                </div>

                {/* Secondary Action Stack: Continue with Google + Watch Live as Guest */}
                <div className="space-y-2.5">
                  <button
                    type="button"
                    onClick={() => void onGoogleSignIn()}
                    disabled={busy}
                    className="w-full h-11 px-4 rounded-lg bg-[#14182D]/32 hover:bg-[#232B4D]/55 border border-white/20 hover:border-white/35 text-sm font-semibold text-white flex items-center justify-center gap-3 transition-colors disabled:opacity-60 cursor-pointer whitespace-nowrap"
                  >
                    <svg
                      viewBox="0 0 48 48"
                      className="w-4 h-4 shrink-0"
                      aria-hidden="true"
                    >
                      <path
                        fill="#EA4335"
                        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                      />
                      <path
                        fill="#4285F4"
                        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                      />
                      <path
                        fill="#34A853"
                        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                      />
                    </svg>
                    <span>
                      {isSigningIn
                        ? 'Connecting with Google...'
                        : 'Continue with Google'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onEnterApp('stream')}
                    disabled={busy}
                    className="w-full h-11 px-4 rounded-lg bg-[#14182D]/24 hover:bg-[#232B4D]/50 border border-white/20 hover:border-[#38F2FF]/55 text-sm font-medium text-zinc-100 hover:text-white flex items-center justify-center gap-2.5 transition-colors disabled:opacity-60 cursor-pointer whitespace-nowrap"
                  >
                    <Play className="w-4 h-4 text-[#38F2FF]" />
                    <span>Continue as Guest — Watch WACHAWI</span>
                  </button>
                </div>

                {/* Bottom Mode Toggle Link */}
                <p className="text-center text-xs text-zinc-400 pt-1">
                  {mode === 'signin' ? (
                    <>
                      New to WACHAWI?{' '}
                      <button
                        type="button"
                        onClick={() => switchMode('signup')}
                        className="font-semibold text-[#38F2FF] hover:text-[#86F8FF] transition-colors cursor-pointer"
                      >
                        Create account
                      </button>
                    </>
                  ) : (
                    <>
                      Already have an account?{' '}
                      <button
                        type="button"
                        onClick={() => switchMode('signin')}
                        className="font-semibold text-[#FF4DA6] hover:text-[#FF85C2] transition-colors cursor-pointer"
                      >
                        Sign in
                      </button>
                    </>
                  )}
                </p>
              </div>
            </section>
          </div>
        </div>
      </main>

      {/* Quiet Footer with Preserved Small Hidden Purple Ubuntu Admin Access Button */}
      <footer className="relative z-20 border-t border-[#D6A964]/18 bg-[#0B0806]/95">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-4 text-xs text-stone-400">
          <span>WACHAWI · Zululand Healing × AI · Low-Bandwidth Ready</span>

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => onEnterApp('culture')}
              className="hover:text-zinc-300 transition-colors cursor-pointer"
            >
              Tabloids &amp; Media
            </button>

            {/* Small hidden purple access button for Ubuntu Linux Admin Console */}
            <button
              type="button"
              onClick={onOpenAdminConsole}
              title="Ubuntu Admin Console"
              aria-label="Open hidden Ubuntu admin console"
              className="w-6 h-6 rounded-sm bg-[#6B21A8]/35 hover:bg-[#9333EA] border border-[#9333EA]/45 hover:border-[#C084FC] text-[#C084FC]/70 hover:text-white flex items-center justify-center transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-[#A855F7]"
            >
              <Terminal className="w-3 h-3" />
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
