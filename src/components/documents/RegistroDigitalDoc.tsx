import React from 'react';
import { splitParagraphs } from '../RichText';
import { GlossaryInline } from '../GlossaryText';
import { LOCATION_TYPE_LABELS } from '../../utils/text';
import { buildProtocol, type DocumentProps } from './docUtils';

/** Consulta ao terminal do sistema policial: sem papel, tela escura monoespaçada. */
export const RegistroDigitalDoc: React.FC<DocumentProps> = ({ location, meta }) => {
  const paragraphs = splitParagraphs(location.content);
  const seenGlossary = new Set<string>();
  const fields: Array<[string, string]> = [
    ['CONSULTA', buildProtocol(meta, location).replace('PROT. ', '')],
    ['DATA', meta.displayDate],
    ['UNIDADE', `${location.name}`],
    ['ENDEREÇO', `${location.addressCode} / DIST. ${location.district}`],
    ['CLASSE', LOCATION_TYPE_LABELS[location.type].toUpperCase()],
  ];

  return (
    <div className="border border-asphalt-600 bg-asphalt-900 font-mono text-parchment-100 shadow-[0_14px_18px_-14px_rgba(0,0,0,0.9)]">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-asphalt-700 bg-asphalt-850 px-3 py-2 text-[11px] uppercase tracking-[0.16em]">
        <span className="text-steel-400">Sistema de Registros Policiais</span>
        <span className="text-parchment-300">Acesso: investigador</span>
      </div>

      <div className="px-4 py-5 sm:px-6">
        <h3 className="font-display text-xl font-semibold uppercase tracking-wide text-brass-300 sm:text-2xl">
          Registro Digital
        </h3>

        <dl className="mt-4 border-y border-asphalt-700 py-3 text-[13px] leading-relaxed">
          {fields.map(([label, value]) => (
            <div key={label} className="grid grid-cols-[6.5rem_1fr] gap-2 sm:grid-cols-[8rem_1fr]">
              <dt className="text-steel-400">{label}:</dt>
              <dd className="break-words text-parchment-50">{value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-5 space-y-4">
          {paragraphs.map((paragraph, index) => (
            <p
              key={index}
              className="grid grid-cols-[1.25rem_1fr] whitespace-pre-line text-[0.95rem] leading-[1.8] text-parchment-100"
            >
              <span className="select-none text-brass-400">&gt;</span>
              <span>
                <GlossaryInline text={paragraph} tone="terminal" seenIds={seenGlossary} />
              </span>
            </p>
          ))}
        </div>

        <p className="cursor-block mt-6 text-xs uppercase tracking-[0.18em] text-parchment-400">
          Fim do registro
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-asphalt-700 bg-asphalt-850 px-3 py-1.5 text-[11px] uppercase tracking-[0.14em] text-parchment-400">
        <span>Registro recuperado</span>
        <span>{meta.displayDate}</span>
      </div>
    </div>
  );
};
