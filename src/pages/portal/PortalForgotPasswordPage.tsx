import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Check } from 'lucide-react';
import { SEO } from '@/components/SEO';
import { useAuth } from '@/contexts/AuthContext';
import { siteConfig } from '@/data/siteConfig';

export function PortalForgotPasswordPage() {
  const { sendPasswordReset } = useAuth();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    const res = await sendPasswordReset(email);
    setSubmitting(false);

    if (res.error) {
      setError(res.error);
    } else {
      setSent(true);
    }
  };

  return (
    <>
      <SEO
        title="Reset Portal Password — FRAMVIX Studio"
        description="Reset your FRAMVIX Studio client portal password."
        path="/portal/forgot-password"
      />

      <div className="flex min-h-screen flex-col items-center justify-center bg-void px-5 py-16">
        <Link to="/" className="mb-8">
          <img
            src={siteConfig.assets.logoHorizontal}
            alt="FRAMVIX Studio"
            className="h-9 w-auto object-contain"
          />
        </Link>

        <div className="w-full max-w-md border border-hairline bg-charcoal/70 p-7 sm:p-10">
          <span className="text-[11px] uppercase tracking-widest2 text-copper">
            Account Recovery
          </span>
          <h1 className="mt-3 font-serif text-3xl font-light text-ivory">Reset Password.</h1>
          <p className="mt-2 text-xs leading-relaxed text-muted">
            Enter your invited portal email address and we will send a secure password recovery
            link.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div>
              <label
                htmlFor="reset-email"
                className="block text-xs uppercase tracking-editorial text-ivory"
              >
                Email Address
              </label>
              <input
                id="reset-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-2 w-full border border-hairline bg-void px-4 py-3 text-sm text-ivory focus:border-copper focus:outline-none"
              />
            </div>

            {error && <p className="text-xs text-copper">{error}</p>}

            {sent && (
              <div className="flex items-start gap-2 border border-copper/50 bg-void p-4 text-xs text-ivory">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-copper" />
                <span>
                  If an invited account matches that email, a password reset link has been sent.
                </span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full border border-copper bg-copper px-6 py-3.5 text-xs font-medium uppercase tracking-editorial text-void hover:bg-copper-soft disabled:opacity-60"
            >
              {submitting ? 'Sending Reset Link...' : 'Send Reset Link'}
            </button>
          </form>

          <div className="mt-6 border-t border-hairline pt-4">
            <Link
              to="/portal/login"
              className="inline-flex items-center gap-2 text-xs uppercase tracking-editorial text-muted hover:text-ivory"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Return to Login</span>
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
