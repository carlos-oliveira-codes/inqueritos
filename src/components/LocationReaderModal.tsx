import React from 'react';
import { MapPin, NotebookPen, Star, X } from 'lucide-react';
import type { CaseLocation, CaseMeta } from '../types/case';
import { LOCATION_TYPE_LABELS } from '../utils/text';
import { DocumentRenderer } from './documents/DocumentRenderer';
import { DOC_TYPE_LABELS, resolveDocType } from './documents/docUtils';

interface LocationReaderModalProps {
  location: CaseLocation | null;
  meta: CaseMeta;
  visitNumber: number | null;
  isStarred: boolean;
  note: string;
  onToggleStar: (locationId: string) => void;
  onChangeNote: (locationId: string, note: string) => void;
  onViewOnMap: (locationId: string) => void;
  onClose: () => void;
}

export const LocationReaderModal: React.FC<LocationReaderModalProps> = ({
  location,
  meta,
  visitNumber,
  isStarred,
  note,
  onToggleStar,
  onChangeNote,
  onViewOnMap,
  onClose,
}) => {
  if (!location) return null;

  const docType = resolveDocType(location);

  return (
    <div
      className="fixed inset-0 z-50 flex items-stretch justify-center bg-black/85 sm:items-center sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="location-reader-title"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-3xl flex-col border border-asphalt-600 bg-asphalt-950 shadow-[0_24px_40px_-20px_rgba(0,0,0,0.9)] sm:h-auto sm:max-h-[94dvh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="tape-stripe shrink-0" />

        {/* Barra de sistema */}
        <div className="flex items-center justify-between gap-3 border-b border-asphalt-700 bg-asphalt-900 px-4 py-2.5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[11px] uppercase tracking-[0.12em]">
              <span className="bg-brass-500 px-1.5 py-0.5 font-semibold text-ink">
                {location.addressCode}
              </span>
              <span className="text-parchment-300">{DOC_TYPE_LABELS[docType]}</span>
              <span className="text-parchment-400">· {LOCATION_TYPE_LABELS[location.type]}</span>
              {visitNumber !== null && (
                <span className="text-parchment-400">· Visita #{visitNumber}</span>
              )}
              <span className={location.countsAsLead ? 'text-brass-300' : 'text-emerald-400'}>
                · {location.countsAsLead ? 'Conta como pista' : 'Sem custo de pista'}
              </span>
            </div>
            <h2
              id="location-reader-title"
              className="mt-1 truncate font-display text-lg font-semibold uppercase tracking-wide text-parchment-50"
            >
              {location.name}
            </h2>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => onToggleStar(location.id)}
              className={`border p-2 transition ${
                isStarred
                  ? 'border-brass-500/60 bg-brass-500/15 text-brass-300'
                  : 'border-asphalt-600 bg-asphalt-850 text-parchment-300 hover:text-parchment-50'
              }`}
              title={isStarred ? 'Remover destaque' : 'Marcar pista como importante'}
              aria-label="Marcar como importante"
              aria-pressed={isStarred}
            >
              <Star className={`h-4 w-4 ${isStarred ? 'fill-brass-400' : ''}`} />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="border border-asphalt-600 bg-asphalt-850 p-2 text-parchment-300 transition hover:text-parchment-50"
              aria-label="Fechar leitor"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Mesa com o documento */}
        <div className="flex-1 overflow-y-auto px-3 py-6 sm:px-7">
          <DocumentRenderer location={location} meta={meta} visitNumber={visitNumber} />

          {/* Nota do investigador */}
          <div className="mt-8 border-t border-asphalt-700 pt-5">
            <label
              htmlFor="location-note-input"
              className="mb-2 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-parchment-300"
            >
              <NotebookPen className="h-3.5 w-3.5 text-brass-400" />
              Anotações do investigador sobre este endereço
            </label>
            <textarea
              id="location-note-input"
              rows={3}
              value={note}
              onChange={(e) => onChangeNote(location.id, e.target.value)}
              placeholder="Contradições, nomes citados, horários, suspeitas…"
              className="w-full border border-asphalt-600 bg-asphalt-900 px-3.5 py-2.5 font-mono text-sm leading-relaxed text-parchment-100 placeholder:text-parchment-400/70 focus:border-brass-400 focus:outline-none"
            />
          </div>
        </div>

        {/* Rodapé */}
        <div className="flex items-center justify-between gap-3 border-t border-asphalt-700 bg-asphalt-900 px-4 py-3">
          <button
            type="button"
            onClick={() => {
              onClose();
              onViewOnMap(location.id);
            }}
            className="inline-flex items-center gap-1.5 border border-asphalt-600 bg-asphalt-850 px-3 py-2 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-parchment-200 transition hover:bg-asphalt-800"
          >
            <MapPin className="h-3.5 w-3.5 text-brass-400" />
            Ver no mapa
          </button>

          <button
            type="button"
            onClick={onClose}
            className="bg-brass-500 px-4 py-2 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-ink transition hover:bg-brass-400"
          >
            Concluir leitura
          </button>
        </div>
      </div>
    </div>
  );
};
