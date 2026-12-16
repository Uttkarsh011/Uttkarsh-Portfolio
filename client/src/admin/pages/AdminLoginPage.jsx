import { useEffect, useState } from 'react';
import { ArrowLeft, Eye, EyeOff, Loader2, Lock, LogIn } from 'lucide-react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import GlassCard from '../../components/common/GlassCard';
import LoadingIndicator from '../../components/common/LoadingIndicator';
import PageContainer from '../../components/common/PageContainer';
import PrimaryButton from '../../components/common/PrimaryButton';
import SecondaryButton from '../../components/common/SecondaryButton';
import SectionHeading from '../../components/common/SectionHeading';
import { useAdminAuth } from '../hooks/useAdminAuth';
import { useAdminNoIndex } from '../hooks/useAdminUi';

const MAX_ATTEMPTS = 3;
const COOLDOWN_SECONDS = 30;

/**
 * Lazy-loaded admin sign-in page (/admin/login) with Supabase Auth,
 * password visibility toggle, client-side throttle, and generic error messages.
 */
export default function AdminLoginPage() {
  useAdminNoIndex();
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAdmin, loading, error: sessionError, signIn } = useAdminAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [cooldownLeft, setCooldownLeft] = useState(0);

  useEffect(() => {
    if (cooldownLeft <= 0) return undefined;
    const timer = window.setInterval(() => {
      setCooldownLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldownLeft]);

  if (loading) {
    return (
      <section aria-label="Loading admin login" className="py-16 sm:py-24">
        <PageContainer size="narrow">
          <GlassCard hoverable={false} className="flex justify-center py-10">
            <LoadingIndicator size="md" label="Checking admin session" />
          </GlassCard>
        </PageContainer>
      </section>
    );
  }

  if (user && isAdmin) {
    const redirectTo =
      location.state?.from && location.state.from.startsWith('/admin')
        ? location.state.from
        : '/admin';
    return <Navigate to={redirectTo} replace />;
  }

  const displayedError = formError || sessionError || location.state?.authError || '';

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (cooldownLeft > 0 || submitting) return;

    setFormError('');
    if (!email.trim() || !password) {
      setFormError('Please enter both your email and password.');
      return;
    }

    setSubmitting(true);
    try {
      await signIn(email, password);
      setFailedAttempts(0);
      const redirectTo =
        location.state?.from && location.state.from.startsWith('/admin')
          ? location.state.from
          : '/admin';
      navigate(redirectTo, { replace: true });
    } catch (error) {
      const nextAttempts = failedAttempts + 1;
      setFailedAttempts(nextAttempts);

      if (error?.message?.startsWith('Missing required environment variable:')) {
        setFormError(error.message);
      } else if (nextAttempts >= MAX_ATTEMPTS) {
        setCooldownLeft(COOLDOWN_SECONDS);
        setFormError(`Too many failed attempts. Please wait ${COOLDOWN_SECONDS} seconds.`);
      } else {
        setFormError('Invalid email or password');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section aria-labelledby="admin-login-heading" className="py-16 sm:py-24">
      <PageContainer size="narrow">
        <div className="mx-auto max-w-md space-y-6">
          <div>
            <SecondaryButton to="/" size="sm" icon={ArrowLeft} iconPosition="left">
              Back to Portfolio
            </SecondaryButton>
          </div>

          <GlassCard hoverable={false} className="space-y-6">
            <div className="space-y-4">
              <div className="flex size-11 items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-border-accent)] bg-[var(--color-accent-soft)] text-[var(--color-accent)]">
                <Lock className="size-5" aria-hidden="true" />
              </div>

              <SectionHeading
                as="h1"
                headingId="admin-login-heading"
                eyebrow="Admin Access"
                title="Sign In"
                description="Sign in with your Supabase admin credentials."
              />
            </div>

            {displayedError ? (
              <div
                role="alert"
                className="rounded-[var(--radius-md)] border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300"
              >
                {displayedError}
                {cooldownLeft > 0 ? ` (${cooldownLeft}s remaining)` : ''}
              </div>
            ) : null}

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div className="space-y-1.5">
                <label
                  htmlFor="admin-email"
                  className="block font-mono text-xs tracking-wider text-[var(--color-text-secondary)] uppercase"
                >
                  Email
                </label>
                <input
                  id="admin-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  disabled={submitting || cooldownLeft > 0}
                  placeholder="admin@example.com"
                  className="w-full rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-secondary)] px-3.5 py-2.5 text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-secondary)]/60 focus:border-[var(--color-border-accent)] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="admin-password"
                  className="block font-mono text-xs tracking-wider text-[var(--color-text-secondary)] uppercase"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="admin-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    disabled={submitting || cooldownLeft > 0}
                    placeholder="••••••••"
                    className="w-full rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-secondary)] py-2.5 pr-11 pl-3.5 text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-secondary)]/60 focus:border-[var(--color-border-accent)] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-[var(--radius-sm)] p-1 text-[var(--color-text-secondary)] hover:text-[var(--color-accent)]"
                  >
                    {showPassword ? (
                      <EyeOff className="size-4" aria-hidden="true" />
                    ) : (
                      <Eye className="size-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              <div className="pt-2">
                <PrimaryButton
                  type="submit"
                  disabled={submitting || cooldownLeft > 0}
                  icon={submitting ? Loader2 : LogIn}
                  iconPosition="left"
                  className="w-full justify-center"
                >
                  {submitting
                    ? 'Signing In...'
                    : cooldownLeft > 0
                      ? `Wait ${cooldownLeft}s`
                      : 'Sign In'}
                </PrimaryButton>
              </div>
            </form>
          </GlassCard>
        </div>
      </PageContainer>
    </section>
  );
}
