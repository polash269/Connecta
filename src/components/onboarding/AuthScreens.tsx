import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  MailCheck,
  Moon,
  Sun,
} from 'lucide-react';
import { useConnecta } from '../../context/ConnectaContext';
import { mockAuthRepository } from '../../services/repositories';
import { BrandLogo } from '../common/BrandLogo';

interface AuthShellProps {
  title: string;
  subtitle: string;
  onBack: () => void;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

function AuthShell({ title, subtitle, onBack, children, footer }: AuthShellProps) {
  const { resolvedTheme, setThemeMode } = useConnecta();

  return (
    <div className="min-h-dvh w-full bg-[#F8FAFC] dark:bg-[#111827] flex flex-col">
      <header className="w-full max-w-5xl mx-auto px-5 py-4 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] px-2.5 -ml-2.5 inline-flex items-center gap-2 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>

        <BrandLogo size="sm" />

        <button
          type="button"
          onClick={() => setThemeMode(resolvedTheme === 'dark' ? 'light' : 'dark')}
          aria-label={`Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} mode`}
          className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          {resolvedTheme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
      </header>

      <main className="flex-1 flex items-center justify-center px-5 py-8">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-[440px]"
        >
          <div className="rounded-3xl bg-white dark:bg-[#182234] border border-slate-200/85 dark:border-[#273449] p-6 sm:p-8 shadow-sm">
            <h1 className="text-2xl font-bold tracking-[-0.025em] text-slate-900 dark:text-slate-50">
              {title}
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {subtitle}
            </p>
            <div className="mt-6">{children}</div>
          </div>

          {footer && <div className="mt-5 text-center text-sm">{footer}</div>}

          <p className="mt-5 text-center text-xs text-slate-500 dark:text-slate-400">
            Prototype mode · Simulated local authentication (no real server request)
          </p>
        </motion.div>
      </main>
    </div>
  );
}

function FormErrorBanner({ message }: { message: string }) {
  return (
    <div
      role="alert"
      className="flex items-start gap-2.5 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 px-3.5 py-3 text-sm text-rose-700 dark:text-rose-300"
    >
      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
      <span>{message}</span>
    </div>
  );
}

export function LoginScreen() {
  const { setScreen, completeSignIn, enterDemoSession } = useConnecta();
  const [email, setEmail] = useState('alex.mercer@example.com');
  const [password, setPassword] = useState('connecta2026');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const errors: { email?: string; password?: string } = {};
    if (!email.trim()) {
      errors.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = 'Enter a valid email address.';
    }
    if (!password) {
      errors.password = 'Password is required.';
    } else if (password.length < 6) {
      errors.password = 'Password must be at least 6 characters.';
    }
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSubmitting(true);
    const res = await mockAuthRepository.signIn(email, password);
    setSubmitting(false);
    if (!res.ok) {
      setFormError(res.error || 'Unable to sign in.');
      return;
    }
    completeSignIn(email);
  };

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in with your email and password to pick up your conversations."
      onBack={() => setScreen('welcome')}
      footer={
        <p className="text-slate-600 dark:text-slate-300">
          New to CONNECTA?{' '}
          <button
            type="button"
            onClick={() => setScreen('register')}
            className="font-semibold text-[#0E7471] dark:text-[#5EEAD4] hover:underline cursor-pointer"
          >
            Create Account
          </button>
        </p>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {formError && <FormErrorBanner message={formError} />}

        <div>
          <label
            htmlFor="login-email"
            className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5"
          >
            Email address
          </label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setFieldErrors((p) => ({ ...p, email: undefined }));
            }}
            placeholder="you@example.com"
            aria-invalid={Boolean(fieldErrors.email)}
            className={`w-full min-h-[48px] px-4 rounded-2xl bg-[#F8FAFC] dark:bg-[#111827] border text-sm text-slate-900 dark:text-slate-50 placeholder:text-slate-400 transition-colors focus:border-[#16A6A1] focus:outline-none ${
              fieldErrors.email
                ? 'border-rose-400 dark:border-rose-500'
                : 'border-slate-200 dark:border-[#273449]'
            }`}
          />
          {fieldErrors.email && (
            <p className="mt-1.5 text-xs text-rose-600 dark:text-rose-400">{fieldErrors.email}</p>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="login-password"
              className="block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Password
            </label>
            <button
              type="button"
              onClick={() => setScreen('forgot-password')}
              className="text-xs font-medium text-[#0E7471] dark:text-[#5EEAD4] hover:underline cursor-pointer"
            >
              Forgot password?
            </button>
          </div>
          <div className="relative">
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setFieldErrors((p) => ({ ...p, password: undefined }));
              }}
              placeholder="Enter your password"
              aria-invalid={Boolean(fieldErrors.password)}
              className={`w-full min-h-[48px] pl-4 pr-12 rounded-2xl bg-[#F8FAFC] dark:bg-[#111827] border text-sm text-slate-900 dark:text-slate-50 placeholder:text-slate-400 transition-colors focus:border-[#16A6A1] focus:outline-none ${
                fieldErrors.password
                  ? 'border-rose-400 dark:border-rose-500'
                  : 'border-slate-200 dark:border-[#273449]'
              }`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100 cursor-pointer"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {fieldErrors.password && (
            <p className="mt-1.5 text-xs text-rose-600 dark:text-rose-400">
              {fieldErrors.password}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="mt-2 w-full min-h-[48px] px-5 py-3 rounded-2xl bg-[#16A6A1] hover:bg-[#128E8A] disabled:opacity-70 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
          {submitting ? 'Signing in…' : 'Sign In'}
        </button>

        <button
          type="button"
          onClick={enterDemoSession}
          className="w-full min-h-[44px] px-4 py-2.5 rounded-2xl text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          Skip directly to Demo Account
        </button>

        <p className="text-[11px] text-slate-400 dark:text-slate-500 text-center">
          Tip: Try <span className="font-mono">error@example.com</span> to test the sign-in error state.
        </p>
      </form>
    </AuthShell>
  );
}

