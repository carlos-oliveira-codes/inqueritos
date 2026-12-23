import React from 'react';
import { AlertTriangle, Compass, MapPin, ShieldCheck, X } from 'lucide-react';
import type { CaseLocation } from '../types/case';
import { LOCATION_TYPE_LABELS } from '../utils/text';

interface ConfirmVisitModalProps {
  location: CaseLocation | null;
  currentLeadsCount: number;
  parLeads: number;
  masterName: string;
  onConfirm: (locationId: string) => void;
  onCancel: () => void;
}

export const ConfirmVisitModal: React.FC<ConfirmVisitModalProps> = ({
  location,
  currentLeadsCount,
  parLeads,
  masterName,
  onConfirm,
  onCancel,
}) => {
  if (!location) return null;

  const willExceedPar = location.countsAsLead && currentLeadsCount + 1 > parLeads;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 p-3 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-visit-title"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-md border border-asphalt-600 bg-asphalt-900 shadow-[0_18px_36px_-12px_rgba(0,0,0,0.9)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="tape-stripe" style={{ height: 4 }} />

        <div className="flex items-start justify-between gap-3 border-b border-asphalt-700 bg-asphalt-850 px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <MapPin className="h-4.5 w-4.5 shrink-0 text-brass-400" />
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-brass-400">
                Confirmar Diligência
              </p>
              <h3
                id="confirm-visit-title"
                className="font-display text-lg font-semibold uppercase tracking-wide text-parchment-50"
              >
                {location.name}
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="cursor-pointer border border-asphalt-600 bg-asphalt-900 p-1 text-parchment-400 transition hover:text-parchment-100"
            aria-label="Fechar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5">
          <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase">
            <span className="bg-brass-500 px-2 py-0.5 font-semibold text-ink">
              {location.addressCode}
            </span>
            <span className="border border-asphalt-600 bg-asphalt-850 px-2 py-0.5 text-parchment-200">
              Distrito {location.district}
            </span>
            <span className="border border-asphalt-600 bg-asphalt-850 px-2 py-0.5 text-parchment-300">
              {LOCATION_TYPE_LABELS[location.type]}
            </span>
          </div>

          {location.countsAsLead ? (
            <div
              className={`mt-4 border p-3.5 text-sm ${
                willExceedPar
                  ? 'border-crimson-500/60 bg-crimson-500/12 text-parchment-100'
                  : 'border-brass-500/50 bg-brass-500/10 text-parchment-100'
              }`}
            >
              <div className="flex items-start gap-2.5">
                <AlertTriangle
                  className={`mt-0.5 h-4.5 w-4.5 shrink-0 ${
                    willExceedPar ? 'text-crimson-400' : 'text-brass-400'
                  }`}
                />
                <div className="space-y-1">
                  <p className="font-semibold text-parchment-50">
                    Esta visita conta como +1 pista / diligência seguida.
                  </p>
                  <p className="text-xs leading-relaxed text-parchment-200">
                    Contador atual:{' '}
                    <strong className="font-mono text-parchment-50">
                      {currentLeadsCount}
                    </strong>{' '}
                    (meta de {masterName}:{' '}
                    <strong className="font-mono text-parchment-50">{parLeads}</strong>).
                    {willExceedPar &&
                      ' Ultrapassar a meta descontará pontos extras no relatório final.'}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="mt-4 border border-steel/60 bg-steel/15 p-3.5 text-sm text-parchment-100">
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 h-4.5 w-4.5 shrink-0 text-steel-400" />
                <div>
                  <p className="font-semibold text-parchment-50">
                    Diligência sem custo de pista.
                  </p>
                  <p className="text-xs text-parchment-200">
                    Este local não incrementa seu contador de pistas seguidas.
                  </p>
                </div>
              </div>
            </div>
          )}

          <p className="mt-3 font-mono text-[11px] text-parchment-400">
            Após aberta, a documentação fica anexada à Linha do Tempo para releitura gratuita.
          </p>

          <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onCancel}
              className="cursor-pointer border border-asphalt-600 bg-asphalt-850 px-4 py-2.5 font-mono text-xs uppercase tracking-[0.12em] text-parchment-200 transition hover:bg-asphalt-800"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={() => onConfirm(location.id)}
              className="inline-flex cursor-pointer items-center justify-center gap-2 bg-brass-500 px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-ink transition hover:bg-brass-400"
            >
              <Compass className="h-4 w-4" />
              Confirmar e Abrir Autos
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
