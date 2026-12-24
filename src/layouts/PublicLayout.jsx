import { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { Facebook, Instagram, Twitter, Youtube, ChevronRight, Menu, X, Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Logo from '../components/Logo';
import { useSite } from '../context/SiteContext';
import { useArticles } from '../context/ArticleContext';
import { normalizeForSearch } from '../utils/searchHighlight';

function safeExternalUrl(url) {
  if (!url || typeof url !== 'string') return '#';
  const trimmed = url.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return '#';
}

function PublicLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const isActive = (path) => location.pathname === path || (path !== '/' && location.pathname.startsWith(path));
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { t } = useTranslation();
  const { siteContent, categories: rawCategories } = useSite();
  const { articles } = useArticles();
  const general = siteContent.general || {};

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    setIsMobileMenuOpen(false);
    if (!trimmed) {
      navigate('/recherche');
      return;
    }

    const qNorm = normalizeForSearch(trimmed);
    const matchedTargets = [];

    for (const art of articles) {
      if ((art.status || 'published') !== 'published') continue;
      const hay = normalizeForSearch(`${art.title} ${art.summary} ${art.content} ${art.category} ${art.author}`);
      if (hay.includes(qNorm)) {
        matchedTargets.push(`/article/${art.id}?q=${encodeURIComponent(trimmed)}`);
      }
    }

    const pageChecks = [
      { path: '/apropos', text: Object.values(siteContent.apropos || {}).join(' ') },
      { path: '/contact', text: Object.values(siteContent.contact || {}).join(' ') },
    ];
    for (const pg of pageChecks) {
      if (normalizeForSearch(pg.text).includes(qNorm)) {
        matchedTargets.push(`${pg.path}?q=${encodeURIComponent(trimmed)}`);
      }
    }

    if (matchedTargets.length === 1) {
      navigate(matchedTargets[0]);
      return;
    }

    navigate(`/recherche?q=${encodeURIComponent(trimmed)}`);
  };

  const categories = rawCategories.filter((c) => c.isActive !== false);
  const footerRubriques = categories.filter((c) => c.path !== '/').slice(0, 5);

  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      {/* Top Bar - Fond clair, liseré doré inspiré du logo SHINY MÉDIA */}
      <div className="bg-slate-50 border-t-2 border-brand-gold border-b border-slate-200 text-slate-600 py-1.5 text-[11px] sm:text-xs font-sans">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-wrap justify-between items-center gap-x-4 gap-y-1">
          <div className="truncate">{new Date().toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</div>
          <div className="flex gap-3 sm:gap-4 font-medium shrink-0">
            <Link to="/apropos" className="hover:text-brand-accent transition-colors">{general.topLinkAbout || 'À propos'}</Link>
            <Link to="/contact" className="hover:text-brand-accent transition-colors">{general.topLinkContact || 'Contact'}</Link>
          </div>
        </div>
      </div>

      {/* Header - Brand */}
      <header className="bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-[0_2px_12px_rgba(15,23,42,0.04)] sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 sm:py-3.5 flex justify-between items-center gap-3">
          {/* Mobile Menu Toggle */}
          <button 
            className="md:hidden p-2 -ml-2 text-slate-900 hover:text-brand-accent focus:outline-none"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label={isMobileMenuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
          >
            {isMobileMenuOpen ? <X className="h-6 w-6 sm:h-7 sm:w-7" /> : <Menu className="h-6 w-6 sm:h-7 sm:w-7" />}
          </button>

          {/* Brand Logo */}
          <Link to="/" className="flex-1 md:flex-none flex justify-center md:justify-start" onClick={() => setIsMobileMenuOpen(false)}>
            <Logo className="h-12 sm:h-16 md:h-[4.5rem] w-auto" />
          </Link>
          
          {/* Desktop Search/Socials */}
          <div className="hidden md:flex items-center gap-4">
             <form onSubmit={handleSearchSubmit} className="relative">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Rechercher..."
                  aria-label="Rechercher un article"
                  className="pl-10 pr-4 py-2 rounded-full border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-brand-gold focus:ring-1 focus:ring-brand-gold text-sm font-sans transition-colors"
                />
                <button
                  type="submit"
                  aria-label="Lancer la recherche"
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                >
                  <Search className="w-4 h-4" />
                </button>
             </form>
          </div>
        </div>

        {/* Desktop & Tablet Navigation - Categories */}
        <nav className="hidden md:flex justify-center border-t border-slate-100 bg-white px-4 sm:px-6">
          <ul className="flex flex-wrap justify-center gap-x-4 lg:gap-x-8 gap-y-1 font-sans text-xs lg:text-sm font-bold uppercase tracking-wider text-slate-700">
            {categories.map((cat, idx) => (
              <li key={idx}>
                <Link 
                  to={cat.path} 
                  className={`block py-2.5 lg:py-3 whitespace-nowrap hover:text-brand-accent transition-colors ${isActive(cat.path) && (cat.path !== '/' || location.pathname === '/') ? 'text-brand-accent border-b-2 border-brand-accent' : ''}`}
                >
                  {cat.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Mobile Nav */}
        {isMobileMenuOpen && (
          <nav className="md:hidden absolute top-full left-0 w-full max-h-[80vh] overflow-y-auto bg-white border-b border-slate-200 shadow-xl py-4 px-4 sm:px-6 flex flex-col gap-3 font-sans font-bold text-slate-700 uppercase tracking-wider">
            {categories.map((cat, idx) => (
              <Link 
                key={idx}
                to={cat.path} 
                onClick={() => setIsMobileMenuOpen(false)} 
                className={`block py-2 text-sm border-b border-slate-100 last:border-b-0 ${isActive(cat.path) && (cat.path !== '/' || location.pathname === '/') ? 'text-brand-accent' : ''}`}
              >
                {cat.name}
              </Link>
            ))}
            <div className="flex gap-4 pt-1 text-xs text-slate-600">
              <Link to="/apropos" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-brand-accent">
                {general.topLinkAbout || 'À propos'}
              </Link>
              <Link to="/contact" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-brand-accent">
                {general.topLinkContact || 'Contact'}
              </Link>
            </div>
            <form onSubmit={handleSearchSubmit} className="relative mt-2">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Rechercher..."
                  aria-label="Rechercher un article"
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:outline-none text-sm font-normal normal-case tracking-normal"
                />
                <button
                  type="submit"
                  aria-label="Lancer la recherche"
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                >
                  <Search className="w-5 h-5" />
                </button>
             </form>
          </nav>
        )}
      </header>
      
      <main className="flex-grow">
        <Outlet />
      </main>

      {/* Footer — Inspiré du logo SHINY MÉDIA (soleil doré, triangle lecture & bleu nuit) */}
      <footer className="relative bg-[#070d1a] text-slate-300 mt-12 sm:mt-20 font-sans overflow-hidden">
        {/* Barre supérieure dorée façon rayonnement solaire */}
        <div className="h-1 w-full bg-gradient-to-r from-brand-goldDark via-amber-300 to-brand-goldDark" />

        {/* Halos lumineux doux et arc solaire décoratif en arrière-plan */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-[radial-gradient(circle,rgba(212,175,55,0.16)_0%,transparent_70%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 right-0 w-[28rem] h-[28rem] rounded-full bg-[radial-gradient(circle,rgba(212,175,55,0.1)_0%,transparent_70%)]"
        />
        <svg
          aria-hidden="true"
          viewBox="0 0 300 160"
          className="pointer-events-none absolute right-6 top-6 w-56 sm:w-72 opacity-[0.06] text-amber-300"
          fill="none"
        >
          <path d="M50 150 C65 75, 110 45, 150 45 C190 45, 235 75, 250 150" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
          <path d="M150 28 L150 8" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
          <path d="M105 40 L90 22" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
          <path d="M195 40 L210 22" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
          <path d="M68 72 L46 60" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
          <path d="M232 72 L254 60" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
        </svg>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 pt-12 sm:pt-16 pb-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-12">
            {/* Brand Column */}
            <div className="sm:col-span-2 lg:col-span-6 flex flex-col items-center lg:items-start text-center lg:text-left">
              <div className="flex flex-col sm:flex-row items-center gap-4 mb-6">
                <div className="bg-white px-4 py-3 rounded-2xl shadow-[0_0_28px_rgba(212,175,55,0.22)] ring-2 ring-amber-300/70">
                  <Logo className="h-14 sm:h-16 w-auto" />
                </div>
                <div>
                  <div className="text-white font-serif font-extrabold text-xl sm:text-2xl tracking-wide">
                    SHINY <span className="text-amber-300">MÉDIA</span>
                  </div>
                  <div className="inline-flex items-center gap-1.5 mt-1 text-[11px] font-bold uppercase tracking-widest text-amber-200/90">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-300" />
                    Informer • Inspirer • Impacter
                  </div>
                </div>
              </div>

              <p className="text-slate-300/85 text-sm mb-7 leading-relaxed max-w-md">
                {general.footerDesc}
              </p>

              <div className="flex items-center gap-3">
                <a
                  href={safeExternalUrl(general.facebookUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="w-10 h-10 rounded-xl bg-slate-800/80 border border-amber-300/20 text-slate-200 flex items-center justify-center hover:bg-gradient-to-br hover:from-amber-300 hover:to-brand-goldDark hover:text-slate-950 hover:border-amber-200 hover:shadow-[0_0_16px_rgba(212,175,55,0.4)] transition-all hover:-translate-y-0.5"
                >
                  <Facebook className="w-4 h-4" />
                </a>
                <a
                  href={safeExternalUrl(general.instagramUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="w-10 h-10 rounded-xl bg-slate-800/80 border border-amber-300/20 text-slate-200 flex items-center justify-center hover:bg-gradient-to-br hover:from-amber-300 hover:to-brand-goldDark hover:text-slate-950 hover:border-amber-200 hover:shadow-[0_0_16px_rgba(212,175,55,0.4)] transition-all hover:-translate-y-0.5"
                >
                  <Instagram className="w-4 h-4" />
                </a>
                <a
                  href={safeExternalUrl(general.twitterUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Twitter"
                  className="w-10 h-10 rounded-xl bg-slate-800/80 border border-amber-300/20 text-slate-200 flex items-center justify-center hover:bg-gradient-to-br hover:from-amber-300 hover:to-brand-goldDark hover:text-slate-950 hover:border-amber-200 hover:shadow-[0_0_16px_rgba(212,175,55,0.4)] transition-all hover:-translate-y-0.5"
                >
                  <Twitter className="w-4 h-4" />
                </a>
                <a
                  href={safeExternalUrl(general.youtubeUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="YouTube"
                  className="w-10 h-10 rounded-xl bg-slate-800/80 border border-amber-300/20 text-slate-200 flex items-center justify-center hover:bg-gradient-to-br hover:from-amber-300 hover:to-brand-goldDark hover:text-slate-950 hover:border-amber-200 hover:shadow-[0_0_16px_rgba(212,175,55,0.4)] transition-all hover:-translate-y-0.5"
                >
                  <Youtube className="w-4 h-4" />
                </a>
              </div>
            </div>

            {/* Links Column 1 */}
            <div className="lg:col-span-3 flex flex-col items-center sm:items-start">
              <div className="mb-5 text-center sm:text-left">
                <h3 className="text-white font-bold text-xs uppercase tracking-[0.2em]">
                  {general.footerCategoriesTitle || 'Rubriques'}
                </h3>
                <div className="w-8 h-0.5 bg-gradient-to-r from-amber-300 to-brand-goldDark mt-2 mx-auto sm:mx-0 rounded-full" />
              </div>
              <nav className="flex flex-col gap-3.5 text-sm">
                {footerRubriques.map((cat) => (
                  <Link
                    key={cat.id || cat.path}
                    to={cat.path}
                    className="group text-slate-300 hover:text-amber-300 transition-all flex items-center gap-2"
                  >
                    <ChevronRight className="w-4 h-4 text-brand-gold group-hover:translate-x-0.5 transition-transform" />
                    <span>{cat.name}</span>
                  </Link>
                ))}
              </nav>
            </div>

            {/* Links Column 2 */}
            <div className="lg:col-span-3 flex flex-col items-center sm:items-start">
              <div className="mb-5 text-center sm:text-left">
                <h3 className="text-white font-bold text-xs uppercase tracking-[0.2em]">
                  {general.footerJournalTitle || 'Navigation'}
                </h3>
                <div className="w-8 h-0.5 bg-gradient-to-r from-amber-300 to-brand-goldDark mt-2 mx-auto sm:mx-0 rounded-full" />
              </div>
              <nav className="flex flex-col gap-3.5 text-sm">
                <Link to="/" className="group text-slate-300 hover:text-amber-300 transition-all flex items-center gap-2">
                  <ChevronRight className="w-4 h-4 text-brand-gold group-hover:translate-x-0.5 transition-transform" />
                  <span>À la Une</span>
                </Link>
                <Link to="/apropos" className="group text-slate-300 hover:text-amber-300 transition-all flex items-center gap-2">
                  <ChevronRight className="w-4 h-4 text-brand-gold group-hover:translate-x-0.5 transition-transform" />
                  <span>À propos</span>
                </Link>
                <Link to="/contact" className="group text-slate-300 hover:text-amber-300 transition-all flex items-center gap-2">
                  <ChevronRight className="w-4 h-4 text-brand-gold group-hover:translate-x-0.5 transition-transform" />
                  <span>Contactez-nous</span>
                </Link>
              </nav>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="mt-12 pt-6 border-t border-slate-800/90 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-slate-400 text-center sm:text-left">
            <p>© {new Date().getFullYear()} {general.copyright || 'SHINY MÉDIA. Tous droits réservés.'}</p>
            <p className="text-amber-200/75 font-medium tracking-wide">
              Information &amp; Communication • RDC
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default PublicLayout;
