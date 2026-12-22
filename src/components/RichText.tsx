import React from 'react';

type Tone = 'dark' | 'ink' | 'highlight' | 'terminal';

interface RichTextProps {
  text: string;
  className?: string;
  tone?: Tone;
}

export function splitParagraphs(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

const STRONG_CLASS: Record<Tone, string> = {
  dark: 'font-semibold text-parchment-50',
  ink: 'font-bold text-ink',
  highlight: 'highlighter',
  terminal: 'font-semibold text-brass-300',
};

const EM_CLASS: Record<Tone, string> = {
  dark: 'italic text-brass-300',
  ink: 'italic',
  highlight: 'italic',
  terminal: 'italic text-steel-400',
};

/** Renderiza **negrito** e *itálico* de forma segura (sem HTML). */
export function renderInline(line: string, tone: Tone = 'dark'): React.ReactNode[] {
  const tokens: React.ReactNode[] = [];
  const regex = /(\*\*[^*]+\*\*|\*[^*]+\*)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  while ((match = regex.exec(line)) !== null) {
    if (match.index > lastIndex) {
      tokens.push(line.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith('**')) {
      tokens.push(
        <strong key={keyIdx++} className={STRONG_CLASS[tone]}>
          {token.slice(2, -2)}
        </strong>
      );
    } else {
      tokens.push(
        <em key={keyIdx++} className={EM_CLASS[tone]}>
          {token.slice(1, -1)}
        </em>
      );
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < line.length) {
    tokens.push(line.slice(lastIndex));
  }
  return tokens;
}

export const RichText: React.FC<RichTextProps> = ({ text, className = '', tone = 'dark' }) => (
  <div
    className={`space-y-4 font-editorial text-[1.06rem] leading-[1.8] ${
      tone === 'dark' ? 'text-parchment-100/95' : ''
    } ${className}`}
  >
    {splitParagraphs(text).map((paragraph, index) => (
      <p key={index} className="whitespace-pre-line">
        {renderInline(paragraph, tone)}
      </p>
    ))}
  </div>
);
