import { type ReactNode } from 'react';

export function Card({ children, className = '', glow = false }: { children: ReactNode; className?: string; glow?: boolean }) {
  return (
    <div
      className={`rounded-2xl border p-5 shadow-lg shadow-black/30 backdrop-blur-md ${
        glow ? 'glow-ring' : ''
      } ${className}`}
      style={{ background: 'var(--surface)', borderColor: 'var(--line)' }}
    >
      {children}
    </div>
  );
}

export function Badge({ children, tone = 'neutral' }: { children: ReactNode; tone?: 'neutral' | 'brand' | 'danger' | 'warn' }) {
  const tones: Record<string, string> = {
    neutral: 'bg-[var(--blue-soft)] text-[var(--ice)] border border-[var(--line)]',
    brand: 'bg-[rgba(55,224,245,0.15)] text-[var(--brand)] border border-[rgba(55,224,245,0.35)]',
    danger: 'bg-[rgba(255,122,112,0.15)] text-[var(--danger)] border border-[rgba(255,122,112,0.35)]',
    warn: 'bg-[rgba(255,206,107,0.14)] text-[var(--warn)] border border-[rgba(255,206,107,0.35)]',
  };
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${tones[tone]}`}>
      {children}
    </span>
  );
}

export function Button({
  children, onClick, variant = 'primary', type = 'button', disabled, className = '',
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  type?: 'button' | 'submit';
  disabled?: boolean;
  className?: string;
}) {
  const base =
    'inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand)] disabled:opacity-50 disabled:cursor-not-allowed';
  const variants: Record<string, string> = {
    primary:
      'bg-[var(--brand)] text-[var(--brand-ink)] hover:shadow-[0_0_20px_rgba(55,224,245,0.4)] hover:brightness-110 active:scale-[0.98]',
    secondary:
      'border border-[var(--silver)] bg-[rgba(255,255,255,0.04)] text-[var(--ink)] hover:border-[var(--brand)] hover:bg-[rgba(55,224,245,0.08)] active:scale-[0.98]',
    danger: 'bg-[var(--danger)] text-[#2b0503] hover:brightness-110 active:scale-[0.98]',
    ghost: 'text-[var(--ink)] hover:bg-[rgba(55,224,245,0.08)]',
  };
  return (
    <button type={type} onClick={onClick} disabled={disabled} className={`${base} ${variants[variant]} ${className}`}>
      {children}
    </button>
  );
}

export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`w-full rounded-xl border border-[var(--line)] bg-[rgba(5,11,24,0.6)] px-3.5 py-2.5 text-sm text-[var(--ink)] outline-none placeholder:text-[var(--ink-soft)] transition-colors focus:border-[var(--brand)] focus:shadow-[0_0_0_3px_rgba(55,224,245,0.15)] ${props.className ?? ''}`}
    />
  );
}

export function Textarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={`w-full rounded-xl border border-[var(--line)] bg-[rgba(5,11,24,0.6)] px-3.5 py-2.5 text-sm text-[var(--ink)] outline-none placeholder:text-[var(--ink-soft)] transition-colors focus:border-[var(--brand)] focus:shadow-[0_0_0_3px_rgba(55,224,245,0.15)] ${props.className ?? ''}`}
    />
  );
}

export function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className={`w-full rounded-xl border border-[var(--line)] bg-[rgba(5,11,24,0.85)] px-3 py-2.5 text-sm text-[var(--ink)] outline-none focus:border-[var(--brand)] ${props.className ?? ''}`}
    />
  );
}

export function Label({ children }: { children: ReactNode }) {
  return <label className="mb-1.5 block text-sm font-medium text-[var(--ice)]">{children}</label>;
}

export function EmptyState({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="rounded-2xl border border-dashed p-8 text-center" style={{ borderColor: 'var(--silver)' }}>
      <p className="font-medium text-[var(--ink)]">{title}</p>
      {hint && <p className="mt-1 text-sm text-[var(--ink-soft)]">{hint}</p>}
    </div>
  );
}

export function ErrorState({ message }: { message: string }) {
  return (
    <div
      role="alert"
      className="rounded-2xl border p-4 text-sm"
      style={{ borderColor: 'rgba(255,122,112,0.45)', background: 'rgba(255,122,112,0.1)', color: '#ffc9c4' }}
    >
      {message}
    </div>
  );
}

export function UnavailableNotice({ feature, reason }: { feature: string; reason: string }) {
  return (
    <div
      className="rounded-2xl border p-4 text-sm"
      style={{ borderColor: 'rgba(255,206,107,0.4)', background: 'rgba(255,206,107,0.08)', color: '#ffe7b3' }}
    >
      <p className="font-semibold">{feature} — unavailable</p>
      <p className="mt-1">{reason}</p>
    </div>
  );
}

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
      <div>
        <h1 className="bg-gradient-to-r from-[var(--ice)] via-[var(--brand)] to-[var(--ice)] bg-clip-text text-2xl font-bold tracking-tight text-transparent">
          {title}
        </h1>
        {subtitle && <p className="mt-1 max-w-2xl text-sm text-[var(--ink-soft)]">{subtitle}</p>}
      </div>
      {actions}
    </div>
  );
}

export function Spinner({ label = 'Loading' }: { label?: string }) {
  return (
    <div className="flex items-center gap-3 p-6 text-sm text-[var(--ink-soft)]" role="status">
      <span className="holo-bar h-1.5 w-28 rounded-full bg-[rgba(55,224,245,0.15)]" aria-hidden />
      {label}…
    </div>
  );
}

export function Backdrop() {
  return <div className="mitra-backdrop" aria-hidden />;
}
