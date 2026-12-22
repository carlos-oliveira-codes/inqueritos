import type { DirectoryCategory, Difficulty, LocationType } from '../types/case';

/**
 * Normalize string for accent-insensitive, case-insensitive search.
 */
export function normalizeForSearch(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  iniciante: 'Iniciante',
  intermediario: 'Intermediário',
  avancado: 'Avançado',
};

export const CATEGORY_LABELS: Record<DirectoryCategory, string> = {
  person: 'Pessoas',
  business: 'Estabelecimentos',
  institution: 'Instituições',
  informant: 'Informantes',
};

export const CATEGORY_SINGULAR_LABELS: Record<DirectoryCategory, string> = {
  person: 'Pessoa',
  business: 'Estabelecimento',
  institution: 'Instituição',
  informant: 'Informante',
};

export const LOCATION_TYPE_LABELS: Record<LocationType, string> = {
  crime_scene: 'Cena do Crime',
  residence: 'Residência',
  business: 'Estabelecimento',
  institution: 'Instituição',
  informant: 'Informante',
};
