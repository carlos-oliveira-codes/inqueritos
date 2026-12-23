import React, { useState } from 'react';
import { Camera, FileText, Map as MapIcon, Package, ZoomIn } from 'lucide-react';
import type { AttachmentKind, LocationAttachment } from '../../types/case';
import { resolvePublicUrl } from '../../utils/assets';
import { PinEvidenceButton } from '../board/PinEvidenceButton';
import { attachmentSourceKey } from '../../services/boardModel';
import { ImageLightbox, type LightboxImage } from '../ImageLightbox';

const KIND_META: Record<
  AttachmentKind,
  {
    label: string;
    frameTag: string;
    Icon: React.ComponentType<{ className?: string }>;
  }
> = {
  foto: { label: 'Fotografia', frameTag: 'FOTO DE EVIDÊNCIA', Icon: Camera },
  objeto: { label: 'Objeto', frameTag: 'REGISTRO DE ITEM', Icon: Package },
  documento: { label: 'Documento', frameTag: 'CÓPIA ESCANEADA', Icon: FileText },
  croqui: { label: 'Croqui', frameTag: 'CROQUI TÉCNICO', Icon: MapIcon },
};

export const Attachments: React.FC<{
  attachments?: LocationAttachment[];
  locationId?: string;
  originCode?: string;
}> = ({ attachments, locationId, originCode }) => {
  const [inspecting, setInspecting] = useState<LightboxImage | null>(null);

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
          const { label, frameTag, Icon } = KIND_META[att.kind];
          const evidCode = `EVID. ${String(index + 1).padStart(2, '0')}`;
          const resolvedImageUrl = att.imageUrl ? resolvePublicUrl(att.imageUrl) : '';
          const hasImage = resolvedImageUrl.length > 0;

          const openLightbox = () => {
            if (!hasImage) return;
            setInspecting({
              src: resolvedImageUrl,
              label: att.label,
              caption: att.caption,
              badge: `${evidCode} · ${label.toUpperCase()}`,
              variant: att.kind,
            });
          };

          return (
            <figure
              key={att.id}
              className="paper paper-kraft p-3"
              style={{ transform: `rotate(${index % 2 === 0 ? -0.45 : 0.4}deg)` }}
            >
              {/* Furo da etiqueta kraft */}
              <span className="absolute right-3 top-3 h-2.5 w-2.5 rounded-full bg-asphalt-950 ring-2 ring-paper-kraft-dark" />

              <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-soft">
                <Icon className="h-3.5 w-3.5" />
                <span>
                  {evidCode} · {label}
                </span>
              </div>

              {hasImage ? (
                <button
                  type="button"
                  onClick={openLightbox}
                  className="group relative mt-2.5 block w-full cursor-pointer text-left focus:outline-none"
                  aria-label={`Ampliar ${label.toLowerCase()}: ${att.label}`}
                >
                  {/* Estilização física distinta conforme att.kind */}
                  {att.kind === 'foto' && (
                    <div className="relative border-[6px] border-paper-sulfite bg-asphalt-950 shadow-[0_3px_0_rgba(0,0,0,0.45)]">
                      {/* Fita de evidência no canto superior */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-2.5 left-1/2 z-10 h-3.5 w-14 -translate-x-1/2 bg-tape/85 opacity-90 shadow-xs"
                        style={{ transform: 'rotate(-2deg)' }}
                      />
                      <img
                        src={resolvedImageUrl}
                        alt={att.label}
                        loading="lazy"
                        className="h-40 w-full object-cover contrast-105 transition-transform duration-200 group-hover:scale-[1.02]"
                      />
                    </div>
                  )}

                  {att.kind === 'croqui' && (
                    <div
                      className="relative border-2 border-steel bg-asphalt-950 p-1.5 shadow-[0_2px_0_rgba(0,0,0,0.45)]"
                      style={{
                        backgroundImage:
                          'linear-gradient(to right, rgba(124,155,184,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(124,155,184,0.16) 1px, transparent 1px)',
                        backgroundSize: '14px 14px',
                      }}
                    >
                      <img
                        src={resolvedImageUrl}
                        alt={att.label}
                        loading="lazy"
                        className="h-40 w-full object-cover opacity-95 transition-transform duration-200 group-hover:scale-[1.02]"
                      />
                      <span className="pointer-events-none absolute left-2 top-2 bg-steel px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-widest text-paper-sulfite">
                        {frameTag}
                      </span>
                    </div>
                  )}

                  {att.kind === 'documento' && (
                    <div className="relative border border-ink/60 bg-paper-sulfite p-1.5 shadow-[2px_2px_0_rgba(26,27,30,0.35)]">
                      <img
                        src={resolvedImageUrl}
                        alt={att.label}
                        loading="lazy"
                        className="h-40 w-full object-cover grayscale-[0.35] contrast-115 transition-transform duration-200 group-hover:scale-[1.02]"
                      />
                      <span className="pointer-events-none absolute right-2 top-2 border border-stamp/80 bg-paper-sulfite/90 px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wider text-stamp">
                        {frameTag}
                      </span>
                    </div>
                  )}

                  {att.kind === 'objeto' && (
                    <div className="relative border-2 border-ink bg-asphalt-900 p-1 shadow-[0_2px_0_rgba(0,0,0,0.45)]">
                      <img
                        src={resolvedImageUrl}
                        alt={att.label}
                        loading="lazy"
                        className="h-40 w-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
                      />
                    </div>
                  )}

                  {/* Selo discreto de ampliação */}
                  <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 border border-brass-400/80 bg-asphalt-950/90 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-brass-300 transition group-hover:bg-brass-500 group-hover:text-ink">
                    <ZoomIn className="h-3 w-3" />
                    Inspecionar
                  </span>
                </button>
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
                {hasImage && locationId && (
                  <PinEvidenceButton
                    className="mt-2"
                    draft={{
                      sourceKey: attachmentSourceKey(locationId, att.id),
                      imageUrl: att.imageUrl ?? '',
                      label: att.label,
                      caption: att.caption ? `${att.label} — ${att.caption}` : att.label,
                      origin: originCode ?? 'EVID.',
                      kind: att.kind,
                    }}
                  />
                )}
              </figcaption>
            </figure>
          );
        })}
      </div>

      <ImageLightbox image={inspecting} onClose={() => setInspecting(null)} />
    </section>
  );
};
