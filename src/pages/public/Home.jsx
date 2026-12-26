import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Eye } from 'lucide-react';
import { useArticles } from '../../context/ArticleContext';
import { useSite } from '../../context/SiteContext';

export default function Home() {
  const { articles } = useArticles();
  const { siteContent } = useSite();
  const homeCfg = siteContent.home || {};
  const [heroIndex, setHeroIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // Filter only published articles
  const publishedArticles = articles.filter((a) => (a.status || 'published') === 'published');

  const latestArticles = [...publishedArticles]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 6);

  const featuredFirst = publishedArticles.find((a) => a.isFeatured);
  const heroSlides = featuredFirst
    ? [featuredFirst, ...latestArticles.filter((a) => a.id !== featuredFirst.id)].slice(0, 5)
    : latestArticles.slice(0, 5);

  const safeIndex = heroSlides.length > 0 ? heroIndex % heroSlides.length : 0;
  const activeHero = heroSlides[safeIndex];

  useEffect(() => {
    if (heroSlides.length <= 1 || isPaused) return undefined;
    const timer = setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % heroSlides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [heroSlides.length, isPaused]);

  const goPrev = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (heroSlides.length <= 1) return;
    setHeroIndex((prev) => (prev - 1 + heroSlides.length) % heroSlides.length);
  };

  const goNext = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (heroSlides.length <= 1) return;
    setHeroIndex((prev) => (prev + 1) % heroSlides.length);
  };

  return (
    <div className="bg-slate-50 min-h-screen">
      {/* Trending / Breaking News Ticker */}
      <div className="bg-gradient-to-r from-brand-primary via-brand-accent to-brand-sky text-white py-2 px-4 sm:px-6 flex items-center text-xs sm:text-sm font-sans font-medium shadow-sm">
        <span className="font-bold uppercase tracking-wider mr-4 shrink-0 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-brand-yellow animate-pulse"></span>{' '}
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

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-10 lg:py-12">
        {/* Main Grid: 2/3 Featured Auto-Slider, 1/3 Sidebar latest */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-10">
          {/* Featured Article Carousel */}
          <div
            className="lg:col-span-2"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
          >
            {activeHero ? (
              <div>
                <div className="relative rounded-2xl overflow-hidden mb-6 aspect-video bg-slate-200 shadow-md ring-1 ring-sky-200/80 group">
                  {/* Sliding Image Track */}
                  <div
                    className="flex h-full transition-transform duration-700 ease-out"
                    style={{ transform: `translateX(-${safeIndex * 100}%)` }}
                  >
                    {heroSlides.map((slide, idx) => (
                      <Link
                        key={slide.id}
                        to={`/article/${slide.id}`}
                        className="relative w-full h-full shrink-0 block overflow-hidden"
                      >
                        <img
                          src={slide.imageUrl || slide.fallbackImage}
                          alt={slide.title}
                          className={`w-full h-full object-cover ${
                            idx === safeIndex ? 'animate-ken-burns' : ''
                          }`}
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src =
                              slide?.fallbackImage ||
                              'https://placehold.co/800x500/0f172a/ffffff?text=SHINY+MEDIA';
                          }}
                        />
                        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-slate-950/60 via-slate-950/20 to-transparent pointer-events-none" />
                        <span className="absolute top-3 left-3 sm:top-4 sm:left-4 px-2.5 sm:px-3 py-1 rounded-full bg-brand-primary/90 text-brand-yellow border border-brand-yellow/40 text-[10px] sm:text-[11px] font-sans font-bold uppercase tracking-wider shadow">
                          À la Une • {slide.category}
                        </span>
                      </Link>
                    ))}
                  </div>

                  {/* Carousel Navigation Arrows */}
                  {heroSlides.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={goPrev}
                        aria-label="Article précédent"
                        className="absolute left-2.5 sm:left-3 top-1/2 -translate-y-1/2 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white/90 hover:bg-white text-slate-900 shadow-lg flex items-center justify-center opacity-85 md:opacity-0 md:group-hover:opacity-100 focus:opacity-100 transition-opacity"
                      >
                        <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
                      </button>
                      <button
                        type="button"
                        onClick={goNext}
                        aria-label="Article suivant"
                        className="absolute right-2.5 sm:right-3 top-1/2 -translate-y-1/2 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white/90 hover:bg-white text-slate-900 shadow-lg flex items-center justify-center opacity-85 md:opacity-0 md:group-hover:opacity-100 focus:opacity-100 transition-opacity"
                      >
                        <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
                      </button>

                      {/* Slide Dots */}
                      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-2 z-10">
                        {heroSlides.map((slide, idx) => (
                          <button
                            key={slide.id}
                            type="button"
                            onClick={(e) => {
                              e.preventDefault();
                              setHeroIndex(idx);
                            }}
                            aria-label={`Afficher l'article ${idx + 1}`}
                            className={`h-2 rounded-full transition-all ${
                              idx === safeIndex
                                ? 'w-7 bg-brand-accent'
                                : 'w-2 bg-white/75 hover:bg-white'
                            }`}
                          />
                        ))}
                      </div>
                    </>
                  )}
                </div>

                <Link to={`/article/${activeHero.id}`} className="group block">
                  <div className="flex flex-col items-center text-center max-w-3xl mx-auto px-1">
                    <span className="text-brand-accent font-bold uppercase tracking-widest text-xs sm:text-sm mb-2 sm:mb-3">
                      {activeHero.category}
                    </span>
                    <h1 className="text-2xl sm:text-4xl md:text-5xl lg:text-6xl mb-3 sm:mb-4 group-hover:text-brand-accent transition-colors leading-tight">
                      {activeHero.title}
                    </h1>
                    <p className="text-slate-600 text-base sm:text-lg md:text-xl font-sans mb-4 line-clamp-2">
                      {activeHero.summary}
                    </p>
                    <div className="text-xs font-sans text-slate-500 uppercase tracking-wider flex items-center gap-2 flex-wrap justify-center">
                      <span>
                        Par <span className="font-bold text-slate-900">{activeHero.author}</span>
                      </span>
                      <span>&bull;</span>
                      <span>
                        {new Date(activeHero.date).toLocaleDateString('fr-FR', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                        })}
                      </span>
                      {typeof activeHero.views === 'number' && (
                        <>
                          <span>&bull;</span>
                          <span className="inline-flex items-center gap-1">
                            <Eye className="w-3.5 h-3.5" /> {activeHero.views}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </Link>
              </div>
            ) : (
              <div className="p-8 text-center text-slate-500 font-sans">
                Aucun article publié à la une.
              </div>
            )}
          </div>

          {/* Sidebar: Latest Articles */}
          <div className="flex flex-col border-t-4 border-brand-accent pt-6">
            <h2 className="text-lg sm:text-xl font-bold mb-6 font-sans uppercase tracking-widest flex items-center justify-between">
              {homeCfg.latestTitle || 'Les Derniers Articles'}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-5 lg:gap-6">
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
        <hr className="border-t border-slate-200 my-10 sm:my-14 lg:my-16" />

        {/* Section: Plus d'actualités */}
        <div>
          <h2 className="text-xl sm:text-2xl font-bold mb-6 sm:mb-8 font-sans uppercase tracking-widest border-b border-slate-200 pb-4">
            {homeCfg.mustReadTitle || 'À ne pas manquer'}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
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
