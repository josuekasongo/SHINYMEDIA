import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search as SearchIcon, FileText, ArrowRight, MapPin } from 'lucide-react';
import { useArticles } from '../../context/ArticleContext';
import { useSite } from '../../context/SiteContext';
import { extractSnippet, HighlightText, normalizeForSearch } from '../../utils/searchHighlight';

export default function Search() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const [query, setQuery] = useState(initialQuery);
  const [categoryFilter, setCategoryFilter] = useState('toutes');
  const { articles } = useArticles();
  const { categories: rawCategories, siteContent, services } = useSite();

  useEffect(() => {
    setQuery(searchParams.get('q') || '');
  }, [searchParams]);

  const trimmedQuery = query.trim();
  const normalizedQuery = normalizeForSearch(trimmedQuery);

  const publishedArticles = articles
    .filter((a) => (a.status || 'published') === 'published')
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  const categories = [
    'toutes',
    ...rawCategories
      .filter((c) => c.isActive !== false && c.path !== '/')
      .map((c) => c.name),
  ];

  const articleResults = publishedArticles.filter((article) => {
    const matchesCategory =
      categoryFilter === 'toutes' ||
      normalizeForSearch(article.category) === normalizeForSearch(categoryFilter);
    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;
    const haystack = normalizeForSearch(
      `${article.title} ${article.summary} ${article.content} ${article.category} ${article.author}`
    );
    return haystack.includes(normalizedQuery);
  });

  // Recherche également dans les pages dynamiques (À propos, Services, Contact, Autres)
  const pageMatches = [];
  if (normalizedQuery && categoryFilter === 'toutes') {
    const pageSources = [
      {
        id: 'page-apropos',
        title: 'À propos de SHINY MÉDIA',
        pageLabel: 'Page À propos',
        path: '/apropos',
        text: Object.values(siteContent.apropos || {}).join(' '),
      },
      {
        id: 'page-contact',
        title: 'Contactez-nous & Coordonnées',
        pageLabel: 'Page Contact',
        path: '/contact',
        text: Object.values(siteContent.contact || {}).join(' '),
      },
      {
        id: 'page-autres',
        title: siteContent.autres?.heroTitle || 'Autres & Découvertes',
        pageLabel: 'Page Autres',
        path: '/autres',
        text: Object.values(siteContent.autres || {}).join(' '),
      },
      {
        id: 'page-services',
        title: 'Nos Services & Méthodologie',
        pageLabel: 'Page Services',
        path: '/services',
        text: [
          ...Object.values(siteContent.services || {}),
          ...services
            .filter((s) => s.isActive !== false)
            .map((s) => `${s.name} ${s.desc} ${s.longDesc || ''} ${(s.details || []).join(' ')}`),
        ].join(' '),
      },
    ];

    for (const src of pageSources) {
      if (normalizeForSearch(`${src.title} ${src.text}`).includes(normalizedQuery)) {
        pageMatches.push({
          ...src,
          snippet: extractSnippet(src.text, trimmedQuery, 85),
        });
      }
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    if (trimmedQuery) {
      setSearchParams({ q: trimmedQuery });
    } else {
      setSearchParams({});
    }
  };

  const totalCount = articleResults.length + pageMatches.length;

  return (
    <div className="bg-slate-50 min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 md:p-8 shadow-sm mb-10">
          <span className="text-brand-accent font-sans font-bold uppercase tracking-widest text-xs">
            Exploration précise
          </span>
          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mt-1 mb-6">
            Rechercher sur tout le site
          </h1>

          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 font-sans">
            <div className="relative flex-1">
              <SearchIcon className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => {
                  const val = e.target.value;
                  setQuery(val);
                  if (val.trim()) {
                    setSearchParams({ q: val }, { replace: true });
                  } else {
                    setSearchParams({}, { replace: true });
                  }
                }}
                placeholder="Mot-clé, phrase, rubrique, service, auteur..."
                className="w-full pl-12 pr-4 py-3.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-brand-accent focus:ring-1 focus:ring-brand-accent text-sm text-slate-900"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-3.5 rounded-xl bg-brand-accent hover:bg-red-700 text-white font-bold text-sm transition-colors"
            >
              Rechercher
            </button>
          </form>

          <div className="flex flex-wrap gap-2 mt-5 font-sans">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-colors ${
                  categoryFilter === cat
                    ? 'bg-brand-accent text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {cat === 'toutes' ? 'Toutes' : cat === 'Economie' ? 'Économie' : cat}
              </button>
            ))}
          </div>

          <p className="text-xs font-sans text-slate-500 mt-4">
            {normalizedQuery
              ? `${totalCount} ${totalCount > 1 ? 'résultats trouvés' : 'résultat trouvé'} pour « ${trimmedQuery} » — cliquez pour aller directement à l’endroit exact`
              : `${articleResults.length} ${articleResults.length > 1 ? 'articles publiés' : 'article publié'}`}
          </p>
        </div>

        {/* Résultats dans les pages du site */}
        {pageMatches.length > 0 && (
          <div className="mb-10">
            <h2 className="text-lg font-bold uppercase tracking-widest font-sans text-slate-800 mb-4">
              Correspondances dans les pages du site
            </h2>
            <div className="grid md:grid-cols-2 gap-4">
              {pageMatches.map((pg) => (
                <Link
                  key={pg.id}
                  to={`${pg.path}?q=${encodeURIComponent(trimmedQuery)}`}
                  className="group bg-white rounded-xl border border-slate-200 p-5 shadow-sm hover:shadow-md hover:border-brand-accent/50 transition-all flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-[10px] font-sans font-bold uppercase tracking-widest px-2.5 py-1 rounded-full bg-red-50 text-brand-accent">
                        {pg.pageLabel}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-sans font-semibold text-slate-500 group-hover:text-brand-accent">
                        <MapPin className="w-3.5 h-3.5" /> Aller à l’endroit exact
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 group-hover:text-brand-accent transition-colors mb-1.5">
                      <HighlightText text={pg.title} query={trimmedQuery} />
                    </h3>
                    <p className="text-xs font-sans text-slate-600 leading-relaxed">
                      <HighlightText text={pg.snippet} query={trimmedQuery} />
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Résultats dans les articles */}
        {totalCount === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-14 text-center font-sans">
            <FileText className="w-10 h-10 text-slate-400 mx-auto mb-3" />
            <h2 className="text-xl font-bold text-slate-800 mb-2">
              Aucun contenu ne correspond à votre recherche
            </h2>
            <p className="text-sm text-slate-500 mb-6">
              Essayez avec un autre mot-clé ou parcourez nos rubriques.
            </p>
            <Link
              to="/autres"
              className="inline-flex items-center gap-2 text-sm font-bold text-brand-accent hover:underline"
            >
              Découvrir la page Autres <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : articleResults.length > 0 && (
          <div>
            {pageMatches.length > 0 && (
              <h2 className="text-lg font-bold uppercase tracking-widest font-sans text-slate-800 mb-4">
                Articles correspondants
              </h2>
            )}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {articleResults.map((article) => {
                const targetUrl = trimmedQuery
                  ? `/article/${article.id}?q=${encodeURIComponent(trimmedQuery)}`
                  : `/article/${article.id}`;
                const matchedExcerpt = trimmedQuery
                  ? extractSnippet(`${article.summary} ${article.content}`, trimmedQuery, 75)
                  : article.summary;

                return (
                  <Link
                    key={article.id}
                    to={targetUrl}
                    className="group flex flex-col bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow border border-slate-200"
                  >
                    <div className="aspect-video overflow-hidden bg-slate-200">
                      <img
                        src={article.imageUrl || article.fallbackImage}
                        alt={article.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src =
                            article.fallbackImage ||
                            `https://placehold.co/800x500/0f172a/ffffff?text=${encodeURIComponent(article.category)}`;
                        }}
                      />
                    </div>
                    <div className="p-6 flex flex-col flex-grow">
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="text-brand-accent font-bold uppercase tracking-wider text-[10px] font-sans">
                          {article.category}
                        </span>
                        {trimmedQuery && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-sans font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full">
                            <MapPin className="w-3 h-3" /> Passage exact
                          </span>
                        )}
                      </div>
                      <h3 className="text-xl font-bold group-hover:text-brand-accent transition-colors leading-snug mb-3 font-serif">
                        <HighlightText text={article.title} query={trimmedQuery} />
                      </h3>
                      <p className="text-slate-600 text-sm font-sans line-clamp-3 mb-4 flex-grow">
                        <HighlightText text={matchedExcerpt} query={trimmedQuery} />
                      </p>
                      <div className="text-xs font-sans text-slate-500 flex items-center justify-between mt-auto pt-4 border-t border-slate-100">
                        <span className="font-bold">
                          <HighlightText text={article.author} query={trimmedQuery} />
                        </span>
                        <span>
                          {new Date(article.date).toLocaleDateString('fr-FR', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric'
                          })}
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
