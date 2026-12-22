import type { Difficulty } from './case';

export type CaseStatus = 'available' | 'locked' | 'coming_soon';

export interface CatalogCase {
  id: string;
  title: string;
  caseNumber: string;
  status: CaseStatus;
  filePath?: string;
}

export interface FieldOffice {
  id: string;
  city: string;
  state: string;
  fieldOffice: string;
  difficulty: Difficulty;
  coordinates: [number, number];
  cases: CatalogCase[];
}

export interface CaseCatalog {
  catalogVersion: '1.0';
  offices: FieldOffice[];
}

export type CaseProgressStatus = 'not_started' | 'in_progress' | 'completed';

export interface CaseProgress {
  status: CaseProgressStatus;
  visitedCount: number;
  finalScore: number | null;
  completedAt: string | null;
}
