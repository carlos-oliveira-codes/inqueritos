import React from 'react';
import { Handle, NodeToolbar, Position, type Node, type NodeProps } from '@xyflow/react';
import { Link2, Trash2, X, ZoomIn } from 'lucide-react';
import type { BoardNodeData } from '../../types/session';
import { NOTE_TAGS, getNoteTag } from '../../services/boardModel';
import { resolvePublicUrl } from '../../utils/assets';
import { useBoardActions } from './BoardContexts';

export type BoardFlowNode = Node<BoardNodeData, 'note' | 'evidence'>;

/** Pino de metal: é também a alça de conexão (arraste do pino até outro pino). */
const PinHandle: React.FC<{ color?: string }> = ({ color = '#B3261E' }) => (
  <Handle
    type="source"
    position={Position.Top}
    className="board-pin"
    style={{
      top: -2,
      left: '50%',
      width: 22,
      height: 22,
      transform: 'translate(-50%, -50%)',
      background: color,
      border: '2px solid #121316',
      borderRadius: 9999,
      boxShadow: 'inset -2px -2px 0 rgba(0,0,0,0.35), inset 2px 2px 0 rgba(255,255,255,0.35), 0 2px 0 rgba(0,0,0,0.5)',
      cursor: 'crosshair',
    }}
  />
);

const SelectionToolbar: React.FC<{ id: string; selected: boolean }> = ({ id, selected }) => {
  const { connectFromId, toggleConnect, deleteNode } = useBoardActions();
  const connecting = connectFromId === id;
  return (
    <NodeToolbar isVisible={selected || connecting} position={Position.Bottom} offset={10}>
      <div className="nodrag nopan flex gap-1.5">
        <button
          type="button"
          onClick={() => toggleConnect(id)}
          className={`inline-flex min-h-10 cursor-pointer items-center gap-1.5 border px-3 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider ${
            connecting
              ? 'border-brass-400 bg-brass-500 text-ink'
              : 'border-stamp bg-asphalt-950 text-stamp-400 hover:bg-stamp hover:text-paper-sulfite'
          }`}
        >
          {connecting ? <X className="h-4 w-4" /> : <Link2 className="h-4 w-4" />}
          {connecting ? 'Cancelar' : 'Conectar'}
        </button>
        <button
          type="button"
          onClick={() => deleteNode(id)}
          className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 border border-asphalt-600 bg-asphalt-950 px-3 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-parchment-100 hover:border-stamp hover:bg-stamp"
        >
          <Trash2 className="h-4 w-4" />
          Excluir
        </button>
      </div>
    </NodeToolbar>
  );
};

const AuthorSeal: React.FC<{ data: BoardNodeData }> = ({ data }) => {
  if (!data.createdByRole) return null;
  return (
    <p className="mt-2 truncate border-t border-ink/20 pt-1 font-mono text-[9px] uppercase tracking-[0.14em] text-ink-soft">
      ▪ {data.createdByName ?? data.createdByRole}
    </p>
  );
};

