import React from 'react';
import { FormField, Paper } from '../paper';
import { splitParagraphs } from '../RichText';
import { GlossaryInline } from '../GlossaryText';
import { LOCATION_TYPE_LABELS } from '../../utils/text';
import { buildProtocol, type DocumentProps } from './docUtils';

/** Anotações do investigador na cena: formulário + papel pautado + marca-texto nos termos em negrito. */
export const RelatorioCampoDoc: React.FC<DocumentProps> = ({ location, meta, visitNumber }) => {
  const paragraphs = splitParagraphs(location.content);
  const seenGlossary = new Set<string>();

  return (
    <Paper clip className="px-5 pb-8 pt-9 sm:px-9">
      <header className="flex items-start justify-between gap-4 border-b-2 border-ink pb-3">
        <div>
          <p className="form-label">Divisão de Investigação · Formulário de campo</p>
          <h3 className="mt-1 font-display text-2xl font-semibold uppercase tracking-wide text-ink sm:text-3xl">
            Relatório de Campo
          </h3>
        </div>
        <p className="shrink-0 pt-1 text-right font-mono text-[11px] leading-tight text-ink-soft">
          {buildProtocol(meta, location)}
          {visitNumber !== null && <span className="block">VISITA Nº {visitNumber}</span>}
        </p>
      </header>

      <div className="mt-4 grid gap-2 sm:grid-cols-3">
        <FormField label="Data" value={meta.displayDate} />
        <FormField label="Endereço" value={location.addressCode} mono />
        <FormField label="Distrito" value={location.district} mono />
        <FormField label="Local" value={location.name} className="sm:col-span-2" />
        <FormField label="Tipo de local" value={LOCATION_TYPE_LABELS[location.type]} />
      </div>

      <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.18em] text-ink-soft">
        Observações do investigador
      </p>

      <div className="paper-ruled mt-2 border border-paper-rule px-4 pb-2 pt-[0.55rem] sm:px-6">
        {paragraphs.map((paragraph, index) => (
          <p
            key={index}
            className="mb-[1.85rem] whitespace-pre-line text-[1.05rem] leading-[1.85rem] text-ink"
          >
            <GlossaryInline text={paragraph} tone="highlight" seenIds={seenGlossary} />
          </p>
        ))}
      </div>

      <footer className="mt-6 grid gap-6 sm:grid-cols-2">
        <div>
          <div className="h-7 border-b border-ink" />
          <p className="form-label mt-1">Investigador</p>
        </div>
        <div>
          <div className="h-7 border-b border-ink" />
          <p className="form-label mt-1">Visto do delegado</p>
        </div>
      </footer>
    </Paper>
  );
};
