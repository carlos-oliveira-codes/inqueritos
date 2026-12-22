import React from 'react';
import type { Difficulty } from '../../types/case';

export interface DifficultyStyle {
  label: string;
  chevrons: 1 | 2 | 3;
  /** Cor do selo/marcador (hex, usada em SVG). */
  hex: string;
  textClass: string;
  borderClass: string;
  blurb: string;
}

export const DIFFICULTY_STYLE: Record<Difficulty, DifficultyStyle> = {
  iniciante: {
    label: 'Iniciante',
    chevrons: 1,
    hex: '#7C9BB8',
    textClass: 'text-steel-400',
    borderClass: 'border-steel-400/60',
    blurb: 'Região de baixa complexidade: poucos suspeitos e pistas diretas. Indicada para a primeira investigação.',
  },
  intermediario: {
    label: 'Intermediário',
    chevrons: 2,
    hex: '#E2B31A',
    textClass: 'text-brass-400',
    borderClass: 'border-brass-400/60',
    blurb: 'Região de complexidade moderada: pistas cruzadas, álibis a confrontar e informantes pouco cooperativos.',
  },
  avancado: {
    label: 'Avançado',
    chevrons: 3,
    hex: '#E5645B',
    textClass: 'text-crimson-400',
    borderClass: 'border-crimson-400/60',
    blurb: 'Região de alta complexidade: redes de suspeitos, pistas enganosas e margem mínima para erro.',
  },
};

/** Selo de dificuldade: losango com 1 a 3 chevrons. */
export const DifficultySeal: React.FC<{
  difficulty: Difficulty;
  size?: number;
  muted?: boolean;
  className?: string;
}> = ({ difficulty, size = 28, muted = false, className = '' }) => {
  const { chevrons, hex } = DIFFICULTY_STYLE[difficulty];
  const offsets = chevrons === 1 ? [0] : chevrons === 2 ? [-2.6, 2.6] : [-4.6, 0, 4.6];
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={className}
      aria-hidden="true"
      style={{ opacity: muted ? 0.55 : 1 }}
    >
      <polygon points="12,1 23,12 12,23 1,12" fill="#121316" stroke={hex} strokeWidth="1.8" />
      <polygon points="12,4.2 19.8,12 12,19.8 4.2,12" fill="none" stroke={hex} strokeOpacity="0.35" strokeWidth="0.8" />
      {offsets.map((dy) => (
        <path
          key={dy}
          d={`M8.2 ${12 + dy + 1.8}L12 ${12 + dy - 1.8}L15.8 ${12 + dy + 1.8}`}
          fill="none"
          stroke={hex}
          strokeWidth="1.7"
          strokeLinecap="square"
        />
      ))}
    </svg>
  );
};
