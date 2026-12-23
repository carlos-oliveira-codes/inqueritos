import React from 'react';
import { Check, Pin } from 'lucide-react';
import type { EvidenceDraft } from '../../types/session';
import { useEvidencePins } from './BoardContexts';

/** Botão discreto "Fixar no Quadro" (renderiza nada fora do contexto de caso). */
export const PinEvidenceButton: React.FC<{
  draft: EvidenceDraft;
  tone?: 'ink' | 'light';
  className?: string;
}> = ({ draft, tone = 'ink', className = '' }) => {
  const api = useEvidencePins();
  if (!api) return null;
  const pinned = api.isPinned(draft.sourceKey);
  const base =
    tone === 'ink'
      ? pinned
        ? 'border-steel bg-steel text-paper-sulfite'
        : 'border-ink/40 text-ink hover:border-stamp hover:text-stamp'
      : pinned
        ? 'border-steel-400 bg-steel text-paper-sulfite'
        : 'border-asphalt-600 text-parchment-200 hover:border-brass-400 hover:text-brass-300';
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        api.pin(draft);
      }}
      aria-pressed={pinned}
      className={`inline-flex cursor-pointer items-center gap-1.5 border px-2.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] transition ${base} ${className}`}
    >
      {pinned ? <Check className="h-3.5 w-3.5" /> : <Pin className="h-3.5 w-3.5" />}
      {pinned ? 'No Quadro' : 'Fixar no Quadro'}
    </button>
  );
};
