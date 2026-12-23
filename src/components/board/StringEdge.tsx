import React from 'react';
import {
  BaseEdge,
  EdgeLabelRenderer,
  useReactFlow,
  type EdgeProps,
} from '@xyflow/react';
import { X } from 'lucide-react';

/** Barbante vermelho: linha levemente caída entre os dois pinos. */
export const StringEdge: React.FC<EdgeProps> = ({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  selected,
}) => {
  const { deleteElements } = useReactFlow();
  const dist = Math.hypot(targetX - sourceX, targetY - sourceY);
  const sag = Math.min(46, dist * 0.1);
  const cx = (sourceX + targetX) / 2;
  const cy = (sourceY + targetY) / 2 + sag;
  const path = `M ${sourceX} ${sourceY} Q ${cx} ${cy} ${targetX} ${targetY}`;
  const lx = 0.25 * sourceX + 0.5 * cx + 0.25 * targetX;
  const ly = 0.25 * sourceY + 0.5 * cy + 0.25 * targetY;

  return (
    <>
      {selected && (
        <path d={path} fill="none" stroke="#F0CC5E" strokeWidth={8} strokeOpacity={0.35} />
      )}
      <BaseEdge
        id={id}
        path={path}
        interactionWidth={28}
        style={{ stroke: '#B3261E', strokeWidth: selected ? 4 : 3, strokeLinecap: 'round' }}
      />
      {selected && (
        <EdgeLabelRenderer>
          <button
            type="button"
            className="nodrag nopan flex cursor-pointer items-center gap-1 border border-stamp bg-asphalt-950 px-2.5 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-stamp-400 hover:bg-stamp hover:text-paper-sulfite"
            style={{
              position: 'absolute',
              transform: `translate(-50%, -50%) translate(${lx}px, ${ly}px)`,
              pointerEvents: 'all',
            }}
            onClick={(e) => {
              e.stopPropagation();
              void deleteElements({ edges: [{ id }] });
            }}
          >
            <X className="h-3.5 w-3.5" />
            Remover linha
          </button>
        </EdgeLabelRenderer>
      )}
    </>
  );
};