export function RegisterScreen() {
  const { setScreen, setPendingRegistration } = useConnecta();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState<{
    email?: string;
    password?: string;
    confirm?: string;
  }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const hasMinLen = password.length >= 8;
  const hasNumber = /\d/.test(password);
  const hasLetter = /[a-zA-Z]/.test(password);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const nextErrors: { email?: string; password?: string; confirm?: string } = {};

    if (!email.trim()) {
      nextErrors.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Enter a valid email address.';
    }

    if (!password) {
      nextErrors.password = 'Create a password to secure your account.';
    } else if (password.length < 8) {
      nextErrors.password = 'Password must be at least 8 characters.';
    }

    if (confirmPassword !== password) {
      nextErrors.confirm = 'Passwords do not match.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    const res = await mockAuthRepository.register(email, password);
    setSubmitting(false);
    if (!res.ok) {
      setFormError(res.error || 'Could not create account.');
      return;
    }

    setPendingRegistration({ email: email.trim().toLowerCase(), password });
    setScreen('verify-email');
  };

  return (
    <AuthShell
      title="Create your account"
      subtitle="Register with your email to claim your unique CONNECTA ID."
      onBack={() => setScreen('welcome')}
      footer={
        <p className="text-slate-600 dark:text-slate-300">
          Already have an account?{' '}
          <button
            type="button"
            onClick={() => setScreen('login')}
            className="font-semibold text-[#0E7471] dark:text-[#5EEAD4] hover:underline cursor-pointer"
          >
            Sign In
          </button>
        </p>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {formError && <FormErrorBanner message={formError} />}

        <div>
          <label
            htmlFor="reg-email"
            className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5"
          >
            Email address
          </label>
          <input
            id="reg-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setErrors((p) => ({ ...p, email: undefined }));
            }}
            placeholder="you@example.com"
            className={`w-full min-h-[48px] px-4 rounded-2xl bg-[#F8FAFC] dark:bg-[#111827] border text-sm text-slate-900 dark:text-slate-50 placeholder:text-slate-400 focus:border-[#16A6A1] focus:outline-none ${
              errors.email
                ? 'border-rose-400 dark:border-rose-500'
                : 'border-slate-200 dark:border-[#273449]'
            }`}
          />
          {errors.email && (
            <p className="mt-1.5 text-xs text-rose-600 dark:text-rose-400">{errors.email}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="reg-password"
            className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5"
          >
            Password
          </label>
          <div className="relative">
            <input
              id="reg-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setErrors((p) => ({ ...p, password: undefined }));
              }}
              placeholder="At least 8 characters"
              className={`w-full min-h-[48px] pl-4 pr-12 rounded-2xl bg-[#F8FAFC] dark:bg-[#111827] border text-sm text-slate-900 dark:text-slate-50 placeholder:text-slate-400 focus:border-[#16A6A1] focus:outline-none ${
                errors.password
                  ? 'border-rose-400 dark:border-rose-500'
                  : 'border-slate-200 dark:border-[#273449]'
              }`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100 cursor-pointer"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {password.length > 0 && (
            <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
              <span
                className={
                  hasMinLen
                    ? 'text-[#0E7471] dark:text-[#5EEAD4] font-medium'
                    : 'text-slate-500 dark:text-slate-400'
                }
              >
                {hasMinLen ? '✓' : '○'} 8+ chars
              </span>
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                ·
              </span>
              <span
                className={
                  hasLetter
                    ? 'text-[#0E7471] dark:text-[#5EEAD4] font-medium'
                    : 'text-slate-500 dark:text-slate-400'
                }
              >
                {hasLetter ? '✓' : '○'} Letter
              </span>
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                ·
              </span>
              <span
                className={
                  hasNumber
                    ? 'text-[#0E7471] dark:text-[#5EEAD4] font-medium'
                    : 'text-slate-500 dark:text-slate-400'
                }
              >
                {hasNumber ? '✓' : '○'} Number
              </span>
            </div>
          )}
          {errors.password && (
            <p className="mt-1.5 text-xs text-rose-600 dark:text-rose-400">{errors.password}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="reg-confirm"
            className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5"
          >
            Confirm password
          </label>
          <div className="relative">
            <input
              id="reg-confirm"
              type={showConfirm ? 'text' : 'password'}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                setErrors((p) => ({ ...p, confirm: undefined }));
              }}
              placeholder="Re-enter your password"
              className={`w-full min-h-[48px] pl-4 pr-12 rounded-2xl bg-[#F8FAFC] dark:bg-[#111827] border text-sm text-slate-900 dark:text-slate-50 placeholder:text-slate-400 focus:border-[#16A6A1] focus:outline-none ${
                errors.confirm
                  ? 'border-rose-400 dark:border-rose-500'
                  : 'border-slate-200 dark:border-[#273449]'
              }`}
            />
            <button
              type="button"
              onClick={() => setShowConfirm((v) => !v)}
              aria-label={showConfirm ? 'Hide confirmation password' : 'Show confirmation password'}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100 cursor-pointer"
            >
              {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {errors.confirm && (
            <p className="mt-1.5 text-xs text-rose-600 dark:text-rose-400">{errors.confirm}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="mt-2 w-full min-h-[48px] px-5 py-3 rounded-2xl bg-[#16A6A1] hover:bg-[#128E8A] disabled:opacity-70 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
          {submitting ? 'Creating account…' : 'Continue'}
        </button>

        <p className="text-[11px] text-slate-400 dark:text-slate-500 text-center">
          Tip: Try <span className="font-mono">taken@example.com</span> to preview the duplicate-email error.
        </p>
      </form>
    </AuthShell>
  );
}

export function ForgotPasswordScreen() {
  const { setScreen, showToast } = useConnecta();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const res = await mockAuthRepository.sendPasswordReset(email);
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error || 'Unable to send reset link.');
      return;
    }
    setSent(true);
    showToast('Reset instructions prepared (simulated)', 'success');
  };

  return (
    <AuthShell
      title={sent ? 'Check your inbox' : 'Reset your password'}
      subtitle={
        sent
          ? `If an account exists for ${email}, we sent password reset instructions.`
          : 'Enter the email associated with your CONNECTA account and we will send a recovery link.'
      }
      onBack={() => setScreen('login')}
    >
      {sent ? (
        <div className="space-y-5">
          <div className="flex items-start gap-3 rounded-2xl bg-[#E6F6F5] dark:bg-[#16A6A1]/15 border border-[#16A6A1]/25 p-4 text-sm text-[#0E7471] dark:text-[#5EEAD4]">
            <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              Recovery link simulated for prototype preview. No real email was dispatched.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setScreen('login')}
            className="w-full min-h-[48px] px-5 py-3 rounded-2xl bg-[#16A6A1] hover:bg-[#128E8A] text-white font-semibold text-sm transition-colors cursor-pointer"
          >
            Back to Sign In
          </button>

          <button
            type="button"
            onClick={() => setSent(false)}
            className="w-full min-h-[44px] text-sm font-medium text-slate-600 dark:text-slate-300 hover:underline cursor-pointer"
          >
            Try a different email
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {error && <FormErrorBanner message={error} />}

          <div>
            <label
              htmlFor="forgot-email"
              className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5"
            >
              Email address
            </label>
            <input
              id="forgot-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError(null);
              }}
              placeholder="you@example.com"
              className="w-full min-h-[48px] px-4 rounded-2xl bg-[#F8FAFC] dark:bg-[#111827] border border-slate-200 dark:border-[#273449] text-sm text-slate-900 dark:text-slate-50 placeholder:text-slate-400 focus:border-[#16A6A1] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full min-h-[48px] px-5 py-3 rounded-2xl bg-[#16A6A1] hover:bg-[#128E8A] disabled:opacity-70 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
            {submitting ? 'Sending link…' : 'Send Reset Link'}
          </button>
        </form>
      )}
    </AuthShell>
  );
}

