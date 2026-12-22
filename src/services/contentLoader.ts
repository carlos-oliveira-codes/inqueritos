import type { CasePackage } from '../types/case';
import type { CaseCatalog, CatalogCase } from '../types/catalog';
import { parseAndValidateCaseJson } from './caseValidator';
import { validateCatalog } from './catalogValidator';

/** Erro com lista de mensagens detalhadas (exibidas na interface). */
export class ContentLoadError extends Error {
  details: string[];
  constructor(message: string, details: string[] = []) {
    super(message);
    this.name = 'ContentLoadError';
    this.details = details;
  }
}

function publicUrl(path: string): string {
  const base = import.meta.env.BASE_URL ?? '/';
  return `${base.replace(/\/$/, '')}/${path.replace(/^\//, '')}`;
}

async function fetchText(path: string, label: string): Promise<string> {
  let response: Response;
  try {
    response = await fetch(publicUrl(path), { cache: 'no-cache' });
  } catch {
    throw new ContentLoadError(`Não foi possível acessar ${label}.`, [
      `Falha de rede ao buscar "${path}".`,
    ]);
  }
  if (!response.ok) {
    throw new ContentLoadError(`Arquivo não encontrado: ${label}.`, [
      `GET ${path} respondeu ${response.status}. Confira o caminho em public/.`,
    ]);
  }
  return response.text();
}

export async function loadCatalog(): Promise<CaseCatalog> {
  const text = await fetchText('cases/catalog.json', 'o catálogo de casos');
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch (err) {
    throw new ContentLoadError('catalog.json contém JSON inválido.', [
      err instanceof Error ? err.message : 'erro de sintaxe desconhecido',
    ]);
  }
  const result = validateCatalog(parsed);
  if (!result.valid || !result.catalog) {
    throw new ContentLoadError('catalog.json não segue o formato esperado.', result.errors);
  }
  return result.catalog;
}

export async function loadCase(entry: CatalogCase): Promise<CasePackage> {
  if (entry.status !== 'available' || !entry.filePath) {
    throw new ContentLoadError('Este arquivo ainda não está disponível.');
  }
  const text = await fetchText(entry.filePath, `o caso ${entry.caseNumber}`);
  const result = parseAndValidateCaseJson(text);
  if (!result.valid || !result.caseData) {
    throw new ContentLoadError(
      `O arquivo do caso ${entry.caseNumber} não passou na validação.`,
      result.errors
    );
  }
  if (result.caseData.meta.id !== entry.id) {
    throw new ContentLoadError(`O caso ${entry.caseNumber} está inconsistente com o catálogo.`, [
      `meta.id "${result.caseData.meta.id}" difere do id "${entry.id}" declarado em catalog.json.`,
    ]);
  }
  return result.caseData;
}
