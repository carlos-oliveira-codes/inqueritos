import React from 'react';
import { RotateCcw, X } from 'lucide-react';

interface ConfirmResetModalProps {
  open: boolean;
  caseTitle: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmResetModal: React.FC<ConfirmResetModalProps> = ({
  open,
  caseTitle,
  onConfirm,
  onCancel,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 p-3 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-reset-title"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-md rounded-xl border border-crimson-500/30 bg-noir-900 p-5 shadow-2xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-crimson-500/35 bg-crimson-500/10 text-crimson-400">
              <RotateCcw className="h-4.5 w-4.5" />
            </span>
            <div>
              <p className="font-mono text-[11px] uppercase tracking-widest text-crimson-400">
                Reiniciar Investigação
              </p>
              <h3 id="confirm-reset-title" className="text-base font-semibold text-parchment-50">
                Apagar progresso deste caso?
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

        <p className="mt-4 text-sm leading-relaxed text-parchment-200">
          Todo o histórico de locais visitados, anotações, marcações no jornal e respostas do
          relatório para <strong className="text-parchment-50">{caseTitle}</strong> serão
          apagados deste navegador.
        </p>

        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-parchment-200/15 bg-noir-850 px-4 py-2 text-sm font-medium text-parchment-200 transition hover:bg-noir-800"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="rounded-lg bg-crimson-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-crimson-400"
          >
            Sim, Reiniciar Caso
          </button>
        </div>
      </div>
    </div>
  );
};
