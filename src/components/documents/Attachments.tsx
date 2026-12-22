import React from 'react';
import { Camera, FileText, Map as MapIcon, Package } from 'lucide-react';
import type { AttachmentKind, LocationAttachment } from '../../types/case';

const KIND_META: Record<
  AttachmentKind,
  { label: string; Icon: React.ComponentType<{ className?: string }> }
> = {
  foto: { label: 'Fotografia', Icon: Camera },
  objeto: { label: 'Objeto', Icon: Package },
  documento: { label: 'Documento', Icon: FileText },
  croqui: { label: 'Croqui', Icon: MapIcon },
};

export const Attachments: React.FC<{ attachments?: LocationAttachment[] }> = ({
  attachments,
}) => {
  if (!attachments || attachments.length === 0) return null;

  return (
    <section aria-label="Evidências anexadas" className="mt-8">
      <div className="mb-3 flex items-center gap-3">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-parchment-300">
          Evidências anexadas ({attachments.length})
        </p>
        <div className="h-px flex-1 bg-asphalt-700" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {attachments.map((att, index) => {
          const { label, Icon } = KIND_META[att.kind];
          return (
            <figure
              key={att.id}
              className="paper paper-kraft p-3"
              style={{ transform: `rotate(${index % 2 === 0 ? -0.5 : 0.4}deg)` }}
            >
              {/* furo da etiqueta */}
              <span className="absolute right-3 top-3 h-2.5 w-2.5 rounded-full bg-asphalt-950 ring-2 ring-paper-kraft-dark" />

              <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-soft">
                <Icon className="h-3.5 w-3.5" />
                <span>
                  Evid. {String(index + 1).padStart(2, '0')} · {label}
                </span>
              </div>

              {att.imageUrl ? (
                <img
                  src={att.imageUrl}
                  alt={att.label}
                  loading="lazy"
                  className="mt-2 w-full border-4 border-paper-sulfite object-cover shadow-[0_1px_0_rgba(0,0,0,0.4)]"
                />
              ) : (
                <div
                  className="mt-2 flex h-20 items-center justify-center border border-dashed border-ink-soft/50 font-mono text-[10px] uppercase tracking-widest text-ink-soft/70"
                  style={{
                    backgroundImage:
                      'repeating-linear-gradient(135deg, transparent 0 6px, rgba(26,27,30,0.06) 6px 7px)',
                  }}
                >
                  Registro sem imagem
                </div>
              )}

              <figcaption className="mt-2.5">
                <p className="font-display text-base font-semibold uppercase tracking-wide text-ink">
                  {att.label}
                </p>
                {att.caption && (
                  <p className="mt-0.5 text-sm leading-snug text-ink-soft">{att.caption}</p>
                )}
              </figcaption>
            </figure>
          );
        })}
      </div>
    </section>
  );
};
