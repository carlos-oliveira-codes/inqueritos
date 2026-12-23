export type NavTab = 'briefing' | 'map' | 'directory' | 'newspaper' | 'board' | 'report';

export type BoardNodeType = 'note' | 'evidence';
export type NoteTag = 'nota' | 'suspeito' | 'alibi' | 'contradicao';
export type EvidenceKind = 'foto' | 'objeto' | 'documento' | 'croqui' | 'jornal';

/**
 * Metadados de um cartão do Quadro de Pistas. 100% serializável (JSON) para
 * sincronização em tempo real via Supabase no Bloco 3B.
 */
export interface BoardNodeData {
  [key: string]: unknown;
  /** note: título curto */
  title?: string;
  /** note: texto livre */
  text?: string;
  /** note: etiqueta/cor */
  tag?: NoteTag;
  /** evidence: caminho/URL original da imagem (resolvido na renderização) */
  imageUrl?: string;
  /** evidence: título completo (usado na Mesa de Inspeção) */
  label?: string;
  /** evidence: legenda curta editável */
  caption?: string;
  /** evidence: código de origem (ex.: "04 NW", "JORNAL") */
  origin?: string;
  kind?: EvidenceKind;
  /** evidence: chave única da fonte (evita duplicatas), ex.: "loc:04-NW:att-1" */
  sourceKey?: string;
  /** Função (Força-Tarefa) que criou o cartão; ausente no modo Solo. */
  createdByRole?: string;
  createdByName?: string;
}

export interface BoardNode {
  id: string;
  type: BoardNodeType;
  position: { x: number; y: number };
  data: BoardNodeData;
}

export interface BoardEdge {
  id: string;
  source: string;
  target: string;
}

export interface BoardState {
  nodes: BoardNode[];
  edges: BoardEdge[];
}

/** Dados para criar um cartão de evidência (anexo ou foto do Jornal). */
export interface EvidenceDraft {
  sourceKey: string;
  imageUrl: string;
  label: string;
  caption?: string;
  origin: string;
  kind: EvidenceKind;
}

export type ReportStage = 'locked' | 'answering' | 'self_evaluating' | 'completed';

export interface CaseSession {
  caseId: string;
  started: boolean;
  visitedLocationIds: string[];
  starredLocationIds: string[];
  notesByLocation: Record<string, string>;
  /** @deprecated Caderno removido no Bloco 3A (substituído por `board`); mantido por compatibilidade. */
  generalNotes: string;
  /** Quadro de Pistas (estado serializável, pronto para Supabase Realtime). */
  board: BoardState;
  readArticleIds: string[];
  starredArticleIds: string[];
  reportStage: ReportStage;
  answers: Record<string, string>;
  selfEvaluations: Record<string, boolean>;
  /** Pontuação final salva ao concluir o relatório (exibida na Central de Operações). */
  finalScore: number | null;
  completedAt: string | null;
  updatedAt: string;
}
