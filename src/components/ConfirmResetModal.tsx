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
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 p-3 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-reset-title"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-md border border-crimson-500/50 bg-asphalt-900 shadow-[0_18px_36px_-12px_rgba(0,0,0,0.9)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-asphalt-700 bg-asphalt-850 px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <RotateCcw className="h-4.5 w-4.5 shrink-0 text-crimson-400" />
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-crimson-400">
                Reiniciar Inquérito
              </p>
              <h3
                id="confirm-reset-title"
                className="font-display text-lg font-semibold uppercase tracking-wide text-parchment-50"
              >
                Apagar progresso deste caso?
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
          <p className="text-sm leading-relaxed text-parchment-200">
            Todo o histórico de diligências visitadas, anotações, marcações no jornal e
            respostas do relatório para{' '}
            <strong className="text-parchment-50">{caseTitle}</strong> serão apagados deste
            navegador.
          </p>

          <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onCancel}
              className="cursor-pointer border border-asphalt-600 bg-asphalt-850 px-4 py-2 font-mono text-xs uppercase tracking-[0.12em] text-parchment-200 transition hover:bg-asphalt-800"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={onConfirm}
              className="cursor-pointer bg-crimson-500 px-4 py-2 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-white transition hover:bg-crimson-400"
            >
              Sim, Reiniciar Caso
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
