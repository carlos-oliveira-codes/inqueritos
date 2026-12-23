export type Difficulty = 'iniciante' | 'intermediario' | 'avancado';

export type LocationType =
  | 'crime_scene'
  | 'residence'
  | 'business'
  | 'institution'
  | 'informant';

export type DirectoryCategory = 'person' | 'business' | 'institution' | 'informant';

export type DocType =
  | 'depoimento'
  | 'laudo_pericial'
  | 'relatorio_campo'
  | 'registro_digital'
  | 'boletim';

export type AttachmentKind = 'foto' | 'objeto' | 'documento' | 'croqui';

export interface LocationAttachment {
  id: string;
  kind: AttachmentKind;
  label: string;
  caption?: string;
  imageUrl?: string;
}

export type QuestionTier = 'primary' | 'bonus';

export type QuestionType = 'single_choice' | 'self_evaluated';

export interface MapConfig {
  imageUrl?: string;
  coordinateSystem: 'normalized-100';
  width: number;
  height: number;
}

export interface MasterDetectiveConfig {
  name: string;
  parLeads: number;
  targetScore: number;
  extraLeadPenalty: number;
}

export interface CaseMeta {
  id: string;
  schemaVersion: '1.0';
  title: string;
  subtitle?: string;
  caseNumber: string;
  date: string;
  displayDate: string;
  city: string;
  difficulty: Difficulty;
  estimatedMinutes: number;
  language: string;
  author: string;
  briefing: string;
  startingLocationId?: string | null;
  /** Máximo de jogadores do modo Força-Tarefa (padrão 3). */
  maxPlayers?: number;
  map: MapConfig;
  masterDetective: MasterDetectiveConfig;
}

export interface CaseLocation {
  id: string;
  addressCode: string;
  name: string;
  district: string;
  type: LocationType;
  coordinates: [number, number];
  countsAsLead: boolean;
  content: string;
  docType?: DocType;
  attachments?: LocationAttachment[];
}

export interface DirectoryEntry {
  id: string;
  name: string;
  category: DirectoryCategory;
  description: string;
  district: string;
  addressCode: string;
  locationId: string;
  aliases?: string[];
}

export interface NewspaperArticle {
  id: string;
  section: string;
  headline: string;
  subheadline?: string;
  byline?: string;
  body: string;
  imageUrl?: string;
  imageCaption?: string;
}

export interface CaseNewspaper {
  publicationName: string;
  date: string;
  edition: string;
  articles: NewspaperArticle[];
}

export interface MasterPathStep {
  locationId: string;
  reason: string;
}

export interface QuestionOption {
  id: string;
  label: string;
}

export interface SolutionQuestion {
  id: string;
  tier: QuestionTier;
  prompt: string;
  weight: number;
  type: QuestionType;
  options?: QuestionOption[];
  correctOptionId?: string;
  expectedAnswer: string;
  explanation: string;
}

export interface CaseSolution {
  summary: string;
  masterPath: MasterPathStep[];
  questions: SolutionQuestion[];
}

export interface CasePackage {
  meta: CaseMeta;
  locations: Record<string, CaseLocation>;
  directory: DirectoryEntry[];
  newspaper: CaseNewspaper;
  solution: CaseSolution;
}
