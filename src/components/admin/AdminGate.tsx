import { useState } from 'react';
import { signInWithPopup, signOut, type User } from 'firebase/auth';
import { ArrowLeft, Copy, Check, Lock, LogOut, ShieldAlert } from 'lucide-react';
import { auth, googleProvider } from '../../lib/firebase';
import { BOOTSTRAPPED_ADMIN_EMAIL } from '../../utils/adminLogic';

interface AdminGateProps {
  user: User | null;
  authLoading: boolean;
  isAuthorized: boolean;
  onExitAdmin: () => void;
}

export function AdminGate({
  user,
  authLoading,
  isAuthorized,
  onExitAdmin,
}: AdminGateProps) {
  const [signingIn, setSigningIn] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [copiedUid, setCopiedUid] = useState(false);

  const handleGoogleSignIn = async () => {
    setSigningIn(true);
    setErrorMsg('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setErrorMsg('Sign-in was cancelled. Click below whenever you are ready.');
      } else {
        setErrorMsg(
          err instanceof Error ? err.message : 'Unable to complete Google sign-in right now.'
        );
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    setErrorMsg('');
    await signOut(auth);
  };

  const handleCopyUid = async () => {
    if (!user?.uid) return;
    try {
      await navigator.clipboard.writeText(user.uid);
      setCopiedUid(true);
      window.setTimeout(() => setCopiedUid(false), 1800);
    } catch {
      // Clipboard API unavailable in restricted context
    }
  };

  return (
    <div className="min-h-screen bg-[#0E0D15] text-white flex flex-col">
      {/* Minimal Top Bar */}
      <header className="h-16 border-b border-white/[0.08] px-5 sm:px-8 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <span className="font-display text-[17px] font-bold tracking-[-0.02em] text-white whitespace-nowrap">
            KSG DI DON
          </span>
          <span className="hidden sm:inline text-[12px] text-[#8C8B96] uppercase tracking-[0.14em] font-display whitespace-nowrap">
            Studio Admin
          </span>
        </div>

        <button
          type="button"
          onClick={onExitAdmin}
          data-testid="admin-back-to-site"
          className="inline-flex items-center gap-2 text-[13px] font-medium text-[#BDBCC6] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Public Site
        </button>
      </header>

      {/* Center Panel */}
      <main className="flex-1 flex items-center justify-center p-5 sm:p-8">
        <div className="w-full max-w-[460px] bg-[#151420] border border-white/[0.09] rounded-[8px] overflow-hidden">
          <div className="px-7 py-6 bg-[#4F0A23] border-b border-white/10">
            <p className="font-display text-[11px] uppercase tracking-[0.16em] text-[#FFB8A8] font-medium">
              Cape Town &amp; Harare · Management Console
            </p>
            <h1 className="mt-1.5 font-display text-[26px] font-semibold tracking-[-0.02em] text-white">
              KSG DI DON Studio CMS
            </h1>
            <p className="mt-1.5 text-[13px] leading-relaxed text-white/80">
              Manage 2026 releases, tour dates, Studio Capsule merch, press articles, bookings, and
              orders.
            </p>
          </div>

          <div className="p-7">
            {authLoading ? (
              <div className="py-8 text-center">
                <div className="w-7 h-7 border-2 border-[#FF785A] border-t-transparent rounded-full animate-spin mx-auto" />
                <p className="mt-4 text-[13px] text-[#A4A3B0]">Verifying studio session...</p>
              </div>
            ) : user && !isAuthorized ? (
              <div className="space-y-5">
                <div className="flex items-start gap-3 p-4 rounded-[6px] bg-[#4F0A23]/40 border border-[#FF785A]/30">
                  <ShieldAlert className="w-5 h-5 text-[#FF785A] shrink-0 mt-0.5" />
                  <div>
                    <h2 className="font-display text-[15px] font-medium text-white">
                      Access Restricted
                    </h2>
                    <p className="mt-1 text-[13px] leading-relaxed text-[#D0CFD9]">
                      Signed in as <strong className="text-white">{user.email}</strong>, which is
                      not currently on the KSG DI DON admin roster.
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-[6px] bg-[#0E0D15] border border-white/[0.08]">
                  <p className="text-[11px] uppercase tracking-[0.14em] text-[#8C8B96] font-display">
                    Your Account UID (for Team Access)
                  </p>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <code className="font-mono-tabular text-[12px] text-[#E1E0E8] truncate">
                      {user.uid}
                    </code>
                    <button
                      type="button"
                      onClick={handleCopyUid}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-white/[0.06] hover:bg-white/[0.12] rounded-[4px] text-[12px] text-white shrink-0 cursor-pointer"
                    >
                      {copiedUid ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#4DC496]" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          Copy UID
                        </>
                      )}
                    </button>
                  </div>
                  <p className="mt-2.5 text-[12px] text-[#8C8B96]">
                    Ask the primary owner ({BOOTSTRAPPED_ADMIN_EMAIL}) to add your UID under Orders
                    &amp; Dispatch → Team Access.
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 bg-[#FF785A] hover:bg-[#ff6442] text-white font-display text-[13px] font-medium rounded-[6px] transition-colors cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    Switch Google Account
                  </button>
                  <button
                    type="button"
                    onClick={onExitAdmin}
                    className="px-4 py-3 bg-white/[0.07] hover:bg-white/[0.12] text-white font-display text-[13px] font-medium rounded-[6px] transition-colors cursor-pointer"
                  >
                    Public Site
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-5">
                <div className="flex items-start gap-3 text-[13px] text-[#BDBCC6] leading-relaxed">
                  <Lock className="w-4 h-4 text-[#FF785A] shrink-0 mt-0.5" />
                  <p>
                    Sign in with your verified Google account to manage live catalog updates,
                    review booking requests, and track ticket and merch orders.
                  </p>
                </div>

                {errorMsg && (
                  <p
                    role="alert"
                    className="p-3 rounded-[5px] bg-[#4F0A23]/45 border border-[#FF785A]/35 text-[12px] text-[#FFB8A8]"
                  >
                    {errorMsg}
                  </p>
                )}

                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={signingIn}
                  data-testid="admin-google-signin"
                  className="w-full py-3.5 px-5 bg-[#FF785A] hover:bg-[#ff6442] disabled:opacity-60 text-white font-display text-[14px] font-medium rounded-[6px] transition-colors cursor-pointer flex items-center justify-center gap-2.5"
                >
                  <svg aria-hidden="true" viewBox="0 0 24 24" className="w-4 h-4 fill-current">
                    <path d="M21.35 11.1h-9.18v2.92h5.27c-.23 1.47-1.69 4.31-5.27 4.31-3.17 0-5.76-2.63-5.76-5.87s2.59-5.87 5.76-5.87c1.81 0 3.02.77 3.71 1.43l2.53-2.44C16.78 4.08 14.68 3 12.17 3 7.12 3 3 7.12 3 12.46s4.12 9.46 9.17 9.46c5.3 0 8.81-3.72 8.81-8.97 0-.6-.06-1.06-.15-1.52l.52-.33z" />
                  </svg>
                  {signingIn ? 'Opening Google Sign-In...' : 'Sign in with Google'}
                </button>

                <div className="pt-4 border-t border-white/[0.08] flex items-center justify-between text-[12px] text-[#8C8B96]">
                  <span>Authorized owner</span>
                  <span className="font-mono-tabular text-[#BDBCC6]">
                    {BOOTSTRAPPED_ADMIN_EMAIL}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
