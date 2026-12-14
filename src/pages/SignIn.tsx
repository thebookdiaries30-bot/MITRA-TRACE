import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button, Card, Input, Label, ErrorState, Backdrop } from '@/components/ui';
import { Sparkles } from 'lucide-react';

export default function SignIn() {
  const { signIn, signUp } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      if (mode === 'signin') await signIn(email, password);
      else await signUp(email, password);
      navigate('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center p-4">
      <Backdrop />
      <Card className="w-full max-w-md" glow>
        <div className="mb-6 flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--brand)] text-[var(--brand-ink)]" style={{ boxShadow: 'var(--glow)' }}>
            <Sparkles size={20} aria-hidden />
          </span>
          <div>
            <h1 className="text-lg font-bold">CulturaMind</h1>
            <p className="text-xs text-[var(--ink-soft)]">powered by MITRA AI</p>
          </div>
        </div>

        <div className="mb-4 rounded-xl border border-[rgba(55,224,245,0.3)] bg-[rgba(55,224,245,0.08)] p-3 text-xs text-[var(--ice)]">
          MITRA and MIRA are fictional AI companions, not real people or medical professionals.
        </div>

        <h2 className="mb-4 text-xl font-bold">{mode === 'signin' ? 'Sign in' : 'Create account'}</h2>
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <Label>Email</Label>
            <Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
          </div>
          <div>
            <Label>Password</Label>
            <Input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
            />
          </div>
          {error && <ErrorState message={error} />}
          <Button type="submit" disabled={busy} className="w-full">
            {busy ? 'Please wait…' : mode === 'signin' ? 'Sign in' : 'Create account'}
          </Button>
        </form>
        <p className="mt-4 text-sm text-[var(--ink-soft)]">
          {mode === 'signin' ? (
            <>New here?{' '}
              <button className="font-medium text-[var(--brand)] hover:underline" onClick={() => setMode('signup')}>
                Create an account
              </button>
            </>
          ) : (
            <>Already registered?{' '}
              <button className="font-medium text-[var(--brand)] hover:underline" onClick={() => setMode('signin')}>
                Sign in
              </button>
            </>
          )}
        </p>
        <p className="mt-2 text-xs text-[var(--ink-soft)]">
          By continuing you acknowledge that this application organises information and reflection only. It is not a
          diagnostic or treatment tool.
        </p>
        <p className="mt-4 text-center text-xs">
          <Link to="/help" className="text-[var(--ink-soft)] hover:underline">Help and support</Link>
        </p>
      </Card>
    </div>
  );
}
