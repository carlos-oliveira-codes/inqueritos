import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { BookMarked, X } from 'lucide-react';
import {
  type GlossaryEntry,
  segmentGlossaryText,
} from '../data/glossary';
import { splitParagraphs } from './RichText';

export type GlossaryTone = 'dark' | 'ink' | 'highlight' | 'terminal';

interface GlossaryContextValue {
  activeEntry: GlossaryEntry | null;
  openEntry: (entry: GlossaryEntry) => void;
  closeEntry: () => void;
}

const GlossaryContext = createContext<GlossaryContextValue>({
  activeEntry: null,
  openEntry: () => {},
  closeEntry: () => {},
});

/**
 * Provedor global do Glossário Policial. Renderiza a nota de rodapé diegética
 * acima de documentos e modais (z-[60]), sem interferir na rolagem do texto.
 */
export const GlossaryProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [activeEntry, setActiveEntry] = useState<GlossaryEntry | null>(null);

  const openEntry = useCallback((entry: GlossaryEntry) => {
    setActiveEntry((prev) => (prev?.id === entry.id ? null : entry));
  }, []);

  const closeEntry = useCallback(() => setActiveEntry(null), []);

  useEffect(() => {
    if (!activeEntry) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeEntry();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeEntry, closeEntry]);

  return (
    <GlossaryContext.Provider value={{ activeEntry, openEntry, closeEntry }}>
      {children}

      {activeEntry && (
        <div
          className="fixed inset-x-3 bottom-20 z-[60] mx-auto max-w-md sm:inset-x-auto sm:bottom-6 sm:right-6 md:bottom-6"
          role="dialog"
          aria-modal="false"
          aria-label={`Definição de ${activeEntry.term}`}
        >
          <div className="paper paper-kraft border-2 border-ink px-4 py-3.5 shadow-[0_14px_28px_-8px_rgba(0,0,0,0.92)]">
            <div className="flex items-start justify-between gap-3 border-b border-ink/30 pb-2">
              <div className="flex items-center gap-2">
                <BookMarked className="h-3.5 w-3.5 shrink-0 text-stamp" />
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-soft">
                  Glossário Policial · {activeEntry.category}
                </span>
              </div>
              <button
                type="button"
                onClick={closeEntry}
                className="cursor-pointer border border-ink/35 bg-paper-sulfite/70 p-0.5 text-ink transition hover:border-ink hover:bg-paper-sulfite"
                aria-label="Fechar nota do glossário"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <p className="mt-2 font-display text-lg font-bold uppercase tracking-wide text-ink">
              {activeEntry.term}
            </p>
            <p className="mt-1 text-sm leading-relaxed text-ink">
              {activeEntry.definition}
            </p>
          </div>
        </div>
      )}
    </GlossaryContext.Provider>
  );
};

const STRONG_CLASS: Record<GlossaryTone, string> = {
  dark: 'font-semibold text-parchment-50',
  ink: 'font-bold text-ink',
  highlight: 'highlighter',
  terminal: 'font-semibold text-brass-300',
};

const EM_CLASS: Record<GlossaryTone, string> = {
  dark: 'italic text-brass-300',
  ink: 'italic',
  highlight: 'italic',
  terminal: 'italic text-steel-400',
};

const TERM_BUTTON_CLASS: Record<GlossaryTone, string> = {
  dark: 'decoration-brass-400/80 hover:text-brass-300',
  ink: 'decoration-stamp/75 hover:bg-tape/25',
  highlight: 'decoration-stamp/80 hover:bg-tape/30',
  terminal: 'decoration-steel-400 hover:text-brass-300',
};

const BADGE_CLASS: Record<GlossaryTone, string> = {
  dark: 'border-brass-400/60 text-brass-300',
  ink: 'border-stamp/60 text-stamp',
  highlight: 'border-stamp/70 text-stamp',
  terminal: 'border-steel-400/70 text-steel-400',
};

interface GlossaryTokenButtonProps {
  text: string;
  entry: GlossaryEntry;
  tone: GlossaryTone;
}

