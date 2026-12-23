import React, { useEffect, useRef, useState } from 'react';
import { RotateCcw, X, ZoomIn, ZoomOut } from 'lucide-react';

export interface LightboxImage {
  src: string;
  label: string;
  caption?: string;
  badge?: string;
  variant?: 'press' | 'foto' | 'croqui' | 'documento' | 'objeto';
}

interface ImageLightboxProps {
  image: LightboxImage | null;
  onClose: () => void;
}

const MIN_ZOOM = 0.75;
const MAX_ZOOM = 3;
const ZOOM_STEP = 0.25;

export const ImageLightbox: React.FC<ImageLightboxProps> = ({ image, onClose }) => {
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const dragRef = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(
    null
  );

  // Reset zoom/pan when opening a new image
  useEffect(() => {
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  }, [image?.src]);

  useEffect(() => {
    if (!image) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      } else if (e.key === '+' || e.key === '=') {
        setZoom((z) => Math.min(MAX_ZOOM, +(z + ZOOM_STEP).toFixed(2)));
      } else if (e.key === '-') {
        setZoom((z) => {
          const next = Math.max(MIN_ZOOM, +(z - ZOOM_STEP).toFixed(2));
          if (next <= 1) setOffset({ x: 0, y: 0 });
          return next;
        });
      } else if (e.key === '0') {
        setZoom(1);
        setOffset({ x: 0, y: 0 });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [image, onClose]);

  if (!image) return null;

  const zoomIn = () => setZoom((z) => Math.min(MAX_ZOOM, +(z + ZOOM_STEP).toFixed(2)));
  const zoomOut = () =>
    setZoom((z) => {
      const next = Math.max(MIN_ZOOM, +(z - ZOOM_STEP).toFixed(2));
      if (next <= 1) setOffset({ x: 0, y: 0 });
      return next;
    });
  const resetView = () => {
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (zoom <= 1) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: offset.x,
      origY: offset.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current) return;
    setOffset({
      x: dragRef.current.origX + (e.clientX - dragRef.current.startX),
      y: dragRef.current.origY + (e.clientY - dragRef.current.startY),
    });
  };

  const handlePointerUp = () => {
    dragRef.current = null;
  };

  const imageFilterClass =
    image.variant === 'press'
      ? 'grayscale contrast-[1.25] brightness-[0.96]'
      : image.variant === 'documento'
      ? 'grayscale-[0.3] contrast-[1.12]'
      : '';

  return (
    <div
      className="fixed inset-0 z-[70] flex flex-col bg-black/92"
      role="dialog"
      aria-modal="true"
      aria-label={`Mesa de Inspeção: ${image.label}`}
      onClick={onClose}
    >
      <div className="tape-stripe shrink-0" style={{ height: 4 }} />

      {/* Inspection Desk Top Bar */}
      <div
        className="flex flex-wrap items-center justify-between gap-3 border-b border-asphalt-700 bg-asphalt-900 px-4 py-2.5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="min-w-0">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-brass-400">
            Mesa de Inspeção{image.badge ? ` · ${image.badge}` : ''}
          </p>
          <h3 className="truncate font-display text-base font-semibold uppercase tracking-wide text-parchment-50 sm:text-lg">
            {image.label}
          </h3>
        </div>

        {/* Zoom Controls */}
        <div className="flex items-center gap-1.5 font-mono text-xs">
          <button
            type="button"
            onClick={zoomOut}
            disabled={zoom <= MIN_ZOOM}
            className="cursor-pointer border border-asphalt-600 bg-asphalt-850 p-1.5 text-parchment-200 transition hover:border-brass-400 hover:text-brass-300 disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="Reduzir zoom"
            title="Reduzir zoom (-)"
          >
            <ZoomOut className="h-4 w-4" />
          </button>

          <span className="min-w-[3.4rem] border border-asphalt-700 bg-asphalt-950 px-2 py-1 text-center text-[11px] font-semibold text-parchment-100">
            {Math.round(zoom * 100)}%
          </span>

          <button
            type="button"
            onClick={zoomIn}
            disabled={zoom >= MAX_ZOOM}
            className="cursor-pointer border border-asphalt-600 bg-asphalt-850 p-1.5 text-parchment-200 transition hover:border-brass-400 hover:text-brass-300 disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="Ampliar zoom"
            title="Ampliar zoom (+)"
          >
            <ZoomIn className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={resetView}
            className="inline-flex cursor-pointer items-center gap-1 border border-asphalt-600 bg-asphalt-850 px-2.5 py-1.5 text-[10px] uppercase tracking-wider text-parchment-300 transition hover:border-brass-400 hover:text-brass-300"
            title="Resetar zoom (0)"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Resetar</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="ml-1 cursor-pointer border border-asphalt-600 bg-asphalt-850 p-1.5 text-parchment-300 transition hover:border-crimson-500 hover:text-crimson-400"
            aria-label="Fechar mesa de inspeção"
            title="Fechar (Esc)"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Inspection Canvas */}
      <div
        className={`relative flex flex-1 items-center justify-center overflow-hidden p-4 sm:p-8 ${
          zoom > 1 ? 'cursor-grab active:cursor-grabbing' : 'cursor-default'
        }`}
        onClick={(e) => e.stopPropagation()}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        <div
          className="relative max-h-full max-w-full select-none transition-transform duration-100 ease-out"
          style={{
            transform: `translate(${offset.x}px, ${offset.y}px) scale(${zoom})`,
          }}
        >
          <img
            src={image.src}
            alt={image.label}
            draggable={false}
            className={`max-h-[72dvh] max-w-[92vw] border-4 border-paper-sulfite object-contain shadow-[0_18px_40px_rgba(0,0,0,0.9)] ${imageFilterClass}`}
          />
        </div>
      </div>

      {/* Caption & Instructions Footer */}
      <div
        className="border-t border-asphalt-700 bg-asphalt-900 px-4 py-3 text-center sm:px-6"
        onClick={(e) => e.stopPropagation()}
      >
        {image.caption ? (
          <p className="mx-auto max-w-2xl text-sm leading-relaxed text-parchment-100">
            {image.caption}
          </p>
        ) : null}
        <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-parchment-400">
          {zoom > 1
            ? 'Arraste a imagem para examinar detalhes · ESC para fechar'
            : 'Use + / − para ampliar detalhes visuais · ESC para fechar'}
        </p>
      </div>
    </div>
  );
};
