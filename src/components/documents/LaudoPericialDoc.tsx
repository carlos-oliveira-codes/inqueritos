import React from 'react';
import { Paper, Stamp } from '../paper';
import { splitParagraphs } from '../RichText';
import { GlossaryInline } from '../GlossaryText';
import { LOCATION_TYPE_LABELS } from '../../utils/text';
import { buildProtocol, type DocumentProps } from './docUtils';

const Row: React.FC<{ label: string; value: React.ReactNode; mono?: boolean }> = ({
  label,
  value,
  mono,
}) => (
  <div className="grid grid-cols-[8.5rem_1fr] border-b border-paper-rule last:border-b-0">
    <dt className="form-label border-r border-paper-rule bg-steel/10 px-2.5 py-2">{label}</dt>
    <dd className={`px-2.5 py-2 text-[0.95rem] text-ink ${mono ? 'font-mono text-sm' : ''}`}>
      {value}
    </dd>
  </div>
);

/** Documento forense estruturado: identificação do exame, constatações numeradas, cadeia de custódia. */
export const LaudoPericialDoc: React.FC<DocumentProps> = ({ location, meta, visitNumber }) => {
  const paragraphs = splitParagraphs(location.content);
  const seenGlossary = new Set<string>();
  const attachmentCount = location.attachments?.length ?? 0;

  return (
    <Paper clip className="overflow-hidden pb-8">
      <header className="bg-steel px-5 pb-4 pt-9 text-paper-sulfite sm:px-9">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-paper-sulfite/80">
          Instituto de Criminalística · Seção de Perícias
        </p>
        <div className="mt-1 flex flex-wrap items-end justify-between gap-3">
          <h3 className="font-display text-2xl font-semibold uppercase tracking-wide sm:text-3xl">
            Laudo Pericial
          </h3>
          <p className="font-mono text-xs text-paper-sulfite/90">
            {buildProtocol(meta, location)}
          </p>
        </div>
      </header>

      <div className="px-5 pt-6 sm:px-9">
        <h4 className="font-display text-sm font-semibold uppercase tracking-[0.14em] text-steel">
          1. Identificação do exame
        </h4>
        <dl className="mt-2 border border-paper-rule bg-paper-sulfite/50">
          <Row label="Requisição" value={buildProtocol(meta, location).replace('PROT. ', '')} mono />
          <Row label="Data" value={meta.displayDate} />
          <Row label="Local do exame" value={location.name} />
          <Row label="Endereço" value={`${location.addressCode} — Distrito ${location.district}`} mono />
          <Row label="Tipo de local" value={LOCATION_TYPE_LABELS[location.type]} />
          <Row label="Município" value={meta.city} />
        </dl>

        <h4 className="mt-7 font-display text-sm font-semibold uppercase tracking-[0.14em] text-steel">
          2. Constatações
        </h4>
        <ol className="mt-2 space-y-3">
          {paragraphs.map((paragraph, index) => (
            <li key={index} className="grid grid-cols-[2.5rem_1fr] gap-1 border-b border-paper-rule/70 pb-3 last:border-b-0">
              <span className="font-mono text-xs font-semibold text-steel">2.{index + 1}</span>
              <p className="whitespace-pre-line text-[1.03rem] leading-[1.75] text-ink">
                <GlossaryInline text={paragraph} tone="ink" seenIds={seenGlossary} />
              </p>
            </li>
          ))}
        </ol>

        <h4 className="mt-7 font-display text-sm font-semibold uppercase tracking-[0.14em] text-steel">
          3. Cadeia de custódia
        </h4>
        <p className="mt-2 text-[0.95rem] leading-relaxed text-ink-soft">
          Material e observações registrados sob o protocolo acima
          {visitNumber !== null ? ` (acesso nº ${visitNumber} do investigador)` : ''}.{' '}
          Itens de evidência anexados: <strong className="font-mono text-ink">{attachmentCount}</strong>.
        </p>

        <footer className="mt-9 grid items-end gap-6 sm:grid-cols-[1fr_auto]">
          <div className="max-w-xs">
            <div className="h-8 border-b border-ink" />
            <p className="form-label mt-1">Perito criminal responsável</p>
          </div>
          <div className="flex justify-end pr-2">
            <Stamp tone="steel" rotate={-4}>
              Cadeia de custódia
            </Stamp>
          </div>
        </footer>
      </div>
    </Paper>
  );
};
