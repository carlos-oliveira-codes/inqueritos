import type { CaseLocation, CaseMeta, DocType } from '../types/case';

/**
 * Motor de Funções Assimétricas (preparação para o Multiplayer / Supabase — Fase 5).
 *
 * Regras fixas:
 *  - O Briefing e o `meta.startingLocationId` são sempre abertos a todos.
 *  - O `boletim` (documento-base da ocorrência) não pertence a nenhuma função: aberto a todos.
 *  - A aba Jornal é atribuída a uma função por divisão (`newspaper: true`).
 *  - `activeRoleId === null` (modo Solo) libera 100% do conteúdo.
 */
export type TeamSize = 2 | 3 | 4;

export interface RoleDef {
  id: string;
  /** Nome completo da função (usado no crachá). */
  label: string;
  description: string;
  docTypes: DocType[];
  /** Esta função tem acesso à aba Jornal. */
  newspaper: boolean;
}

export const ROLE_SETS: Record<TeamSize, RoleDef[]> = {
  2: [
    {
      id: 'campo_oitivas',
      label: 'Agente de Campo & Oitivas',
      description: 'Colhe depoimentos e examina as cenas em campo.',
      docTypes: ['depoimento', 'relatorio_campo'],
      newspaper: false,
    },
    {
      id: 'analise_pericia',
      label: 'Analista & Perícia',
      description: 'Interpreta laudos, registros digitais e a imprensa.',
      docTypes: ['laudo_pericial', 'registro_digital'],
      newspaper: true,
    },
  ],
  3: [
    {
      id: 'interrogatorio',
      label: 'Policial de Interrogatório',
      description: 'Conduz as oitivas e toma os depoimentos.',
      docTypes: ['depoimento'],
      newspaper: false,
    },
    {
      id: 'campo',
      label: 'Policial de Campo',
      description: 'Vistoria cenas e acompanha a imprensa local.',
      docTypes: ['relatorio_campo'],
      newspaper: true,
    },
    {
      id: 'pesquisador',
      label: 'Pesquisador & Perito',
      description: 'Analisa laudos periciais e consulta registros digitais.',
      docTypes: ['laudo_pericial', 'registro_digital'],
      newspaper: false,
    },
  ],
  4: [
    {
      id: 'interrogatorio',
      label: 'Policial de Interrogatório',
      description: 'Conduz as oitivas e toma os depoimentos.',
      docTypes: ['depoimento'],
      newspaper: false,
    },
    {
      id: 'campo',
      label: 'Policial de Campo',
      description: 'Vistoria cenas e acompanha a imprensa local.',
      docTypes: ['relatorio_campo'],
      newspaper: true,
    },
    {
      id: 'perito',
      label: 'Perito Criminal',
      description: 'Responsável pelos laudos periciais.',
      docTypes: ['laudo_pericial'],
      newspaper: false,
    },
    {
      id: 'inteligencia',
      label: 'Analista de Inteligência',
      description: 'Responsável pelos registros digitais.',
      docTypes: ['registro_digital'],
      newspaper: false,
    },
  ],
};

export const DEFAULT_MAX_PLAYERS = 3;

/** Documentos sem dono: abertos a qualquer função. */
const SHARED_DOC_TYPES: DocType[] = ['boletim'];

export function getMaxPlayers(meta: Pick<CaseMeta, 'maxPlayers'>): number {
  return meta.maxPlayers ?? DEFAULT_MAX_PLAYERS;
}

export function getRoleSet(teamSize: TeamSize): RoleDef[] {
  return ROLE_SETS[teamSize];
}

export function findRole(
  roleId: string | null | undefined,
  teamSize: TeamSize
): RoleDef | null {
  if (!roleId) return null;
  return ROLE_SETS[teamSize].find((r) => r.id === roleId) ?? null;
}

/** Tamanhos de equipe suportados por um caso (2 até `maxPlayers`). */
export function getAvailableTeamSizes(maxPlayers: number): TeamSize[] {
  return ([2, 3, 4] as TeamSize[]).filter((n) => n <= maxPlayers);
}

export function resolveLocationDocType(location: CaseLocation): DocType {
  if (location.docType) return location.docType;
  return location.type === 'crime_scene' ? 'relatorio_campo' : 'depoimento';
}

/**
 * Se o local estiver restrito para a função ativa, devolve a função dona
 * (para o selo "ACESSO RESTRITO — APENAS [FUNÇÃO]"); caso contrário, `null`.
 */
export function getLocationOwnerIfRestricted(
  role: RoleDef | null,
  teamSize: TeamSize,
  location: CaseLocation,
  meta: Pick<CaseMeta, 'startingLocationId'>
): RoleDef | null {
  if (!role) return null;
  if (meta.startingLocationId && meta.startingLocationId === location.id) return null;
  const docType = resolveLocationDocType(location);
  if (SHARED_DOC_TYPES.includes(docType)) return null;
  if (role.docTypes.includes(docType)) return null;
  return ROLE_SETS[teamSize].find((r) => r.docTypes.includes(docType)) ?? null;
}

/** Função dona do Jornal se a função ativa não tiver acesso; senão `null`. */
export function getNewspaperOwnerIfRestricted(
  role: RoleDef | null,
  teamSize: TeamSize
): RoleDef | null {
  if (!role || role.newspaper) return null;
  return ROLE_SETS[teamSize].find((r) => r.newspaper) ?? null;
}

export function restrictionLabel(owner: RoleDef): string {
  return `ACESSO RESTRITO — APENAS ${owner.label.toUpperCase()}`;
}
