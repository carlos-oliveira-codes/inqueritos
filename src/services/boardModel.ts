import type { CasePackage } from '../types/case';
import type {
  BoardNode,
  BoardState,
  CaseSession,
  EvidenceDraft,
  NoteTag,
} from '../types/session';
import type { RoleDef } from '../data/roles';

/** Autor do cartão (Força-Tarefa). Em modo Solo, tudo `undefined`. */
export interface BoardAuthor {
  createdByRole?: string;
  createdByName?: string;
}

export function authorFromRole(role: RoleDef | null): BoardAuthor {
  return role ? { createdByRole: role.id, createdByName: role.label } : {};
}

export function newBoardId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export const NOTE_TAGS: Array<{
  id: NoteTag;
  label: string;
  /** Cor do papel (inline para ficar independente do tema). */
  paper: string;
  /** Cor da faixa/etiqueta. */
  accent: string;
  accentText: string;
}> = [
  { id: 'nota', label: 'Nota', paper: '#E9E4D8', accent: '#1A1B1E', accentText: '#E9E4D8' },
  { id: 'suspeito', label: 'Suspeito', paper: '#D6C7A9', accent: '#B3261E', accentText: '#F3EFE4' },
  { id: 'alibi', label: 'Álibi', paper: '#C9D6E2', accent: '#3B5B78', accentText: '#F3EFE4' },
  { id: 'contradicao', label: 'Contradição', paper: '#F0D866', accent: '#1A1B1E', accentText: '#F0CC5E' },
];

export function getNoteTag(tag: NoteTag | undefined) {
  return NOTE_TAGS.find((t) => t.id === tag) ?? NOTE_TAGS[0];
}

export function createNoteNode(
  position: { x: number; y: number },
  author: BoardAuthor = {}
): BoardNode {
  return {
    id: newBoardId('note'),
    type: 'note',
    position,
    data: { title: '', text: '', tag: 'nota', ...author },
  };
}

export function createEvidenceNode(
  draft: EvidenceDraft,
  position: { x: number; y: number },
  author: BoardAuthor = {}
): BoardNode {
  return {
    id: newBoardId('evid'),
    type: 'evidence',
    position,
    data: {
      imageUrl: draft.imageUrl,
      label: draft.label,
      caption: draft.caption ?? draft.label,
      origin: draft.origin,
      kind: draft.kind,
      sourceKey: draft.sourceKey,
      ...author,
    },
  };
}

/** Posição em cascata para cartões criados fora do Quadro (botões "Fixar no Quadro"). */
export function nextAutoPosition(board: BoardState): { x: number; y: number } {
  const n = board.nodes.length;
  return { x: 40 + (n % 4) * 250, y: 40 + (Math.floor(n / 4) % 4) * 290 + (n % 2) * 14 };
}

export function pinnedSourceKeys(board: BoardState): string[] {
  const keys: string[] = [];
  for (const n of board.nodes) {
    if (n.type === 'evidence' && typeof n.data.sourceKey === 'string') keys.push(n.data.sourceKey);
  }
  return keys;
}

export const attachmentSourceKey = (locationId: string, attachmentId: string) =>
  `loc:${locationId}:${attachmentId}`;
export const articleSourceKey = (articleId: string) => `art:${articleId}`;

export interface PinnableEvidence {
  draft: EvidenceDraft;
  /** Rótulo da fonte (nome do local ou do jornal) */
  sourceLabel: string;
}

/**
 * Regra rígida de imagens liberadas para o Quadro:
 *  (a) anexos com imagem de locais JÁ VISITADOS cujo docType a função ativa pode ler;
 *  (b) fotos de matérias do Jornal JÁ LIDAS, se a função tiver acesso ao Jornal.
 * Nada de documentos não lidos ou restritos.
 */
export function listPinnableEvidence(
  caseData: CasePackage,
  session: CaseSession,
  isLocationRestricted: (locationId: string) => boolean,
  newspaperRestricted: boolean
): PinnableEvidence[] {
  const out: PinnableEvidence[] = [];

  for (const locId of session.visitedLocationIds) {
    const loc = caseData.locations[locId];
    if (!loc || isLocationRestricted(locId)) continue;
    for (const att of loc.attachments ?? []) {
      if (!att.imageUrl || !att.imageUrl.trim()) continue;
      out.push({
        sourceLabel: loc.name,
        draft: {
          sourceKey: attachmentSourceKey(loc.id, att.id),
          imageUrl: att.imageUrl,
          label: att.label,
          caption: att.caption ? `${att.label} — ${att.caption}` : att.label,
          origin: loc.addressCode,
          kind: att.kind,
        },
      });
    }
  }

  if (!newspaperRestricted) {
    const { publicationName } = caseData.newspaper;
    for (const art of caseData.newspaper.articles) {
      if (!art.imageUrl || !art.imageUrl.trim()) continue;
      if (!session.readArticleIds.includes(art.id)) continue;
      out.push({
        sourceLabel: publicationName,
        draft: {
          sourceKey: articleSourceKey(art.id),
          imageUrl: art.imageUrl,
          label: art.headline,
          caption: art.imageCaption ?? art.headline,
          origin: 'JORNAL',
          kind: 'jornal',
        },
      });
    }
  }

  return out;
}
