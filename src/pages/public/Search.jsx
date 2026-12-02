import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search as SearchIcon, FileText, ArrowRight } from 'lucide-react';
import { useArticles } from '../../context/ArticleContext';
import { useSite } from '../../context/SiteContext';

const normalizeText = (value = '') =>
  value
    .toString()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

export default function Search() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const [query, setQuery] = useState(initialQuery);
  const [categoryFilter, setCategoryFilter] = useState('toutes');
  const { articles } = useArticles();
  const { categories: rawCategories } = useSite();

  useEffect(() => {
    setQuery(searchParams.get('q') || '');
  }, [searchParams]);

  const normalizedQuery = normalizeText(query.trim());

  const publishedArticles = articles
    .filter((a) => (a.status || 'published') === 'published')
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  const categories = [
    'toutes',
    ...rawCategories
      .filter((c) => c.isActive !== false && c.path !== '/')
      .map((c) => c.name),
  ];

  const results = publishedArticles.filter((article) => {
    const matchesCategory =
      categoryFilter === 'toutes' ||
      normalizeText(article.category) === normalizeText(categoryFilter);
    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;
    const haystack = normalizeText(
      `${article.title} ${article.summary} ${article.content} ${article.category} ${article.author}`
    );
    return haystack.includes(normalizedQuery);
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed) {
      setSearchParams({ q: trimmed });
    } else {
      setSearchParams({});
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 md:p-8 shadow-sm mb-10">
          <span className="text-brand-accent font-sans font-bold uppercase tracking-widest text-xs">
            Exploration
          </span>
          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mt-1 mb-6">
            Rechercher un article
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
                placeholder="Mot-clé, rubrique, auteur..."
                className="w-full pl-12 pr-4 py-3.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-brand-accent focus:ring-1 focus:ring-brand-accent text-sm text-slate-900"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-3.5 rounded-xl bg-slate-900 hover:bg-brand-accent text-white font-bold text-sm transition-colors"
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
              ? `${results.length} ${results.length > 1 ? 'résultats trouvés' : 'résultat trouvé'} pour « ${query.trim()} »`
              : `${results.length} ${results.length > 1 ? 'articles publiés' : 'article publié'}`}
          </p>
        </div>

        {results.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-14 text-center font-sans">
            <FileText className="w-10 h-10 text-slate-400 mx-auto mb-3" />
            <h2 className="text-xl font-bold text-slate-800 mb-2">
              Aucun article ne correspond à votre recherche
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
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {results.map((article) => (
              <Link
                key={article.id}
                to={`/article/${article.id}`}
                className="group flex flex-col bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow border border-slate-100"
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
                  <span className="text-brand-accent font-bold uppercase tracking-wider text-[10px] mb-2 font-sans">
                    {article.category}
                  </span>
                  <h3 className="text-xl font-bold group-hover:text-brand-accent transition-colors leading-snug mb-3 font-serif">
                    {article.title}
                  </h3>
                  <p className="text-slate-600 text-sm font-sans line-clamp-3 mb-4 flex-grow">
                    {article.summary}
                  </p>
                  <div className="text-xs font-sans text-slate-500 flex items-center justify-between mt-auto pt-4 border-t border-slate-100">
                    <span className="font-bold">{article.author}</span>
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
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
