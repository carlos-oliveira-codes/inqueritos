import React from 'react';
import { Lock } from 'lucide-react';

interface RestrictedSealProps {
  /** Texto completo, ex.: "ACESSO RESTRITO — APENAS POLICIAL DE CAMPO". */
  label: string;
  /** `dark` para a mesa escura (terminal); `paper` para fichas de papel. */
  tone?: 'dark' | 'paper';
  className?: string;
}

/** Selo diegético de acesso restrito por função (Força-Tarefa). */
export const RestrictedSeal: React.FC<RestrictedSealProps> = ({
  label,
  tone = 'dark',
  className = '',
}) => (
  <span
    className={`inline-flex items-center gap-1 border-2 px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase leading-tight tracking-[0.1em] ${
      tone === 'dark'
        ? 'border-crimson-500/80 bg-crimson-500/10 text-crimson-400'
        : 'border-stamp text-stamp'
    } ${className}`}
    role="note"
  >
    <Lock className="h-3 w-3 shrink-0" />
    {label}
  </span>
);
