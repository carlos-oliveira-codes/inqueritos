import React from 'react';

/** Filtros SVG compartilhados (aspereza de carimbo). Renderizar uma vez no app. */
export const SvgDefs: React.FC = () => (
  <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
    <defs>
      <filter id="stamp-rough" x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed="3" result="noise" />
        <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.6" />
      </filter>
    </defs>
  </svg>
);

/** Clipe de papel sutil (decorativo). */
export const Paperclip: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 24 64"
    className={`pointer-events-none h-14 w-5 ${className}`}
    fill="none"
    stroke="#6b6e75"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M17 18v32a7 7 0 0 1-14 0V12a5 5 0 0 1 10 0v34a3 3 0 0 1-6 0V20" />
  </svg>
);

interface PaperProps {
  variant?: 'sulfite' | 'kraft';
  ruled?: boolean;
  clip?: boolean;
  tilt?: boolean;
  className?: string;
  children: React.ReactNode;
}

/** Folha de papel física sobre a mesa. */
export const Paper: React.FC<PaperProps> = ({
  variant = 'sulfite',
  ruled = false,
  clip = false,
  tilt = false,
  className = '',
  children,
}) => (
  <div
    className={`paper ${variant === 'kraft' ? 'paper-kraft' : ''} ${ruled ? 'paper-ruled' : ''} ${className}`}
    style={tilt ? { transform: 'rotate(-0.3deg)' } : undefined}
  >
    {clip && <Paperclip className="absolute -top-3 left-6 z-10" />}
    {children}
  </div>
);

interface StampProps {
  children: React.ReactNode;
  tone?: 'red' | 'steel';
  className?: string;
  rotate?: number;
}

export const Stamp: React.FC<StampProps> = ({
  children,
  tone = 'red',
  className = '',
  rotate = -5,
}) => (
  <span
    className={`stamp ${tone === 'steel' ? 'stamp-steel' : ''} ${className}`}
    style={{ transform: `rotate(${rotate}deg)` }}
  >
    {children}
  </span>
);

/** Campo de formulário: rótulo técnico + valor em caixa. */
export const FormField: React.FC<{
  label: string;
  value: React.ReactNode;
  mono?: boolean;
  className?: string;
}> = ({ label, value, mono = false, className = '' }) => (
  <div className={`border border-paper-rule bg-paper-sulfite/40 px-2.5 py-1.5 ${className}`}>
    <p className="form-label">{label}</p>
    <p className={`mt-0.5 text-[0.95rem] font-medium leading-snug text-ink ${mono ? 'font-mono text-sm' : ''}`}>
      {value}
    </p>
  </div>
);
