import type { CaseLocation, CaseMeta, DocType } from '../../types/case';

export interface DocumentProps {
  location: CaseLocation;
  meta: CaseMeta;
  visitNumber: number | null;
}

export const DOC_TYPE_LABELS: Record<DocType, string> = {
  depoimento: 'Depoimento',
  laudo_pericial: 'Laudo Pericial',
  relatorio_campo: 'Relatório de Campo',
  registro_digital: 'Registro Digital',
  boletim: 'Boletim de Ocorrência',
};

/** Inferência para arquivos 1.0 antigos sem docType (ver DATA_SCHEMA.md §2.2). */
export function resolveDocType(location: CaseLocation): DocType {
  if (location.docType) return location.docType;
  return location.type === 'crime_scene' ? 'relatorio_campo' : 'depoimento';
}

/** Protocolo derivado (não faz parte do schema): PROT. DEMO-01-12WC/1889 */
export function buildProtocol(meta: CaseMeta, location: CaseLocation): string {
  const code = location.addressCode.replace(/\s+/g, '');
  const year = meta.date.slice(0, 4);
  return `PROT. ${meta.caseNumber}-${code}/${year}`;
}

export function pad2(n: number): string {
  return String(n).padStart(2, '0');
}