export function VerifyEmailScreen() {
  const { setScreen, pendingRegistration, completeEmailVerification, showToast } = useConnecta();
  const [digits, setDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [error, setError] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [cooldown, setCooldown] = useState(30);
  const inputsRef = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = window.setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => window.clearTimeout(t);
  }, [cooldown]);

  const handleDigitChange = (index: number, value: string) => {
    const clean = value.replace(/\D/g, '');
    if (!clean) {
      setDigits((prev) => {
        const next = [...prev];
        next[index] = '';
        return next;
      });
      return;
    }

    if (clean.length > 1) {
      const sliced = clean.slice(0, 6).split('');
      setDigits((prev) => prev.map((_, i) => sliced[i] || ''));
      const nextFocus = Math.min(5, sliced.length);
      inputsRef.current[nextFocus]?.focus();
      setError(null);
      return;
    }

    setDigits((prev) => {
      const next = [...prev];
      next[index] = clean;
      return next;
    });
    setError(null);
    if (index < 5) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = digits.join('');
    setError(null);
    setVerifying(true);
    const res = await mockAuthRepository.verifyEmailCode(code);
    setVerifying(false);
    if (!res.ok) {
      setError(res.error || 'Verification failed.');
      return;
    }
    completeEmailVerification();
  };

  const handleAutofill = () => {
    setDigits(['4', '8', '2', '9', '1', '6']);
    setError(null);
  };

  const handleResend = () => {
    setCooldown(30);
    showToast('New verification code sent (simulated)', 'info');
  };

  return (
    <AuthShell
      title="Verify your email"
      subtitle={`Enter the 6-digit code sent to ${pendingRegistration?.email || 'your email address'}.`}
      onBack={() => setScreen('register')}
    >
      <div className="mb-5 flex items-center justify-between rounded-2xl bg-[#E6F6F5] dark:bg-[#16A6A1]/15 px-4 py-3">
        <div className="flex items-center gap-2.5 text-xs font-medium text-[#0E7471] dark:text-[#5EEAD4]">
          <MailCheck className="w-4 h-4 shrink-0" />
          <span>Demo code: 482916</span>
        </div>
        <button
          type="button"
          onClick={handleAutofill}
          className="text-xs font-semibold text-[#0E7471] dark:text-[#5EEAD4] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
        >
          Auto-fill
        </button>
      </div>

      <form onSubmit={handleVerify} className="space-y-5">
        {error && <FormErrorBanner message={error} />}

        <div className="grid grid-cols-6 gap-2 sm:gap-2.5">
          {digits.map((digit, i) => (
            <input
              key={i}
              ref={(el) => {
                inputsRef.current[i] = el;
              }}
              type="text"
              inputMode="numeric"
              maxLength={6}
              aria-label={`Verification digit ${i + 1}`}
              value={digit}
              onChange={(e) => handleDigitChange(i, e.target.value)}
              onKeyDown={(e) => handleKeyDown(i, e)}
              className={`h-13 sm:h-14 w-full text-center font-mono tabular-nums text-xl font-semibold rounded-2xl bg-[#F8FAFC] dark:bg-[#111827] border text-slate-900 dark:text-slate-50 focus:border-[#16A6A1] focus:outline-none transition-colors ${
                error
                  ? 'border-rose-400 dark:border-rose-500'
                  : digit
                  ? 'border-[#16A6A1]'
                  : 'border-slate-200 dark:border-[#273449]'
              }`}
            />
          ))}
        </div>

        <button
          type="submit"
          disabled={verifying}
          className="w-full min-h-[48px] px-5 py-3 rounded-2xl bg-[#16A6A1] hover:bg-[#128E8A] disabled:opacity-70 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          {verifying && <Loader2 className="w-4 h-4 animate-spin" />}
          {verifying ? 'Verifying…' : 'Verify & Continue'}
        </button>

        <div className="text-center text-xs text-slate-500 dark:text-slate-400">
          {cooldown > 0 ? (
            <span className="tabular-nums">Resend code in 00:{String(cooldown).padStart(2, '0')}</span>
          ) : (
            <button
              type="button"
              onClick={handleResend}
              className="font-semibold text-[#0E7471] dark:text-[#5EEAD4] hover:underline cursor-pointer"
            >
              Resend verification code
            </button>
          )}
          <p className="mt-2 text-[11px] text-slate-400 dark:text-slate-500">
            Enter <span className="font-mono">000000</span> to preview an invalid code error.
          </p>
        </div>
      </form>
    </AuthShell>
  );
}
