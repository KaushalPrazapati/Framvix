import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { SEO } from '@/components/SEO';
import { useAuth } from '@/contexts/AuthContext';
import { siteConfig } from '@/data/siteConfig';

export function PortalLoginPage() {
  const { user, role, isConfigured, signIn } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (user && role === 'CLIENT') {
    return <Navigate to="/portal/dashboard" replace />;
  }
  if (user && (role === 'ADMIN' || role === 'STAFF')) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    const res = await signIn(email, password);
    setSubmitting(false);

    if (res.error) {
      setError(res.error);
      return;
    }

    if (res.role === 'CLIENT') {
      navigate('/portal/dashboard', { replace: true });
    } else if (res.role === 'ADMIN' || res.role === 'STAFF') {
      navigate('/admin/dashboard', { replace: true });
    } else {
      setError('No active client role assigned to this account.');
    }
  };

  return (
    <>
      <SEO
        title="Client Portal Login — FRAMVIX Studio"
        description="Sign in to access your private FRAMVIX Studio wedding galleries, albums, films, and event timeline."
        path="/portal/login"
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
          <div className="flex items-center gap-2 text-[11px] uppercase tracking-widest2 text-copper">
            <Lock className="h-3.5 w-3.5" />
            <span>Private Client Portal</span>
          </div>

          <h1 className="mt-3 font-serif text-3xl font-light text-ivory sm:text-4xl">
            Welcome Back.
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-muted">
            Access your private wedding galleries, films, and downloads. Client accounts are
            issued exclusively by studio invitation—public sign-ups are disabled for your privacy.
          </p>

          {!isConfigured && (
            <div className="mt-5 border border-copper/40 bg-void p-4 text-xs text-muted">
              Supabase authentication keys are not configured in this environment yet.
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div>
              <label
                htmlFor="portal-email"
                className="block text-xs uppercase tracking-editorial text-ivory"
              >
                Email Address
              </label>
              <input
                id="portal-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="couple@example.com"
                className="mt-2 w-full border border-hairline bg-void px-4 py-3 text-sm text-ivory focus:border-copper focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="portal-password"
                className="block text-xs uppercase tracking-editorial text-ivory"
              >
                Password
              </label>
              <input
                id="portal-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-2 w-full border border-hairline bg-void px-4 py-3 text-sm text-ivory focus:border-copper focus:outline-none"
              />
            </div>

            {error && <p className="text-xs text-copper">{error}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="w-full border border-copper bg-copper px-6 py-3.5 text-xs font-medium uppercase tracking-editorial text-void hover:bg-copper-soft disabled:opacity-60"
            >
              {submitting ? 'Signing In...' : 'Enter Client Portal'}
            </button>
          </form>

          <div className="mt-6 flex items-center justify-between border-t border-hairline pt-5 text-xs text-muted">
            <Link to="/portal/forgot-password" className="text-copper hover:text-ivory">
              Forgot Password?
            </Link>
            <Link to="/" className="hover:text-ivory">
              Back to Website
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
