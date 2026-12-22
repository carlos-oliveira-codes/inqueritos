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
  completedAt: string | null;
  updatedAt: string;
}

export interface StoredCaseRecord {
  source: 'demo' | 'imported';
  importedAt?: string;
  caseData: import('./case').CasePackage;
}
