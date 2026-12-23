import React from 'react';
import { FormField, Paper, Stamp } from '../paper';
import { splitParagraphs } from '../RichText';
import { GlossaryInline } from '../GlossaryText';
import { buildProtocol, pad2, type DocumentProps } from './docUtils';

/** Transcrição oficial de oitiva: protocolo, linhas numeradas e carimbo ANEXADO AOS AUTOS. */
export const DepoimentoDoc: React.FC<DocumentProps> = ({ location, meta, visitNumber }) => {
  const paragraphs = splitParagraphs(location.content);
  const seenGlossary = new Set<string>();

  return (
    <Paper clip className="px-5 pb-8 pt-9 sm:px-9">
      <header className="flex items-start justify-between gap-4 border-b-2 border-ink pb-3">
        <div>
          <p className="form-label">Polícia Metropolitana · Distrito {location.district}</p>
          <h3 className="mt-1 font-display text-2xl font-semibold uppercase tracking-wide text-ink sm:text-3xl">
            Termo de Depoimento
          </h3>
        </div>
        <p className="shrink-0 pt-1 text-right font-mono text-[11px] leading-tight text-ink-soft">
          {buildProtocol(meta, location)}
          {visitNumber !== null && <span className="block">FL. {pad2(visitNumber)}</span>}
        </p>
      </header>

      <div className="mt-4 grid gap-2 sm:grid-cols-3">
        <FormField label="Data" value={meta.displayDate} />
        <FormField label="Local da oitiva" value={location.name} className="sm:col-span-2" />
        <FormField label="Endereço" value={location.addressCode} mono />
        <FormField label="Distrito" value={location.district} mono />
        <FormField label="Município" value={meta.city} />
      </div>

      <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.18em] text-ink-soft">
        Transcrição das declarações
      </p>

      <ol className="mt-2 border-l-2 border-stamp/70">
        {paragraphs.map((paragraph, index) => (
          <li key={index} className="grid grid-cols-[2.75rem_1fr] gap-1 py-2">
            <span className="select-none pl-2 pt-[0.15rem] font-mono text-xs text-ink-soft/80">
              {pad2(index + 1)}
            </span>
            <p className="whitespace-pre-line font-mono text-[0.95rem] leading-[1.85] text-ink">
              <GlossaryInline text={paragraph} tone="ink" seenIds={seenGlossary} />
            </p>
          </li>
        ))}
      </ol>

      <footer className="mt-8 grid items-end gap-6 sm:grid-cols-[1fr_1fr_auto]">
        <div>
          <div className="h-8 border-b border-ink" />
          <p className="form-label mt-1">Declarante</p>
        </div>
        <div>
          <div className="h-8 border-b border-ink" />
          <p className="form-label mt-1">Escrivão de polícia</p>
        </div>
        <div className="flex justify-end pr-2">
          <Stamp>Anexado aos autos</Stamp>
        </div>
      </footer>
    </Paper>
  );
};
