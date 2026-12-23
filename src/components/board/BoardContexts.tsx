import { createContext, useContext } from 'react';
import type { BoardNodeData, EvidenceDraft } from '../../types/session';

/** Permite que Anexos/Jornal fixem evidências no Quadro sem prop-drilling. */
export interface EvidencePinApi {
  pin: (draft: EvidenceDraft) => void;
  isPinned: (sourceKey: string) => boolean;
}

export const EvidencePinContext = createContext<EvidencePinApi | null>(null);
export const useEvidencePins = () => useContext(EvidencePinContext);

/** Ações disponíveis para os cartões dentro do Quadro. */
export interface BoardActions {
  connectFromId: string | null;
  toggleConnect: (nodeId: string) => void;
  deleteNode: (nodeId: string) => void;
  updateData: (nodeId: string, patch: Partial<BoardNodeData>) => void;
  openImage: (data: BoardNodeData) => void;
}

export const BoardActionsContext = createContext<BoardActions | null>(null);
export const useBoardActions = (): BoardActions => {
  const ctx = useContext(BoardActionsContext);
  if (!ctx) throw new Error('BoardActionsContext ausente');
  return ctx;
};
