import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { BookMarked, Search, X } from 'lucide-react';
import {
  GLOSSARY_ENTRIES,
  type GlossaryEntry,
  segmentGlossaryText,
} from '../data/glossary';
import { splitParagraphs } from './RichText';

export type GlossaryTone = 'dark' | 'ink' | 'highlight' | 'terminal';

const FOUND_STORAGE_KEY = 'inqueritos:glossary-found';

function readFoundIds(): string[] {
  try {
    const raw = window.localStorage.getItem(FOUND_STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : [];
  } catch {
    return [];
  }
}

interface GlossaryContextValue {
  activeEntry: GlossaryEntry | null;
  openEntry: (entry: GlossaryEntry) => void;
  closeEntry: () => void;
  foundIds: string[];
  markFound: (id: string) => void;
  openSheet: () => void;
}

const GlossaryContext = createContext<GlossaryContextValue>({
  activeEntry: null,
  openEntry: () => {},
  closeEntry: () => {},
  foundIds: [],
  markFound: () => {},
  openSheet: () => {},
});

/** Acesso ao Glossário (ex.: botão "Glossário" do menu lateral/mobile). */
export function useGlossary(): Pick<GlossaryContextValue, 'openSheet' | 'foundIds'> {
  const { openSheet, foundIds } = useContext(GlossaryContext);
  return { openSheet, foundIds };
}

/**
 * Provedor global do Glossário Policial. Renderiza a nota de rodapé diegética
 * (z-[60]) e a Ficha do Glossário com todos os termos (consulta livre).
 */
export const GlossaryProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [activeEntry, setActiveEntry] = useState<GlossaryEntry | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [foundIds, setFoundIds] = useState<string[]>(() => readFoundIds());
  const [query, setQuery] = useState('');

  const openEntry = useCallback((entry: GlossaryEntry) => {
    setActiveEntry((prev) => (prev?.id === entry.id ? null : entry));
  }, []);

  const closeEntry = useCallback(() => setActiveEntry(null), []);

  const markFound = useCallback((id: string) => {
    setFoundIds((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      try {
        window.localStorage.setItem(FOUND_STORAGE_KEY, JSON.stringify(next));
      } catch {
        /* armazenamento indisponível: segue só em memória */
      }
      return next;
    });
  }, []);

  const openSheet = useCallback(() => {
    setActiveEntry(null);
    setSheetOpen(true);
  }, []);
  const closeSheet = useCallback(() => setSheetOpen(false), []);

  useEffect(() => {
    if (!activeEntry && !sheetOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (activeEntry) closeEntry();
      else closeSheet();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeEntry, sheetOpen, closeEntry, closeSheet]);

  const sheetEntries = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...GLOSSARY_ENTRIES]
      .filter(
        (e) =>
          !q ||
          e.term.toLowerCase().includes(q) ||
          e.definition.toLowerCase().includes(q)
      )
      .sort((a, b) => {
        const fa = foundIds.includes(a.id) ? 0 : 1;
        const fb = foundIds.includes(b.id) ? 0 : 1;
        return fa - fb || a.term.localeCompare(b.term, 'pt-BR');
      });
  }, [query, foundIds]);

  return (
    <GlossaryContext.Provider
      value={{ activeEntry, openEntry, closeEntry, foundIds, markFound, openSheet }}
    >
      {children}

      {sheetOpen && (
        <div
          className="fixed inset-0 z-[70] flex items-end justify-center bg-asphalt-950/80 sm:items-center sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Ficha do Glossário Policial"
          onClick={closeSheet}
        >
          <div
            className="paper paper-kraft flex max-h-[88dvh] w-full max-w-xl flex-col border-2 border-ink shadow-[0_18px_40px_-8px_rgba(0,0,0,0.95)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b-2 border-ink/40 px-4 py-3">
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-ink-soft">
                  Consulta livre · {foundIds.length}/{GLOSSARY_ENTRIES.length} termos encontrados
                </p>
                <h2 className="font-display text-xl font-bold uppercase tracking-wide text-ink">
                  Ficha do Glossário Policial
                </h2>
              </div>
              <button
                type="button"
                onClick={closeSheet}
                className="cursor-pointer border border-ink/40 bg-paper-sulfite/70 p-1 text-ink hover:border-ink"
                aria-label="Fechar glossário"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="border-b border-ink/25 px-4 py-2.5">
              <label className="flex items-center gap-2 border border-ink/40 bg-paper-sulfite/80 px-2.5 py-1.5">
                <Search className="h-3.5 w-3.5 text-ink-soft" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Buscar termo…"
                  className="w-full bg-transparent font-mono text-xs text-ink outline-none placeholder:text-ink-soft/70"
                />
              </label>
            </div>

            <ul className="divide-y divide-ink/20 overflow-y-auto px-4 pb-3">
              {sheetEntries.map((entry) => {
                const found = foundIds.includes(entry.id);
                return (
                  <li key={entry.id} className="py-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-display text-base font-bold uppercase tracking-wide text-ink">
                        {entry.term}
                      </span>
                      <span className="border border-ink/40 px-1.5 py-px font-mono text-[9px] uppercase tracking-[0.12em] text-ink-soft">
                        {entry.category}
                      </span>
                      <span
                        className={`font-mono text-[9px] font-semibold uppercase tracking-[0.12em] ${
                          found ? 'text-stamp' : 'text-ink-soft/70'
                        }`}
                      >
                        {found ? '● Encontrado nos autos' : '○ Disponível'}
                      </span>
                    </div>
                    <p className="mt-1 text-sm leading-relaxed text-ink">{entry.definition}</p>
                  </li>
                );
              })}
              {sheetEntries.length === 0 && (
                <li className="py-6 text-center font-mono text-xs uppercase tracking-[0.14em] text-ink-soft">
                  Nenhum termo corresponde à busca.
                </li>
              )}
            </ul>
          </div>
        </div>
      )}

      {activeEntry && !sheetOpen && (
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
  const { activeEntry, openEntry, markFound } = useContext(GlossaryContext);
  useEffect(() => {
    markFound(entry.id);
  }, [entry.id, markFound]);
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
      className={`inline cursor-pointer underline decoration-dotted decoration-2 underline-offset-[5px] transition-colors focus:outline-none ${TERM_BUTTON_CLASS[tone]} ${
        isOpen ? 'bg-tape/35' : ''
      }`}
    >
      <span>{text}</span>
      <sup
        aria-hidden="true"
        className={`ml-0.5 inline-flex h-[16px] w-[16px] -translate-y-0.5 items-center justify-center border font-mono text-[10px] font-bold leading-none ${BADGE_CLASS[tone]}`}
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
