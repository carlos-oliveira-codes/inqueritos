import type { CaseCatalog } from '../types/catalog';

export interface CatalogValidationResult {
  valid: boolean;
  errors: string[];
  catalog?: CaseCatalog;
}

const SLUG_REGEX = /^[a-z0-9-]+$/;
const STATE_REGEX = /^[A-Z]{2}$/;
const DIFFICULTIES = new Set(['iniciante', 'intermediario', 'avancado']);
const STATUSES = new Set(['available', 'locked', 'coming_soon']);

function isObj(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}
function nonEmpty(v: unknown): v is string {
  return typeof v === 'string' && v.trim().length > 0;
}
function inRange(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 100;
}

/** Valida catalog.json conforme DATA_SCHEMA.md §0.4 (regras 1 a 6). */
export function validateCatalog(raw: unknown): CatalogValidationResult {
  const errors: string[] = [];

  if (!isObj(raw)) {
    return { valid: false, errors: ['catalog.json: o arquivo deve conter um objeto raiz.'] };
  }
  if (raw.catalogVersion !== '1.0') {
    errors.push(
      `catalogVersion: deve ser "1.0" (recebido: ${JSON.stringify(raw.catalogVersion)}).`
    );
  }
  if (!Array.isArray(raw.offices) || raw.offices.length < 1) {
    errors.push('offices: deve ser um array com pelo menos 1 escritório.');
    return { valid: false, errors };
  }

  const officeIds = new Set<string>();
  const caseIds = new Set<string>();

  raw.offices.forEach((office, i) => {
    const p = `offices[${i}]`;
    if (!isObj(office)) {
      errors.push(`${p}: deve ser um objeto.`);
      return;
    }

    if (!nonEmpty(office.id) || !SLUG_REGEX.test(office.id)) {
      errors.push(`${p}.id: slug obrigatório (^[a-z0-9-]+$).`);
    } else if (officeIds.has(office.id)) {
      errors.push(`${p}.id: "${office.id}" duplicado no catálogo.`);
    } else {
      officeIds.add(office.id);
    }

    for (const f of ['city', 'fieldOffice'] as const) {
      if (!nonEmpty(office[f])) errors.push(`${p}.${f}: campo obrigatório ausente ou vazio.`);
    }
    if (typeof office.state !== 'string' || !STATE_REGEX.test(office.state)) {
      errors.push(`${p}.state: deve ser a sigla USPS com 2 letras maiúsculas (ex.: "NM").`);
    }
    if (typeof office.difficulty !== 'string' || !DIFFICULTIES.has(office.difficulty)) {
      errors.push(`${p}.difficulty: deve ser "iniciante", "intermediario" ou "avancado".`);
    }
    if (
      !Array.isArray(office.coordinates) ||
      office.coordinates.length !== 2 ||
      !inRange(office.coordinates[0]) ||
      !inRange(office.coordinates[1])
    ) {
      errors.push(`${p}.coordinates: deve ser um par [x, y] com dois números entre 0 e 100.`);
    }

    if (!Array.isArray(office.cases)) {
      errors.push(`${p}.cases: deve ser um array (pode ser vazio).`);
      return;
    }
    office.cases.forEach((c, j) => {
      const cp = `${p}.cases[${j}]`;
      if (!isObj(c)) {
        errors.push(`${cp}: deve ser um objeto.`);
        return;
      }
      if (!nonEmpty(c.id) || !SLUG_REGEX.test(c.id)) {
        errors.push(`${cp}.id: slug obrigatório, igual ao meta.id do caso (^[a-z0-9-]+$).`);
      } else if (caseIds.has(c.id)) {
        errors.push(`${cp}.id: "${c.id}" duplicado no catálogo.`);
      } else {
        caseIds.add(c.id);
      }
      for (const f of ['title', 'caseNumber'] as const) {
        if (!nonEmpty(c[f])) errors.push(`${cp}.${f}: campo obrigatório ausente ou vazio.`);
      }
      if (typeof c.status !== 'string' || !STATUSES.has(c.status)) {
        errors.push(`${cp}.status: deve ser "available", "locked" ou "coming_soon".`);
      } else if (c.status === 'available' && !nonEmpty(c.filePath)) {
        errors.push(`${cp}.filePath: obrigatório quando status é "available".`);
      }
      if (c.filePath !== undefined && typeof c.filePath !== 'string') {
        errors.push(`${cp}.filePath: deve ser uma string quando informado.`);
      }
    });
  });

  if (errors.length > 0) return { valid: false, errors };
  return { valid: true, errors: [], catalog: raw as unknown as CaseCatalog };
}
