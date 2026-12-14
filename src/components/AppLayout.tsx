import { useState, useEffect, useRef } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Home, MessageCircle, Mic, Users, Palette, History, Brain, Compass, Activity,
  Lightbulb, FlaskConical, BookOpen, ShieldCheck, GraduationCap, HeartPulse, Bell,
  BarChart3, Plug, LifeBuoy, Languages, Lock, Settings, HelpCircle, LogOut, Menu, X,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { Backdrop } from '@/components/ui';

const NAV_GROUPS: { heading: string; items: { to: string; label: string; icon: typeof Home }[] }[] = [
  {
    heading: 'Companion',
    items: [
      { to: '/', label: 'Home', icon: Home },
      { to: '/chat', label: 'MITRA AI', icon: MessageCircle },
      { to: '/voice', label: 'Voice Conversation', icon: Mic },
      { to: '/characters', label: 'Character Selection', icon: Users },
      { to: '/style-studio', label: 'Style Studio', icon: Palette },
      { to: '/history', label: 'Conversation History', icon: History },
    ],
  },
  {
    heading: 'Personal support',
    items: [
      { to: '/memory', label: 'Personal Memory', icon: Brain },
      { to: '/problem-explorer', label: 'Problem Explorer', icon: Compass },
      { to: '/trace-p', label: 'TRACE-P', icon: Activity },
      { to: '/phl', label: 'Hypothesis Ledger', icon: Lightbulb },
      { to: '/sree', label: 'Scientific Reasoning & Evidence', icon: FlaskConical },
      { to: '/diary', label: 'Wellbeing Diary', icon: BookOpen },
      { to: '/social-practice', label: 'Social Confidence Practice', icon: MessageCircle },
      { to: '/learning', label: 'Adaptive Learning', icon: GraduationCap },
      { to: '/knowledge', label: 'Knowledge Library', icon: ShieldCheck },
      { to: '/mse', label: 'MITRA-MSE Education', icon: HeartPulse },
      { to: '/biopsychosocial', label: 'Biopsychosocial Workspace', icon: Activity },
      { to: '/reminders', label: 'Reminders and Goals', icon: Bell },
      { to: '/reports', label: 'Reports and Charts', icon: BarChart3 },
    ],
  },
  {
    heading: 'Trust and control',
    items: [
      { to: '/devices', label: 'Connected Services', icon: Plug },
      { to: '/emergency', label: 'MAER Emergency Centre', icon: LifeBuoy },
      { to: '/language', label: 'Language and Culture', icon: Languages },
      { to: '/privacy', label: 'Privacy and Security', icon: Lock },
      { to: '/settings', label: 'Settings', icon: Settings },
      { to: '/help', label: 'Help and Support', icon: HelpCircle },
    ],
  },
];

export default function AppLayout() {
  const { user, signOut, profile } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const skipRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    setOpen(false);
  }, [navigate]);

  return (
    <div className={`min-h-screen ${profile?.reduced_motion ? 'reduced-motion' : ''}`}>
      <Backdrop />
      <a
        ref={skipRef}
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-[var(--brand)] focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to main content
      </a>
      <div className="flex min-h-screen">
        {/* Sidebar */}
        <aside
          className={`fixed inset-y-0 left-0 z-40 w-72 overflow-y-auto border-r p-4 transition-transform lg:static lg:translate-x-0 ${
            open ? 'translate-x-0' : '-translate-x-full'
          }`}
          style={{ background: 'rgba(8,18,38,0.8)', borderColor: 'var(--line)', backdropFilter: 'blur(14px)' }}
          aria-label="Primary navigation"
        >
          <div className="mb-6 flex items-center justify-between px-2">
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--brand)] text-[var(--brand-ink)]" style={{ boxShadow: 'var(--glow)' }}>
                <Sparkles size={18} aria-hidden />
              </span>
              <div>
                <p className="text-sm font-bold leading-tight">CulturaMind</p>
                <p className="text-xs text-[var(--ink-soft)]">powered by MITRA AI</p>
              </div>
            </div>
            <button
              className="rounded-lg p-1.5 text-[var(--ink)] hover:bg-[rgba(55,224,245,0.08)] lg:hidden"
              onClick={() => setOpen(false)}
              aria-label="Close navigation menu"
            >
              <X size={18} />
            </button>
          </div>
          <nav className="space-y-5">
            {NAV_GROUPS.map((group) => (
              <div key={group.heading}>
                <p className="mb-1.5 px-2 text-xs font-semibold uppercase tracking-wider text-[var(--ink-soft)]">
                  {group.heading}
                </p>
                <ul className="space-y-0.5">
                  {group.items.map((item) => (
                    <li key={item.to}>
                      <NavLink
                        to={item.to}
                        end={item.to === '/'}
                        className={({ isActive }) =>
                          `flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors ${
                            isActive
                              ? 'glow-ring bg-[var(--brand-soft)] font-medium text-[var(--brand)]'
                              : 'text-[var(--ink)] hover:bg-[rgba(55,224,245,0.08)]'
                          }`
                        }
                      >
                        <item.icon size={16} aria-hidden />
                        {item.label}
                      </NavLink>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
          <div className="mt-6 border-t pt-4" style={{ borderColor: 'var(--line)' }}>
            <p className="px-2 text-xs text-[var(--ink-soft)]">{user?.email}</p>
            <button
              onClick={async () => { await signOut(); navigate('/signin'); }}
              className="mt-2 flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-sm text-[var(--ink)] hover:bg-[rgba(55,224,245,0.08)]"
            >
              <LogOut size={16} aria-hidden /> Sign out
            </button>
          </div>
        </aside>

        {/* Backdrop for mobile */}
        {open && (
          <div className="fixed inset-0 z-30 bg-black/40 lg:hidden" onClick={() => setOpen(false)} aria-hidden />
        )}

        {/* Main content */}
        <div className="flex min-w-0 flex-1 flex-col">
          <header
            className="sticky top-0 z-20 flex items-center justify-between border-b px-4 py-3 lg:hidden"
            style={{ background: 'rgba(8,18,38,0.85)', borderColor: 'var(--line)', backdropFilter: 'blur(14px)' }}
          >
            <button
              onClick={() => setOpen(true)}
              className="rounded-lg p-2 text-[var(--ink)] hover:bg-[rgba(55,224,245,0.08)]"
              aria-label="Open navigation menu"
            >
              <Menu size={20} />
            </button>
            <p className="text-sm font-bold">CulturaMind</p>
            <span className="w-8" aria-hidden />
          </header>
          <main id="main-content" className="mx-auto w-full max-w-5xl flex-1 p-4 sm:p-6">
            {profile && !profile.ai_disclosure_acknowledged && (
              <div className="mb-4 rounded-2xl border p-4 text-sm" style={{ borderColor: 'rgba(55,224,245,0.4)', background: 'rgba(55,224,245,0.08)' }}>
                <p className="font-semibold text-[var(--brand)]">MITRA and MIRA are AI companions.</p>
                <p className="mt-1 text-[var(--ink-soft)]">
                  They are fictional characters, not real people, and not a replacement for professional care.
                  You can acknowledge this in Settings.
                </p>
              </div>
            )}
            <Outlet />
          </main>
          <footer className="border-t px-4 py-4 text-center text-xs text-[var(--ink-soft)]" style={{ borderColor: 'var(--line)' }}>
            CulturaMind · MITRA and MIRA are fictional AI characters · Not a medical device · Not a substitute for professional care
          </footer>
        </div>
      </div>
    </div>
  );
}
