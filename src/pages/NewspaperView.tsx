import React, { useMemo, useState } from 'react';
import { Bookmark, CheckCircle2, ChevronDown, ChevronUp, Info } from 'lucide-react';
import type { CaseNewspaper, NewspaperArticle } from '../types/case';
import type { CaseSession } from '../types/session';
import { RichText } from '../components/RichText';

interface NewspaperViewProps {
  newspaper: CaseNewspaper;
  session: CaseSession;
  onToggleReadArticle: (articleId: string) => void;
  onToggleStarArticle: (articleId: string) => void;
}

export const NewspaperView: React.FC<NewspaperViewProps> = ({
  newspaper,
  session,
  onToggleReadArticle,
  onToggleStarArticle,
}) => {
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
    // Expand articles automatically if the edition has 4 or fewer articles
    if (newspaper.articles.length <= 4) {
      for (const a of newspaper.articles) {
        initial[a.id] = true;
      }
    } else if (newspaper.articles[0]) {
      initial[newspaper.articles[0].id] = true;
    }
    return initial;
  });

  // Reset expanded map when newspaper changes (e.g. imported case)
  React.useEffect(() => {
    setSelectedSection('ALL');
    const next: Record<string, boolean> = {};
    if (newspaper.articles.length <= 4) {
      for (const a of newspaper.articles) {
        next[a.id] = true;
      }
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

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-6">
      {/* Editorial Masthead */}
      <header className="dossier-card rounded-2xl px-5 py-6 text-center sm:px-8 sm:py-8">
        <div className="mx-auto max-w-2xl">
          <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-brass-400">
            Imprensa do Dia
          </p>
          <h2 className="mt-2 font-editorial text-3xl font-bold tracking-tight text-parchment-50 sm:text-5xl">
            {newspaper.publicationName}
          </h2>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 border-y border-parchment-200/15 py-2.5 font-mono text-xs text-parchment-300">
            <span>{newspaper.date}</span>
            <span className="text-brass-500">•</span>
            <span>{newspaper.edition}</span>
          </div>
          <p className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-[11px] text-emerald-300">
            <Info className="h-3.5 w-3.5" />
            Ler o jornal é livre e não conta como pista seguida.
          </p>
        </div>
      </header>

      {/* Section Filter Tabs */}
      {sections.length > 1 && (
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedSection('ALL')}
            className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
              selectedSection === 'ALL'
                ? 'border-brass-500/50 bg-brass-500/15 text-brass-300'
                : 'border-parchment-200/12 bg-noir-900 text-parchment-300 hover:bg-noir-850'
            }`}
          >
            Todas as Seções ({newspaper.articles.length})
          </button>
          {sections.map((sec) => {
            const count = newspaper.articles.filter((a) => a.section === sec).length;
            const active = selectedSection === sec;
            return (
              <button
                key={sec}
                type="button"
                onClick={() => setSelectedSection(sec)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                  active
                    ? 'border-brass-500/50 bg-brass-500/15 text-brass-300'
                    : 'border-parchment-200/12 bg-noir-900 text-parchment-300 hover:bg-noir-850'
                }`}
              >
                {sec} ({count})
              </button>
            );
          })}
        </div>
      )}

      {/* Articles grouped by Section */}
      <div className="space-y-8">
        {groupedBySection.map(([sectionName, articles]) => (
          <section key={sectionName} className="space-y-4">
            <div className="flex items-center gap-3">
              <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-brass-400">
                Seção: {sectionName}
              </h3>
              <div className="h-px flex-1 bg-parchment-200/12" />
            </div>

            <div className="space-y-4">
              {articles.map((article) => {
                const isExpanded = Boolean(expandedIds[article.id]);
                const isRead = session.readArticleIds.includes(article.id);
                const isStarred = session.starredArticleIds.includes(article.id);

                return (
                  <article
                    key={article.id}
                    className={`dossier-card overflow-hidden rounded-2xl transition ${
                      isStarred ? 'border-brass-500/40' : ''
                    }`}
                  >
                    {/* Article Header */}
                    <div className="p-5 sm:p-7">
                      <div className="flex items-start justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => toggleExpand(article.id)}
                          className="flex-1 text-left"
                        >
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded border border-parchment-200/15 bg-noir-950/70 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-parchment-300">
                              {article.section}
                            </span>
                            {isRead && (
                              <span className="inline-flex items-center gap-1 font-mono text-[10px] text-emerald-400">
                                <CheckCircle2 className="h-3 w-3" />
                                Lido
                              </span>
                            )}
                            {isStarred && (
                              <span className="inline-flex items-center gap-1 font-mono text-[10px] text-brass-300">
                                <Bookmark className="h-3 w-3 fill-brass-400" />
                                Relevante
                              </span>
                            )}
                          </div>

                          <h4 className="mt-2.5 font-editorial text-xl font-bold leading-snug text-parchment-50 sm:text-2xl">
                            {article.headline}
                          </h4>

                          {article.subheadline && (
                            <p className="mt-1.5 font-editorial text-base italic text-parchment-300">
                              {article.subheadline}
                            </p>
                          )}

                          {article.byline && (
                            <p className="mt-2 font-mono text-[11px] uppercase tracking-wider text-parchment-400">
                              {article.byline}
                            </p>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => toggleExpand(article.id)}
                          className="shrink-0 rounded-lg border border-parchment-200/10 bg-noir-850 p-2 text-parchment-300 transition hover:bg-noir-800 hover:text-parchment-50"
                          aria-label={isExpanded ? 'Recolher artigo' : 'Expandir artigo'}
                        >
                          {isExpanded ? (
                            <ChevronUp className="h-4 w-4" />
                          ) : (
                            <ChevronDown className="h-4 w-4" />
                          )}
                        </button>
                      </div>

                      {isExpanded && (
                        <div className="mt-5 border-t border-parchment-200/10 pt-5">
                          <div className="mx-auto max-w-prose">
                            <RichText text={article.body} />
                          </div>

                          {/* Article actions */}
                          <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-parchment-200/10 pt-4">
                            <button
                              type="button"
                              onClick={() => onToggleReadArticle(article.id)}
                              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                                isRead
                                  ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                                  : 'border-parchment-200/15 bg-noir-850 text-parchment-300 hover:bg-noir-800'
                              }`}
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              {isRead ? 'Marcado como lido' : 'Marcar como lido'}
                            </button>

                            <button
                              type="button"
                              onClick={() => onToggleStarArticle(article.id)}
                              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                                isStarred
                                  ? 'border-brass-500/45 bg-brass-500/15 text-brass-300'
                                  : 'border-parchment-200/15 bg-noir-850 text-parchment-300 hover:bg-noir-800'
                              }`}
                            >
                              <Bookmark
                                className={`h-3.5 w-3.5 ${isStarred ? 'fill-brass-400' : ''}`}
                              />
                              {isStarred ? 'Marcado como relevante' : 'Marcar como relevante'}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
};
