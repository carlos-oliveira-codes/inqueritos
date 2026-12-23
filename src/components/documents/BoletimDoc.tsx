import React from 'react';
import { FormField, Paper, Stamp } from '../paper';
import { splitParagraphs } from '../RichText';
import { GlossaryInline } from '../GlossaryText';
import { buildProtocol, type DocumentProps } from './docUtils';

/** Boletim de ocorrência: formulário com campos em caixas, quadro de histórico e carimbo REGISTRADO. */
export const BoletimDoc: React.FC<DocumentProps> = ({ location, meta }) => {
  const paragraphs = splitParagraphs(location.content);
  const seenGlossary = new Set<string>();
  const protocol = buildProtocol(meta, location);

  return (
    <Paper clip className="overflow-hidden pb-8">
      <header className="bg-paper-kraft px-5 pb-4 pt-9 sm:px-9">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b-2 border-ink pb-3">
          <div>
            <p className="form-label">Secretaria de Segurança · {meta.city}</p>
            <h3 className="mt-1 font-display text-2xl font-semibold uppercase tracking-wide text-ink sm:text-3xl">
              Boletim de Ocorrência
            </h3>
          </div>
          <div className="border-2 border-ink px-3 py-1 text-right">
            <p className="form-label">Nº</p>
            <p className="font-mono text-sm font-semibold text-ink">
              {protocol.replace('PROT. ', '')}
            </p>
          </div>
        </div>
      </header>

      <div className="px-5 pt-5 sm:px-9">
        <div className="grid gap-2 sm:grid-cols-4">
          <FormField label="Data do registro" value={meta.displayDate} className="sm:col-span-2" />
          <FormField label="Distrito" value={location.district} mono />
          <FormField label="Endereço" value={location.addressCode} mono />
          <FormField label="Local da ocorrência" value={location.name} className="sm:col-span-4" />
        </div>

        <div className="mt-5 border border-ink">
          <p className="border-b border-ink bg-paper-kraft/60 px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.18em] text-ink">
            Histórico da ocorrência
          </p>
          <div className="space-y-3 px-4 py-4">
            {paragraphs.map((paragraph, index) => (
              <p
                key={index}
                className="whitespace-pre-line text-[1.03rem] leading-[1.75] text-ink"
              >
                <GlossaryInline text={paragraph} tone="ink" seenIds={seenGlossary} />
              </p>
            ))}
          </div>
        </div>

        <footer className="mt-8 grid items-end gap-6 sm:grid-cols-[1fr_auto]">
          <div className="max-w-xs">
            <div className="h-8 border-b border-ink" />
            <p className="form-label mt-1">Autoridade registrante</p>
          </div>
          <div className="flex justify-end pr-2">
            <Stamp rotate={-6}>Registrado</Stamp>
          </div>
        </footer>
      </div>
    </Paper>
  );
};
