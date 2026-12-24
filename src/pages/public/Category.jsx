import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Eye } from 'lucide-react';
import { useArticles } from '../../context/ArticleContext';

const normalizeCategory = (value = '') =>
  value
    .toString()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

const CATEGORY_LABELS = {
  politique: 'Politique',
  economie: 'Économie',
  societe: 'Société',
  culture: 'Culture',
  sport: 'Sport',
  religion: 'Religion'
};

export default function Category() {
  const { name } = useParams();
  const { articles: allArticles } = useArticles();
  const [sortBy, setSortBy] = useState('recent');
  const normalizedTarget = normalizeCategory(name);
  const displayName = CATEGORY_LABELS[normalizedTarget] || name;

  // Filter by normalized category and ensure the article is published
  const articles = allArticles
    .filter(
      (a) =>
        normalizeCategory(a.category) === normalizedTarget &&
        (a.status || 'published') === 'published'
    )
    .sort((a, b) => {
      if (sortBy === 'popular') {
        return (b.views || 0) - (a.views || 0);
      }
      return new Date(b.date) - new Date(a.date);
    });

  return (
    <div className="bg-slate-50 min-h-screen py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        
        <div className="mb-8 sm:mb-12 border-b-4 border-slate-900 pb-4 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-sans font-bold uppercase tracking-widest text-brand-accent">
              {articles.length} {articles.length > 1 ? 'articles' : 'article'}
            </span>
            <h1 className="text-2xl sm:text-4xl md:text-5xl font-bold uppercase tracking-widest font-sans text-slate-900 mt-1">
              {displayName}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2 font-sans">
            <button
              type="button"
              onClick={() => setSortBy('recent')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-colors ${
                sortBy === 'recent'
                  ? 'bg-slate-900 text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              Plus récents
            </button>
            <button
              type="button"
              onClick={() => setSortBy('popular')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-colors ${
                sortBy === 'popular'
                  ? 'bg-slate-900 text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              Plus lus
            </button>
          </div>
        </div>

        {articles.length === 0 ? (
          <div className="text-center py-24 text-slate-500 text-xl font-sans">
            Aucun article trouvé dans cette rubrique pour le moment.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {articles.map((article) => (
              <Link key={article.id} to={`/article/${article.id}`} className="group flex flex-col bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow border border-slate-100">
                <div className="aspect-video overflow-hidden bg-slate-200">
                  <img 
                    src={article.imageUrl || article.fallbackImage}
                    alt={article.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = article.fallbackImage || `https://placehold.co/800x500/0f172a/ffffff?text=${encodeURIComponent(article.category)}`;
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
                    <div className="flex items-center gap-3">
                      {typeof article.views === 'number' && (
                        <span className="inline-flex items-center gap-1">
                          <Eye className="w-3.5 h-3.5" /> {article.views}
                        </span>
                      )}
                      <span>{new Date(article.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                    </div>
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
