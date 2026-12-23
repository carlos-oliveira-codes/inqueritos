import React from 'react';
import { Check, Pin, X } from 'lucide-react';
import type { PinnableEvidence } from '../../services/boardModel';
import { resolvePublicUrl } from '../../utils/assets';

interface PinEvidenceDrawerProps {
  open: boolean;
  items: PinnableEvidence[];
  pinnedKeys: string[];
  onPin: (item: PinnableEvidence) => void;
  onClose: () => void;
}

/** Gaveta "Fixar Evidência": só lista imagens liberadas (visitadas/lidas + função ativa). */
export const PinEvidenceDrawer: React.FC<PinEvidenceDrawerProps> = ({
  open,
  items,
  pinnedKeys,
  onPin,
  onClose,
}) => {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-black/70 md:items-stretch md:justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Fixar Evidência"
      onClick={onClose}
    >
      <div
        className="flex max-h-[85dvh] w-full flex-col border-t-2 border-brass-500 bg-asphalt-900 md:max-h-none md:w-[26rem] md:border-l-2 md:border-t-0"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 border-b border-asphalt-700 px-4 py-3">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-brass-400">
              Quadro de Pistas
            </p>
            <h3 className="font-display text-lg font-semibold uppercase tracking-wide text-parchment-50">
              Fixar Evidência
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="cursor-pointer border border-asphalt-600 p-2 text-parchment-200 hover:border-brass-400"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-4">
          {items.length === 0 ? (
            <p className="border border-dashed border-asphalt-600 p-4 font-mono text-xs leading-relaxed text-parchment-300">
              Nenhuma imagem liberada ainda. Visite locais com anexos fotográficos ou carimbe
              como lida uma matéria do Jornal com foto — apenas documentos já lidos e permitidos
              para a sua função aparecem aqui.
            </p>
          ) : (
            items.map((item) => {
              const pinned = pinnedKeys.includes(item.draft.sourceKey);
              return (
                <div
                  key={item.draft.sourceKey}
                  className="flex gap-3 border border-asphalt-700 bg-asphalt-850 p-2.5"
                >
                  <img
                    src={resolvePublicUrl(item.draft.imageUrl)}
                    alt={item.draft.label}
                    loading="lazy"
                    className={`h-20 w-20 shrink-0 border border-asphalt-600 object-cover ${
                      item.draft.kind === 'jornal' ? 'grayscale contrast-125' : ''
                    }`}
                  />
                  <div className="flex min-w-0 flex-1 flex-col">
                    <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-steel-400">
                      {item.draft.origin} · {item.draft.kind}
                    </p>
                    <p className="truncate text-sm font-semibold text-parchment-50">
                      {item.draft.label}
                    </p>
                    <p className="truncate text-xs text-parchment-300">{item.sourceLabel}</p>
                    <button
                      type="button"
                      onClick={() => onPin(item)}
                      disabled={pinned}
                      className={`mt-auto inline-flex min-h-9 w-fit cursor-pointer items-center gap-1.5 border px-3 font-mono text-[11px] font-semibold uppercase tracking-wider ${
                        pinned
                          ? 'border-steel bg-steel/30 text-steel-400'
                          : 'border-brass-500 bg-brass-500 text-ink hover:bg-brass-400'
                      }`}
                    >
                      {pinned ? <Check className="h-3.5 w-3.5" /> : <Pin className="h-3.5 w-3.5" />}
                      {pinned ? 'No Quadro' : 'Fixar'}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
