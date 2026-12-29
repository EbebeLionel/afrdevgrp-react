import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { isNetworkError, isSupabaseConfigured, OFFLINE_MESSAGE } from '../../lib/supabase';
import { usePageTitle } from '../../hooks/usePageTitle';
import { useFeedback } from '../common/Feedback';
import './Auth.css';
import { useScrollAnimation } from '../../hooks/useScrollAnimation';

const MIN_PASSWORD_LENGTH = 8;

type Mode = 'signin' | 'signup' | 'forgot' | 'newPassword';

/** Turn Supabase auth errors into messages a person can act on. */
function describeAuthError(err: any): string {
  const code: string = err?.code || '';
  const message: string = err?.message || '';
  if (isNetworkError(err)) return OFFLINE_MESSAGE;
  if (code === 'user_already_exists' || /already registered/i.test(message)) {
    return 'An account with this email already exists. Sign in instead, or use Google if that is how you joined.';
  }
  if (code === 'invalid_credentials' || /invalid login credentials/i.test(message)) {
    return 'Email or password is incorrect.';
  }
  if (code === 'email_not_confirmed' || /email not confirmed/i.test(message)) {
    return 'Please confirm your email first. Check your inbox for the link.';
  }
  if (code === 'otp_expired' || /link is invalid or has expired/i.test(message)) {
    return 'That link has expired or was already used. Request a new one below.';
  }
  if (code === 'weak_password') {
    return message || 'That password is too weak. Try a longer one.';
  }
  if (code === 'same_password') {
    return 'That is already your password. Choose a different one.';
  }
  if (code === 'over_email_send_rate_limit' || code === 'over_request_rate_limit') {
    return 'Too many attempts. Wait a few minutes and try again.';
  }
  if (code === 'email_address_not_authorized') {
    return 'We cannot send email to that address yet. Please continue with Google instead.';
  }
  if (code === 'email_address_invalid' || /invalid email/i.test(message)) {
    return 'Please enter a valid email address.';
  }
  return message || 'Something went wrong. Please try again.';
}

/**
 * Google and Supabase report a failed or cancelled sign-in in the address
 * (query or hash). Read it once as the page loads, before the Supabase client
 * tidies the address up.
 */
const landing = {
  error: (() => {
    if (window.location.pathname !== '/auth') return '';
    const query = new URLSearchParams(window.location.search);
    const hash = new URLSearchParams(window.location.hash.slice(1));
    const read = (key: string) => query.get(key) || hash.get(key) || '';
    if (!read('error') && !read('error_description')) return '';
    if (read('error') === 'access_denied' && !read('error_code')) return 'Sign-in was cancelled.';
    return describeAuthError({ code: read('error_code'), message: read('error_description') });
  })(),
};

const HEADINGS: Record<Mode, string> = {
  signin: 'Welcome back',
  signup: 'Join ADG',
  forgot: 'Reset your password',
  newPassword: 'Choose a new password',
};

const SUBMIT_LABELS: Record<Mode, string> = {
  signin: 'Sign in with email',
  signup: 'Create account with email',
  forgot: 'Email me a reset link',
  newPassword: 'Save new password',
};

