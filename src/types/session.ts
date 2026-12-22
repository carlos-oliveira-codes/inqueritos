export type NavTab = 'briefing' | 'map' | 'directory' | 'newspaper' | 'report';

export type ReportStage = 'locked' | 'answering' | 'self_evaluating' | 'completed';

export interface CaseSession {
  caseId: string;
  started: boolean;
  visitedLocationIds: string[];
  starredLocationIds: string[];
  notesByLocation: Record<string, string>;
  generalNotes: string;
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