const GlossaryTokenButton: React.FC<GlossaryTokenButtonProps> = ({
  text,
  entry,
  tone,
}) => {
  const { activeEntry, openEntry } = useContext(GlossaryContext);
  const isOpen = activeEntry?.id === entry.id;

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        openEntry(entry);
      }}
      aria-expanded={isOpen}
      title={`Glossário: ${entry.term} — clique para ver a definição`}
      className={`inline cursor-pointer underline decoration-dotted decoration-[1.5px] underline-offset-4 transition-colors focus:outline-none ${TERM_BUTTON_CLASS[tone]} ${
        isOpen ? 'bg-tape/35' : ''
      }`}
    >
      <span>{text}</span>
      <sup
        aria-hidden="true"
        className={`ml-0.5 inline-flex h-[13px] w-[13px] -translate-y-0.5 items-center justify-center border font-mono text-[8px] font-bold leading-none ${BADGE_CLASS[tone]}`}
      >
        ?
      </sup>
    </button>
  );
};

function renderTextWithGlossary(
  plainText: string,
  tone: GlossaryTone,
  seenIds: Set<string>,
  keyPrefix: string
): React.ReactNode[] {
  const segments = segmentGlossaryText(plainText, seenIds);
  return segments.map((seg, idx) =>
    seg.entry ? (
      <GlossaryTokenButton
        key={`${keyPrefix}-g-${idx}`}
        text={seg.text}
        entry={seg.entry}
        tone={tone}
      />
    ) : (
      <React.Fragment key={`${keyPrefix}-t-${idx}`}>{seg.text}</React.Fragment>
    )
  );
}

interface GlossaryInlineProps {
  text: string;
  tone?: GlossaryTone;
  seenIds: Set<string>;
}

/**
 * Renderiza uma linha/parágrafo com Markdown simples (**negrito**, *itálico*)
 * e marcação interativa na primeira aparição de cada termo do glossário em `seenIds`.
 */
export const GlossaryInline: React.FC<GlossaryInlineProps> = ({
  text,
  tone = 'ink',
  seenIds,
}) => {
  const nodes: React.ReactNode[] = [];
  const regex = /(\*\*[^*]+\*\*|\*[^*]+\*)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(
        ...renderTextWithGlossary(
          text.slice(lastIndex, match.index),
          tone,
          seenIds,
          `p-${keyIdx++}`
        )
      );
    }

    const token = match[0];
    if (token.startsWith('**')) {
      const inner = token.slice(2, -2);
      nodes.push(
        <strong key={`s-${keyIdx++}`} className={STRONG_CLASS[tone]}>
          {renderTextWithGlossary(inner, tone, seenIds, `sb-${keyIdx}`)}
        </strong>
      );
    } else {
      const inner = token.slice(1, -1);
      nodes.push(
        <em key={`e-${keyIdx++}`} className={EM_CLASS[tone]}>
          {renderTextWithGlossary(inner, tone, seenIds, `em-${keyIdx}`)}
        </em>
      );
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(
      ...renderTextWithGlossary(
        text.slice(lastIndex),
        tone,
        seenIds,
        `tail-${keyIdx++}`
      )
    );
  }

  return <>{nodes}</>;
};

interface GlossaryTextProps {
  text: string;
  tone?: GlossaryTone;
  className?: string;
}

/**
 * Componente multi-parágrafo que destaca automaticamente a primeira aparição
 * de cada termo policial no documento.
 */
export const GlossaryText: React.FC<GlossaryTextProps> = ({
  text,
  tone = 'ink',
  className = '',
}) => {
  const seenIds = new Set<string>();
  const paragraphs = splitParagraphs(text);

  return (
    <div
      className={`space-y-4 font-editorial text-[1.04rem] leading-[1.82] ${
        tone === 'dark' ? 'text-parchment-100/95' : ''
      } ${className}`}
    >
      {paragraphs.map((paragraph, index) => (
        <p key={index} className="whitespace-pre-line">
          <GlossaryInline text={paragraph} tone={tone} seenIds={seenIds} />
        </p>
      ))}
    </div>
  );
};
