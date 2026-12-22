import React from 'react';
import { AlertTriangle, Compass, MapPin, ShieldCheck, X } from 'lucide-react';
import type { CaseLocation } from '../types/case';
import { LOCATION_TYPE_LABELS } from '../utils/text';

interface ConfirmVisitModalProps {
  location: CaseLocation | null;
  currentLeadsCount: number;
  parLeads: number;
  onConfirm: (locationId: string) => void;
  onCancel: () => void;
}

export const ConfirmVisitModal: React.FC<ConfirmVisitModalProps> = ({
  location,
  currentLeadsCount,
  parLeads,
  onConfirm,
  onCancel,
}) => {
  if (!location) return null;

  const willExceedPar = location.countsAsLead && currentLeadsCount + 1 > parLeads;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 p-3 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-visit-title"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-md rounded-xl border border-parchment-200/15 bg-noir-900 p-5 shadow-2xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-brass-500/30 bg-brass-500/10 text-brass-400">
              <MapPin className="h-4.5 w-4.5" />
            </span>
            <div>
              <p className="font-mono text-[11px] uppercase tracking-widest text-brass-400">
                Confirmar Visita
              </p>
              <h3
                id="confirm-visit-title"
                className="text-base font-semibold text-parchment-50"
              >
                {location.name}
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg p-1.5 text-parchment-400 transition hover:bg-noir-800 hover:text-parchment-100"
            aria-label="Fechar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded border border-brass-500/30 bg-brass-500/10 px-2 py-0.5 font-mono font-medium text-brass-300">
            {location.addressCode}
          </span>
          <span className="rounded border border-parchment-200/10 bg-noir-850 px-2 py-0.5 text-parchment-300">
            Distrito {location.district}
          </span>
          <span className="rounded border border-parchment-200/10 bg-noir-850 px-2 py-0.5 text-parchment-300">
            {LOCATION_TYPE_LABELS[location.type]}
          </span>
        </div>

        {location.countsAsLead ? (
          <div
            className={`mt-4 rounded-lg border p-3.5 text-sm ${
              willExceedPar
                ? 'border-crimson-500/40 bg-crimson-500/10 text-parchment-100'
                : 'border-brass-500/35 bg-brass-500/10 text-parchment-100'
            }`}
          >
            <div className="flex items-start gap-2.5">
              <AlertTriangle
                className={`mt-0.5 h-4.5 w-4.5 shrink-0 ${
                  willExceedPar ? 'text-crimson-400' : 'text-brass-400'
                }`}
              />
              <div className="space-y-1">
                <p className="font-medium text-parchment-50">
                  Esta visita conta como +1 pista seguida.
                </p>
                <p className="text-xs leading-relaxed text-parchment-200/90">
                  Você está atualmente com{' '}
                  <strong className="font-mono text-parchment-50">
                    {currentLeadsCount}
                  </strong>{' '}
                  {currentLeadsCount === 1 ? 'pista seguida' : 'pistas seguidas'} (meta do
                  Detetive Mestre: <strong className="font-mono">{parLeads}</strong>).
                  {willExceedPar &&
                    ' Ultrapassar a meta descontará pontos extras no relatório final.'}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-4 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-sm text-parchment-100">
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="mt-0.5 h-4.5 w-4.5 shrink-0 text-emerald-400" />
              <div>
                <p className="font-medium text-parchment-50">
                  Visita sem custo de pista.
                </p>
                <p className="text-xs text-parchment-200/90">
                  Este local não incrementa seu contador de pistas seguidas.
                </p>
              </div>
            </div>
          </div>
        )}

        <p className="mt-3 text-xs text-parchment-400">
          Após visitar, o relato ficará salvo na sua Linha do Tempo para releitura gratuita
          a qualquer momento.
        </p>

        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-parchment-200/15 bg-noir-850 px-4 py-2.5 text-sm font-medium text-parchment-200 transition hover:bg-noir-800"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={() => onConfirm(location.id)}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-brass-500 px-4 py-2.5 text-sm font-semibold text-noir-950 transition hover:bg-brass-400"
          >
            <Compass className="h-4 w-4" />
            Confirmar e Ler Pista
          </button>
        </div>
      </div>
    </div>
  );
};