export const NoteNode: React.FC<NodeProps<BoardFlowNode>> = ({ id, data, selected }) => {
  const { updateData, connectFromId } = useBoardActions();
  const tag = getNoteTag(data.tag);
  return (
    <div
      className={`relative w-[230px] ${connectFromId && connectFromId !== id ? 'ring-2 ring-brass-400/80' : ''} ${
        selected ? 'outline outline-2 outline-offset-2 outline-brass-400' : ''
      }`}
      style={{
        background: tag.paper,
        color: '#1A1B1E',
        boxShadow: '0 6px 0 rgba(0,0,0,0.35), 0 1px 0 rgba(255,255,255,0.4) inset',
        transform: 'rotate(-0.6deg)',
        borderRadius: 2,
      }}
    >
      <PinHandle />
      {/* Fita adesiva */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-1 left-4 h-3 w-12 bg-tape/70"
        style={{ transform: 'rotate(-4deg)' }}
      />
      <div
        className="px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.18em]"
        style={{ background: tag.accent, color: tag.accentText }}
      >
        {tag.label}
      </div>
      <div className="px-3 pb-3 pt-2">
        <input
          value={data.title ?? ''}
          onChange={(e) => updateData(id, { title: e.target.value })}
          placeholder="Título curto"
          maxLength={48}
          aria-label="Título da nota"
          className="nodrag nowheel w-full border-b border-ink/30 bg-transparent pb-1 font-display text-base font-semibold uppercase tracking-wide text-ink placeholder:text-ink-soft/60 focus:border-ink focus:outline-none"
        />
        <textarea
          value={data.text ?? ''}
          onChange={(e) => updateData(id, { text: e.target.value })}
          placeholder="Anote suspeitos, álibis, horários, contradições…"
          rows={4}
          aria-label="Texto da nota"
          className="nodrag nowheel mt-2 w-full resize-none bg-transparent font-mono text-[13px] leading-[1.45] text-ink placeholder:text-ink-soft/60 focus:outline-none"
        />
        <div className="nodrag mt-1 flex flex-wrap gap-1" role="group" aria-label="Etiqueta">
          {NOTE_TAGS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => updateData(id, { tag: t.id })}
              aria-pressed={tag.id === t.id}
              className={`min-h-7 cursor-pointer border px-1.5 font-mono text-[9px] font-semibold uppercase tracking-wider ${
                tag.id === t.id
                  ? 'border-ink bg-ink text-paper-sulfite'
                  : 'border-ink/35 text-ink-soft hover:border-ink'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <AuthorSeal data={data} />
      </div>
      <SelectionToolbar id={id} selected={Boolean(selected)} />
    </div>
  );
};

export const EvidenceNode: React.FC<NodeProps<BoardFlowNode>> = ({ id, data, selected }) => {
  const { updateData, connectFromId, openImage } = useBoardActions();
  const src = data.imageUrl ? resolvePublicUrl(data.imageUrl) : '';
  const press = data.kind === 'jornal';
  return (
    <div
      className={`relative w-[210px] bg-paper-sulfite p-2 ${
        connectFromId && connectFromId !== id ? 'ring-2 ring-brass-400/80' : ''
      } ${selected ? 'outline outline-2 outline-offset-2 outline-brass-400' : ''}`}
      style={{
        color: '#1A1B1E',
        boxShadow: '0 6px 0 rgba(0,0,0,0.35)',
        transform: 'rotate(0.7deg)',
        borderRadius: 2,
      }}
    >
      <PinHandle color="#D9A404" />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-1 right-5 h-3 w-12 bg-stamp/60"
        style={{ transform: 'rotate(5deg)' }}
      />
      <div className="mb-1.5 flex items-center justify-between gap-2 font-mono text-[9px] font-semibold uppercase tracking-[0.16em] text-ink-soft">
        <span>Evidência</span>
        <input
          value={data.origin ?? ''}
          onChange={(e) => updateData(id, { origin: e.target.value })}
          maxLength={14}
          aria-label="Código de origem"
          className="nodrag nowheel w-20 border border-ink/30 bg-paper-kraft px-1 py-0.5 text-right text-[10px] text-ink focus:border-ink focus:outline-none"
        />
      </div>
      {src ? (
        <button
          type="button"
          onClick={() => openImage(data)}
          aria-label={`Ampliar: ${data.label ?? 'evidência'}`}
          className="nodrag group relative block w-full cursor-zoom-in overflow-hidden border border-ink/50 bg-asphalt-950"
        >
          <img
            src={src}
            alt={data.label ?? 'Evidência'}
            draggable={false}
            className={`h-32 w-full object-cover ${press ? 'grayscale contrast-[1.25]' : ''}`}
          />
          <span className="absolute bottom-1 right-1 inline-flex items-center gap-1 border border-brass-400/80 bg-asphalt-950/90 px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wider text-brass-300">
            <ZoomIn className="h-3 w-3" />
            Ampliar
          </span>
        </button>
      ) : (
        <div className="flex h-24 items-center justify-center border border-dashed border-ink/40 font-mono text-[10px] uppercase text-ink-soft">
          Sem imagem
        </div>
      )}
      <textarea
        value={data.caption ?? ''}
        onChange={(e) => updateData(id, { caption: e.target.value })}
        rows={2}
        maxLength={90}
        placeholder="Legenda curta"
        aria-label="Legenda da evidência"
        className="nodrag nowheel mt-2 w-full resize-none bg-transparent font-serif text-[13px] italic leading-snug text-ink placeholder:text-ink-soft/60 focus:outline-none"
      />
      <AuthorSeal data={data} />
      <SelectionToolbar id={id} selected={Boolean(selected)} />
    </div>
  );
};
