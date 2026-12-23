import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  Check,
  ChevronDown,
  ChevronUp,
  Info,
  ZoomIn,
} from 'lucide-react';
import type { CaseNewspaper, NewspaperArticle } from '../types/case';
import type { CaseSession } from '../types/session';
import { Paper, Stamp } from '../components/paper';
import { splitParagraphs } from '../components/RichText';
import { GlossaryInline } from '../components/GlossaryText';
import { RestrictedSeal } from '../components/RestrictedSeal';
import { ImageLightbox, type LightboxImage } from '../components/ImageLightbox';
import { PinEvidenceButton } from '../components/board/PinEvidenceButton';
import { articleSourceKey } from '../services/boardModel';
import { resolvePublicUrl } from '../utils/assets';

interface NewspaperViewProps {
  newspaper: CaseNewspaper;
  session: CaseSession;
  onToggleReadArticle: (articleId: string) => void;
  onToggleStarArticle: (articleId: string) => void;
  /** Rótulo de restrição da aba Jornal para a função ativa, ou null. */
  restriction?: string | null;
}

export const NewspaperView: React.FC<NewspaperViewProps> = ({
  newspaper,
  session,
  onToggleReadArticle,
  onToggleStarArticle,
  restriction = null,
}) => {
  const [inspectingPhoto, setInspectingPhoto] = useState<LightboxImage | null>(null);

  const sections = useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];
    for (const art of newspaper.articles) {
      if (!seen.has(art.section)) {
        seen.add(art.section);
        list.push(art.section);
      }
    }
    return list;
  }, [newspaper.articles]);

  const [selectedSection, setSelectedSection] = useState<string>('ALL');
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    if (newspaper.articles.length <= 4) {
      for (const a of newspaper.articles) initial[a.id] = true;
    } else if (newspaper.articles[0]) {
      initial[newspaper.articles[0].id] = true;
    }
    return initial;
  });

  React.useEffect(() => {
    setSelectedSection('ALL');
    const next: Record<string, boolean> = {};
    if (newspaper.articles.length <= 4) {
      for (const a of newspaper.articles) next[a.id] = true;
    } else if (newspaper.articles[0]) {
      next[newspaper.articles[0].id] = true;
    }
    setExpandedIds(next);
  }, [newspaper]);

  const groupedBySection = useMemo(() => {
    const map = new Map<string, NewspaperArticle[]>();
    const filtered =
      selectedSection === 'ALL'
        ? newspaper.articles
        : newspaper.articles.filter((a) => a.section === selectedSection);

    for (const article of filtered) {
      const bucket = map.get(article.section) ?? [];
      bucket.push(article);
      map.set(article.section, bucket);
    }
    return Array.from(map.entries());
  }, [newspaper.articles, selectedSection]);

  const readCount = newspaper.articles.filter((a) =>
    session.readArticleIds.includes(a.id)
  ).length;
  const starredCount = newspaper.articles.filter((a) =>
    session.starredArticleIds.includes(a.id)
  ).length;

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // Rastreador único para toda a edição do jornal (destaca só a primeira aparição de cada termo)
  const seenGlossary = new Set<string>();

  if (restriction) {
    return (
      <div className="border border-asphalt-700 bg-asphalt-900 px-5 py-14 text-center">
        <RestrictedSeal label={restriction} className="!text-xs" />
        <p className="mt-4 font-display text-xl font-semibold uppercase tracking-wide text-parchment-50">
          Jornal fora da sua alçada
        </p>
        <p className="mx-auto mt-2 max-w-md text-sm text-parchment-300">
          A leitura da imprensa foi atribuída a outra função da Força-Tarefa. Peça a esse colega que compartilhe o que encontrou.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Desk Utility Strip (above the physical broadsheet) */}
      <div className="flex flex-col gap-3 border border-asphalt-700 bg-asphalt-900 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] uppercase tracking-[0.12em]">
          <span className="inline-flex items-center gap-1.5 text-steel-400">
            <Info className="h-3.5 w-3.5" />
            Leitura livre — não conta como pista
          </span>
          <span className="hidden text-asphalt-600 sm:inline">|</span>
          <span className="text-parchment-300">
            Lidos:{' '}
            <strong className="text-parchment-50">
              {readCount}/{newspaper.articles.length}
            </strong>
          </span>
          {starredCount > 0 && (
            <>
              <span className="text-asphalt-600">·</span>
              <span className="text-brass-300">
                Relevantes: <strong>{starredCount}</strong>
              </span>
            </>
          )}
        </div>

        {/* Section Filter Buttons (when multiple sections exist) */}
        {sections.length > 1 && (
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedSection('ALL')}
              className={`cursor-pointer border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] transition ${
                selectedSection === 'ALL'
                  ? 'border-brass-500/70 bg-brass-500/15 text-brass-300'
                  : 'border-asphalt-600 bg-asphalt-850 text-parchment-300 hover:text-parchment-50'
              }`}
            >
              Todas ({newspaper.articles.length})
            </button>
            {sections.map((sec) => {
              const count = newspaper.articles.filter((a) => a.section === sec).length;
              const active = selectedSection === sec;
              return (
                <button
                  key={sec}
                  type="button"
                  onClick={() => setSelectedSection(sec)}
                  className={`cursor-pointer border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] transition ${
                    active
                      ? 'border-brass-500/70 bg-brass-500/15 text-brass-300'
                      : 'border-asphalt-600 bg-asphalt-850 text-parchment-300 hover:text-parchment-50'
                  }`}
                >
                  {sec} ({count})
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Physical Broadsheet / Press Clipping on the Dark Desk */}
      <Paper clip className="px-5 pb-10 pt-9 sm:px-10 sm:pb-12 sm:pt-11">
        {/* Classic Broadsheet Masthead with Double Ink Rules */}
        <header className="text-center">
          <p className="font-serif text-xs uppercase tracking-[0.26em] text-ink-soft">
            Edição Impressa · Recorte de Arquivo
          </p>

          <div className="mt-2.5 border-t border-ink pt-[2px]">
            <div className="border-t-2 border-ink" />
          </div>

          <h2 className="my-3.5 font-serif text-3xl font-bold uppercase tracking-[0.06em] text-ink sm:text-5xl">
            {newspaper.publicationName}
          </h2>

          <div className="border-t-2 border-ink pt-[2px]">
            <div className="border-t border-ink" />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-ink py-2 font-mono text-[11px] uppercase tracking-[0.12em] text-ink">
            <span>{newspaper.date}</span>
            <span className="font-semibold">{newspaper.edition}</span>
            <span>
              {newspaper.articles.length}{' '}
              {newspaper.articles.length === 1 ? 'Matéria' : 'Matérias'}
            </span>
          </div>
        </header>

        {/* Sections & Articles */}
        <div className="mt-7 space-y-9">
          {groupedBySection.map(([sectionName, articles]) => {
            const isSingleArticle = articles.length === 1;

            return (
              <section key={sectionName} className="space-y-5">
                <div className="flex items-center gap-3">
                  <span className="bg-ink px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-paper-sulfite">
                    {sectionName}
                  </span>
                  <div className="h-[2px] flex-1 border-y border-ink/50" />
                </div>

                <div
                  className={
                    isSingleArticle
                      ? 'space-y-6'
                      : 'grid gap-x-8 gap-y-8 lg:grid-cols-2 lg:divide-x lg:divide-ink/20'
                  }
                >
                  {articles.map((article, idx) => {
                    const isExpanded = Boolean(expandedIds[article.id]);
                    const isRead = session.readArticleIds.includes(article.id);
                    const isStarred = session.starredArticleIds.includes(article.id);
                    const paragraphs = splitParagraphs(article.body);
                    const resolvedPhotoUrl = article.imageUrl
                      ? resolvePublicUrl(article.imageUrl)
                      : '';
                    const hasPhoto = resolvedPhotoUrl.length > 0;

                    return (
                      <article
                        key={article.id}
                        className={`relative transition ${
                          !isSingleArticle && idx % 2 === 1 ? 'lg:pl-8' : ''
                        } ${
                          isStarred
                            ? 'border-l-4 border-tape bg-tape/10 py-3 pl-4 pr-2'
                            : 'border-b border-ink/20 pb-6 last:border-b-0'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <button
                            type="button"
                            onClick={() => toggleExpand(article.id)}
                            className="flex-1 cursor-pointer text-left focus:outline-none"
                          >
                            <h3
                              className={`font-serif font-bold leading-[1.16] text-ink ${
                                isSingleArticle
                                  ? 'text-2xl sm:text-3xl'
                                  : 'text-xl sm:text-2xl'
                              }`}
                            >
                              {article.headline}
                            </h3>

                            {article.subheadline && (
                              <p className="mt-2 font-serif text-[1.02rem] italic leading-snug text-ink-soft">
                                {article.subheadline}
                              </p>
                            )}

                            {article.byline && (
                              <p className="mt-2.5 flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-soft">
                                <span className="inline-block h-px w-5 bg-ink/50" />
                                {article.byline}
                              </p>
                            )}
                          </button>

                          <div className="flex shrink-0 flex-col items-end gap-1.5">
                            <div className="flex flex-wrap items-center justify-end gap-1.5">
                              {isRead && (
                                <Stamp
                                  tone="steel"
                                  rotate={-4}
                                  className="!px-2 !py-0.5 !text-[10px]"
                                >
                                  Lido
                                </Stamp>
                              )}
                              {isStarred && (
                                <Stamp
                                  tone="red"
                                  rotate={3}
                                  className="!px-2 !py-0.5 !text-[10px]"
                                >
                                  Relevante
                                </Stamp>
                              )}
                            </div>

                            {newspaper.articles.length > 1 && (
                              <button
                                type="button"
                                onClick={() => toggleExpand(article.id)}
                                className="cursor-pointer border border-ink/30 bg-paper-sulfite/70 p-1 text-ink-soft transition hover:border-ink hover:text-ink"
                                aria-label={
                                  isExpanded ? 'Recolher matéria' : 'Expandir matéria'
                                }
                              >
                                {isExpanded ? (
                                  <ChevronUp className="h-3.5 w-3.5" />
                                ) : (
                                  <ChevronDown className="h-3.5 w-3.5" />
                                )}
                              </button>
                            )}
                          </div>
                        </div>

                        {isExpanded && (
                          <div className="mt-4 border-t border-ink/25 pt-4">
                            {/* Fotografia de Imprensa P&B (opcional, integrada à coluna e clicável) */}
                            {hasPhoto && (
                              <figure className="mb-5 border border-ink/60 bg-paper-kraft/35 p-2">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setInspectingPhoto({
                                      src: resolvedPhotoUrl,
                                      label: article.headline,
                                      caption: article.imageCaption,
                                      badge: `${newspaper.publicationName.toUpperCase()} · ${article.section.toUpperCase()}`,
                                      variant: 'press',
                                    })
                                  }
                                  className="group relative block w-full cursor-pointer overflow-hidden border border-ink/40 bg-asphalt-950 focus:outline-none"
                                  aria-label={`Ampliar fotografia da matéria: ${article.headline}`}
                                >
                                  <img
                                    src={resolvedPhotoUrl}
                                    alt={article.imageCaption ?? article.headline}
                                    loading="lazy"
                                    className="max-h-72 w-full object-cover grayscale contrast-[1.28] brightness-[0.95] transition-transform duration-200 group-hover:scale-[1.02]"
                                  />
                                  {/* Granulação sutil de impressão de jornal */}
                                  <span
                                    aria-hidden="true"
                                    className="pointer-events-none absolute inset-0 opacity-35 mix-blend-multiply"
                                    style={{ backgroundImage: 'var(--noise-paper)' }}
                                  />
                                  <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 border border-brass-400/80 bg-asphalt-950/90 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-brass-300 transition group-hover:bg-brass-500 group-hover:text-ink">
                                    <ZoomIn className="h-3 w-3" />
                                    Ampliar Foto
                                  </span>
                                </button>
                                {article.imageCaption && (
                                  <figcaption className="mt-2 border-t border-ink/20 pt-1.5 font-serif text-xs italic leading-snug text-ink-soft">
                                    {article.imageCaption}
                                  </figcaption>
                                )}
                                {isRead && (
                                  <PinEvidenceButton
                                    className="mt-2"
                                    draft={{
                                      sourceKey: articleSourceKey(article.id),
                                      imageUrl: article.imageUrl ?? '',
                                      label: article.headline,
                                      caption: article.imageCaption ?? article.headline,
                                      origin: 'JORNAL',
                                      kind: 'jornal',
                                    }}
                                  />
                                )}
                              </figure>
                            )}

                            {/* Corpo da matéria com glossário na primeira aparição */}
                            <div
                              className={`space-y-3.5 font-serif text-[1.04rem] leading-[1.78] text-ink ${
                                isSingleArticle
                                  ? 'md:columns-2 md:gap-8 md:[column-rule:1px_solid_rgba(26,27,30,0.22)]'
                                  : ''
                              }`}
                            >
                              {paragraphs.map((paragraph, pIdx) => (
                                <p
                                  key={pIdx}
                                  className={`whitespace-pre-line ${
                                    pIdx === 0
                                      ? 'first-letter:float-left first-letter:mr-2 first-letter:mt-1 first-letter:font-serif first-letter:text-4xl first-letter:font-bold first-letter:leading-[0.82] first-letter:text-ink'
                                      : ''
                                  }`}
                                >
                                  <GlossaryInline
                                    text={paragraph}
                                    tone="ink"
                                    seenIds={seenGlossary}
                                  />
                                </p>
                              ))}
                            </div>

                            {/* Tactile Physical Markings / Stamp Controls */}
                            <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-dashed border-ink/30 pt-3.5">
                              <button
                                type="button"
                                onClick={() => onToggleReadArticle(article.id)}
                                aria-pressed={isRead}
                                className={`inline-flex cursor-pointer items-center gap-1.5 border px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] transition ${
                                  isRead
                                    ? 'border-steel bg-steel text-paper-sulfite'
                                    : 'border-ink/40 bg-transparent text-ink hover:border-ink hover:bg-ink/5'
                                }`}
                              >
                                <Check className="h-3.5 w-3.5" />
                                {isRead ? 'Carimbado: Lido' : 'Carimbar como Lido'}
                              </button>

                              <button
                                type="button"
                                onClick={() => onToggleStarArticle(article.id)}
                                aria-pressed={isStarred}
                                className={`inline-flex cursor-pointer items-center gap-1.5 border px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] transition ${
                                  isStarred
                                    ? 'border-stamp bg-stamp text-paper-sulfite'
                                    : 'border-ink/40 bg-transparent text-ink hover:border-stamp hover:text-stamp'
                                }`}
                              >
                                <Bookmark
                                  className={`h-3.5 w-3.5 ${
                                    isStarred ? 'fill-current' : ''
                                  }`}
                                />
                                {isStarred ? 'Marcado: Relevante' : 'Marcar como Relevante'}
                              </button>
                            </div>
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>

        {/* Broadsheet Footer */}
        <footer className="mt-10 flex flex-wrap items-center justify-between gap-2 border-t-2 border-double border-ink pt-3 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-soft">
          <span>{newspaper.publicationName}</span>
          <span>Impresso e anexado ao inquérito</span>
        </footer>
      </Paper>

      <ImageLightbox image={inspectingPhoto} onClose={() => setInspectingPhoto(null)} />
    </div>
  );
};
