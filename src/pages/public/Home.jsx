import { Link } from 'react-router-dom';
import { Eye } from 'lucide-react';
import { useArticles } from '../../context/ArticleContext';
import { useSite } from '../../context/SiteContext';

export default function Home() {
  const { articles } = useArticles();
  const { siteContent } = useSite();
  const homeCfg = siteContent.home || {};

  // Filter only published articles
  const publishedArticles = articles.filter((a) => (a.status || 'published') === 'published');

  const featuredArticle = publishedArticles.find((a) => a.isFeatured) || publishedArticles[0];
  const latestArticles = [...publishedArticles]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 6);

  return (
    <div className="bg-slate-50 min-h-screen">
      {/* Trending / Breaking News Ticker */}
      <div className="bg-brand-accent text-white py-2 px-6 flex items-center text-sm font-sans font-medium">
        <span className="font-bold uppercase tracking-wider mr-4 shrink-0 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-white animate-pulse"></span>{' '}
          {homeCfg.tickerLabel || 'En Direct'}
        </span>
        {homeCfg.breakingNews ? (
          <div className="truncate">{homeCfg.breakingNews}</div>
        ) : latestArticles[0] ? (
          <Link to={`/article/${latestArticles[0].id}`} className="truncate hover:underline">
            {latestArticles[0].title}
          </Link>
        ) : (
          <div className="truncate">
            Bienvenue sur SHINY MÉDIA — Informer • Inspirer • Impacter
          </div>
        )}
      </div>

      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* Main Grid: 2/3 Featured, 1/3 Sidebar latest */}
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Featured Article */}
          <div className="lg:col-span-2">
            {featuredArticle ? (
              <Link to={`/article/${featuredArticle.id}`} className="group block">
                <div className="relative rounded-lg overflow-hidden mb-6 aspect-video bg-slate-200">
                  <img
                    src={featuredArticle.imageUrl || featuredArticle.fallbackImage}
                    alt={featuredArticle.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src =
                        featuredArticle?.fallbackImage ||
                        'https://placehold.co/800x500/0f172a/ffffff?text=SHINY+MEDIA';
                    }}
                  />
                </div>
                <div className="flex flex-col items-center text-center max-w-3xl mx-auto">
                  <span className="text-brand-accent font-bold uppercase tracking-widest text-sm mb-3">
                    {featuredArticle.category}
                  </span>
                  <h1 className="text-4xl md:text-5xl lg:text-6xl mb-4 group-hover:text-brand-accent transition-colors leading-tight">
                    {featuredArticle.title}
                  </h1>
                  <p className="text-slate-600 text-lg md:text-xl font-sans mb-4 line-clamp-2">
                    {featuredArticle.summary}
                  </p>
                  <div className="text-xs font-sans text-slate-500 uppercase tracking-wider flex items-center gap-2 flex-wrap justify-center">
                    <span>
                      Par <span className="font-bold text-slate-900">{featuredArticle.author}</span>
                    </span>
                    <span>&bull;</span>
                    <span>
                      {new Date(featuredArticle.date).toLocaleDateString('fr-FR', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      })}
                    </span>
                    {typeof featuredArticle.views === 'number' && (
                      <>
                        <span>&bull;</span>
                        <span className="inline-flex items-center gap-1">
                          <Eye className="w-3.5 h-3.5" /> {featuredArticle.views}
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </Link>
            ) : (
              <div className="p-8 text-center text-slate-500 font-sans">
                Aucun article publié à la une.
              </div>
            )}
          </div>

          {/* Sidebar: Latest Articles */}
          <div className="flex flex-col border-t-4 border-slate-900 pt-6">
            <h2 className="text-xl font-bold mb-6 font-sans uppercase tracking-widest flex items-center justify-between">
              {homeCfg.latestTitle || 'Les Derniers Articles'}
            </h2>
            <div className="flex flex-col gap-6">
              {latestArticles.slice(0, 4).map((article) => (
                <Link key={article.id} to={`/article/${article.id}`} className="group flex flex-col">
                  <div className="flex gap-4">
                    <div className="w-1/3 shrink-0">
                      <div className="aspect-[4/3] rounded overflow-hidden bg-slate-200">
                        <img
                          src={article.imageUrl || article.fallbackImage}
                          alt={article.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src =
                              article.fallbackImage ||
                              `https://placehold.co/400x300/0f172a/ffffff?text=${encodeURIComponent(
                                article.category
                              )}`;
                          }}
                        />
                      </div>
                    </div>
                    <div className="flex-1 flex flex-col justify-center">
                      <span className="text-brand-accent font-bold uppercase tracking-wider text-[10px] mb-1">
                        {article.category}
                      </span>
                      <h3 className="text-lg font-bold group-hover:text-brand-accent transition-colors leading-snug line-clamp-3">
                        {article.title}
                      </h3>
                      <div className="text-[10px] font-sans text-slate-500 uppercase mt-2">
                        {new Date(article.date).toLocaleDateString('fr-FR', {
                          day: 'numeric',
                          month: 'short',
                        })}
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Divider */}
        <hr className="border-t border-slate-200 my-16" />

        {/* Section: Plus d'actualités */}
        <div>
          <h2 className="text-2xl font-bold mb-8 font-sans uppercase tracking-widest border-b border-slate-200 pb-4">
            {homeCfg.mustReadTitle || 'À ne pas manquer'}
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {latestArticles.slice(2, 6).map((article) => (
              <Link key={article.id} to={`/article/${article.id}`} className="group flex flex-col">
                <div className="aspect-video rounded-lg overflow-hidden mb-4 bg-slate-200">
                  <img
                    src={article.imageUrl || article.fallbackImage}
                    alt={article.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src =
                        article.fallbackImage ||
                        `https://placehold.co/800x500/0f172a/ffffff?text=${encodeURIComponent(
                          article.category
                        )}`;
                    }}
                  />
                </div>
                <span className="text-brand-accent font-bold uppercase tracking-wider text-[10px] mb-2">
                  {article.category}
                </span>
                <h3 className="text-xl font-bold group-hover:text-brand-accent transition-colors leading-snug mb-2">
                  {article.title}
                </h3>
                <p className="text-slate-600 text-sm font-sans line-clamp-2 mb-3">
                  {article.summary}
                </p>
                <div className="text-[10px] font-sans text-slate-500 uppercase mt-auto">
                  {new Date(article.date).toLocaleDateString('fr-FR', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