const Auth: React.FC = () => {
  usePageTitle('Sign in');
  const navigate = useNavigate();
  const location = useLocation();
  const { show } = useFeedback();
  const {
    currentUser,
    loading: authLoading,
    signInWithGoogle,
    signUpWithEmail,
    signInWithEmail,
    sendPasswordReset,
    updatePassword,
  } = useAuth();
  const authBoxAnim = useScrollAnimation();

  const params = new URLSearchParams(location.search);
  const next = params.get('next') || '';
  const returnTo =
    (location.state as { from?: string } | null)?.from ||
    (next.startsWith('/') && !next.startsWith('//') ? next : '/');
  // Set by the links in the password-reset and confirmation emails.
  const fromResetLink = params.get('mode') === 'reset';
  const fromConfirmLink = params.get('confirmed') === '1';

  const [mode, setMode] = useState<Mode>(fromResetLink ? 'newPassword' : 'signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState(landing.error);

  // The address error belongs to this visit only.
  useEffect(() => () => { landing.error = ''; }, []);

  // Signed in (or just came back from Google or an email link): leave this
  // page, unless they are here to choose a new password.
  useEffect(() => {
    if (currentUser && mode !== 'newPassword') navigate(returnTo, { replace: true });
  }, [currentUser, mode, navigate, returnTo]);

  // An email link was opened but did not sign them in. That happens when it is
  // opened in a different browser from the one that asked for it, or is stale.
  useEffect(() => {
    if (authLoading || currentUser) return;
    if (fromResetLink) {
      setMode('forgot');
      setError((current) => current || 'That reset link did not work. Open it in the same browser you asked from, or request a new one.');
    } else if (fromConfirmLink && !landing.error) {
      setNotice('Your email is confirmed. Sign in to continue.');
    }
  }, [authLoading, currentUser, fromResetLink, fromConfirmLink]);

  const switchMode = (to: Mode) => {
    if (loading) return;
    setMode(to);
    setError('');
    setNotice('');
    setPassword('');
    setConfirmPassword('');
  };

  const handleGoogle = async () => {
    setError('');
    setLoading(true);
    try {
      await signInWithGoogle(returnTo);
      // The browser now redirects to Google; nothing more to do here.
    } catch (err: any) {
      console.error('Sign-in error:', err);
      setError(describeAuthError(err));
      setLoading(false);
    }
  };

  const choosesPassword = mode === 'signup' || mode === 'newPassword';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');

    if (mode === 'signup' && !name.trim()) return setError('Please enter your name.');
    if (choosesPassword) {
      if (password.length < MIN_PASSWORD_LENGTH) {
        return setError(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
      }
      if (password !== confirmPassword) return setError('Passwords do not match.');
    }

    setLoading(true);
    try {
      if (mode === 'signin') {
        await signInWithEmail(email, password);
        // The effect above sends them on once the session arrives.
      } else if (mode === 'signup') {
        const { needsConfirmation } = await signUpWithEmail(email, password, name, returnTo);
        if (needsConfirmation) {
          setNotice(`We sent a confirmation link to ${email.trim()}. Open it to finish creating your account.`);
          setPassword('');
          setConfirmPassword('');
        }
      } else if (mode === 'forgot') {
        await sendPasswordReset(email);
        setNotice(`If ${email.trim()} has an account, a reset link is on its way. Open it in this browser.`);
      } else {
        await updatePassword(password);
        show('Your new password is saved.', 'success');
        navigate('/', { replace: true });
      }
    } catch (err: any) {
      console.error('Email auth error:', err);
      setError(describeAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div
        ref={authBoxAnim.elementRef}
        className={`auth-box animate-on-scroll slide-up ${authBoxAnim.isVisible ? 'is-visible' : ''}`}
      >
        <div className="adg-logo">
          <img src="/images/adg-logo.jpeg" alt="ADG Logo" className="adg-photo" />
        </div>

        <h2>{HEADINGS[mode]}</h2>

        {error && <div className="auth-error" role="alert">{error}</div>}
        {notice && <div className="auth-notice" role="status">{notice}</div>}
        {!isSupabaseConfigured && (
          <div className="auth-error">Sign-in is not configured for this deployment yet.</div>
        )}

        {(mode === 'signin' || mode === 'signup') && (
          <>
            <button
              type="button"
              className="google-btn"
              onClick={handleGoogle}
              disabled={loading || !isSupabaseConfigured}
            >
              <svg className="google-icon" viewBox="0 0 48 48" aria-hidden="true">
                <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.2C12.4 13.6 17.7 9.5 24 9.5z" />
                <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.2 5.5-4.7 7.2l7.6 5.9c4.4-4.1 6.9-10.1 6.9-17.6z" />
                <path fill="#FBBC05" d="M10.5 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.2C.9 16.5 0 20.1 0 24s.9 7.5 2.6 10.8l7.9-6.2z" />
                <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.6-5.9c-2.1 1.4-4.9 2.3-8.3 2.3-6.3 0-11.6-4.2-13.5-9.9l-7.9 6.2C6.5 42.6 14.6 48 24 48z" />
              </svg>
              Continue with Google
            </button>

            <div className="auth-divider"><span>or</span></div>
          </>
        )}

        {mode === 'forgot' && (
          <p className="auth-lead">Enter the email you signed up with and we will send you a link.</p>
        )}

        <form onSubmit={handleSubmit} className="email-auth-form">
          {mode === 'signup' && (
            <div className="form-group">
              <label htmlFor="auth-name">Full name</label>
              <input
                id="auth-name"
                type="text"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your full name"
                required
                disabled={loading}
              />
            </div>
          )}

          {mode !== 'newPassword' && (
            <div className="form-group">
              <label htmlFor="auth-email">Email</label>
              <input
                id="auth-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                required
                disabled={loading}
              />
            </div>
          )}

          {mode !== 'forgot' && (
            <div className="form-group">
              <label htmlFor="auth-password">{mode === 'newPassword' ? 'New password' : 'Password'}</label>
              <input
                id="auth-password"
                type="password"
                autoComplete={choosesPassword ? 'new-password' : 'current-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={choosesPassword ? `At least ${MIN_PASSWORD_LENGTH} characters` : 'Enter your password'}
                required
                minLength={choosesPassword ? MIN_PASSWORD_LENGTH : undefined}
                disabled={loading}
              />
            </div>
          )}

          {choosesPassword && (
            <div className="form-group">
              <label htmlFor="auth-confirm">Confirm password</label>
              <input
                id="auth-confirm"
                type="password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter your password"
                required
                disabled={loading}
              />
            </div>
          )}

          {mode === 'signin' && (
            <button type="button" className="toggle-link auth-forgot" onClick={() => switchMode('forgot')}>
              Forgot your password?
            </button>
          )}

          <button type="submit" className="submit-btn" disabled={loading || !isSupabaseConfigured}>
            {loading ? 'Please wait…' : SUBMIT_LABELS[mode]}
          </button>
        </form>

        {mode !== 'newPassword' && (
          <div className="toggle-mode">
            <p>
              {mode === 'signin' && "Don't have an account? "}
              {mode === 'signup' && 'Already have an account? '}
              <button
                type="button"
                className="toggle-link"
                onClick={() => switchMode(mode === 'signin' ? 'signup' : 'signin')}
              >
                {mode === 'signin' ? 'Create one' : mode === 'signup' ? 'Sign in' : 'Back to sign in'}
              </button>
            </p>
            {mode !== 'forgot' && (
              <p className="auth-fine-print">
                ADG board members should use their board email to manage events and reels.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Auth;
