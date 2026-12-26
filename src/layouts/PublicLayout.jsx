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
      {/* Top Bar - Fond clair, liseré bleu ciel du nouveau logo SHINY média */}
      <div className="bg-slate-50 border-t-2 border-brand-sky border-b border-slate-200 text-slate-600 py-1.5 text-[11px] sm:text-xs font-sans">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-wrap justify-between items-center gap-x-4 gap-y-1">
          <div className="truncate">{new Date().toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</div>
          <div className="flex gap-3 sm:gap-4 font-medium shrink-0">
            <Link to="/apropos" className="hover:text-brand-accent transition-colors">{general.topLinkAbout || 'À propos'}</Link>
            <Link to="/contact" className="hover:text-brand-accent transition-colors">{general.topLinkContact || 'Contact'}</Link>
          </div>
        </div>
      </div>

      {/* Header - Brand */}
      <header className="bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-[0_2px_14px_rgba(2,132,199,0.06)] sticky top-0 z-50">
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
            <Logo className="h-11 sm:h-14 md:h-16 w-auto rounded-xl shadow-sm ring-1 ring-sky-200/80" />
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
                  className="pl-10 pr-4 py-2 rounded-full border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-brand-sky focus:ring-1 focus:ring-brand-sky text-sm font-sans transition-colors"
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

      {/* Footer — Inspiré du logo SHINY média (ciel bleu azur, jaune vif & silhouette audio noire) */}
      <footer className="relative bg-[#06101f] text-slate-300 mt-12 sm:mt-20 font-sans overflow-hidden">
        {/* Barre supérieure bleu ciel & jaune vif */}
        <div className="h-1 w-full bg-gradient-to-r from-brand-skyDark via-brand-yellow to-brand-sky" />

        {/* Halos bleu ciel & jaune et motif ondes/casque audio discret en arrière-plan */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-[radial-gradient(circle,rgba(14,165,233,0.18)_0%,transparent_70%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 right-0 w-[28rem] h-[28rem] rounded-full bg-[radial-gradient(circle,rgba(250,204,21,0.10)_0%,transparent_70%)]"
        />
        <svg
          aria-hidden="true"
          viewBox="0 0 260 180"
          className="pointer-events-none absolute right-6 top-6 w-52 sm:w-64 opacity-[0.07] text-sky-300"
          fill="none"
        >
          <path d="M55 125 A75 75 0 0 1 205 125" stroke="currentColor" strokeWidth="10" strokeLinecap="round" />
          <rect x="42" y="106" width="24" height="46" rx="12" stroke="currentColor" strokeWidth="8" />
          <rect x="194" y="106" width="24" height="46" rx="12" stroke="currentColor" strokeWidth="8" />
          <path d="M90 142 V120 M112 150 V106 M134 156 V98 M156 150 V106 M178 142 V120" stroke="#facc15" strokeWidth="6" strokeLinecap="round" />
        </svg>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 pt-12 sm:pt-16 pb-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-12">
            {/* Brand Column */}
            <div className="sm:col-span-2 lg:col-span-6 flex flex-col items-center lg:items-start text-center lg:text-left">
              <div className="flex flex-col sm:flex-row items-center gap-4 mb-6">
                <div className="rounded-2xl overflow-hidden shadow-[0_0_28px_rgba(14,165,233,0.28)] ring-2 ring-sky-400/60 shrink-0">
                  <Logo className="h-16 sm:h-[4.5rem] w-auto" />
                </div>
                <div>
                  <div className="font-sans font-extrabold text-xl sm:text-2xl tracking-wide">
                    <span className="text-brand-yellow">SHINY</span>{' '}
                    <span className="text-white font-semibold lowercase">média</span>
                  </div>
                  <div className="inline-flex items-center gap-1.5 mt-1 text-[11px] font-bold uppercase tracking-widest text-sky-300">
                    <span className="w-1.5 h-1.5 rounded-full bg-brand-yellow" />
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
                  className="w-10 h-10 rounded-xl bg-slate-900/80 border border-sky-400/25 text-slate-200 flex items-center justify-center hover:bg-gradient-to-br hover:from-brand-sky hover:to-brand-skyDark hover:text-white hover:border-sky-300 hover:shadow-[0_0_16px_rgba(56,189,248,0.45)] transition-all hover:-translate-y-0.5"
                >
                  <Facebook className="w-4 h-4" />
                </a>
                <a
                  href={safeExternalUrl(general.instagramUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="w-10 h-10 rounded-xl bg-slate-900/80 border border-sky-400/25 text-slate-200 flex items-center justify-center hover:bg-gradient-to-br hover:from-brand-sky hover:to-brand-skyDark hover:text-white hover:border-sky-300 hover:shadow-[0_0_16px_rgba(56,189,248,0.45)] transition-all hover:-translate-y-0.5"
                >
                  <Instagram className="w-4 h-4" />
                </a>
                <a
                  href={safeExternalUrl(general.twitterUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Twitter"
                  className="w-10 h-10 rounded-xl bg-slate-900/80 border border-sky-400/25 text-slate-200 flex items-center justify-center hover:bg-gradient-to-br hover:from-brand-sky hover:to-brand-skyDark hover:text-white hover:border-sky-300 hover:shadow-[0_0_16px_rgba(56,189,248,0.45)] transition-all hover:-translate-y-0.5"
                >
                  <Twitter className="w-4 h-4" />
                </a>
                <a
                  href={safeExternalUrl(general.youtubeUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="YouTube"
                  className="w-10 h-10 rounded-xl bg-slate-900/80 border border-sky-400/25 text-slate-200 flex items-center justify-center hover:bg-gradient-to-br hover:from-brand-sky hover:to-brand-skyDark hover:text-white hover:border-sky-300 hover:shadow-[0_0_16px_rgba(56,189,248,0.45)] transition-all hover:-translate-y-0.5"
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
                <div className="w-10 h-0.5 bg-gradient-to-r from-brand-yellow to-brand-sky mt-2 mx-auto sm:mx-0 rounded-full" />
              </div>
              <nav className="flex flex-col gap-3.5 text-sm">
                {footerRubriques.map((cat) => (
                  <Link
                    key={cat.id || cat.path}
                    to={cat.path}
                    className="group text-slate-300 hover:text-brand-yellow transition-all flex items-center gap-2"
                  >
                    <ChevronRight className="w-4 h-4 text-sky-400 group-hover:translate-x-0.5 group-hover:text-brand-yellow transition-all" />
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
                <div className="w-10 h-0.5 bg-gradient-to-r from-brand-yellow to-brand-sky mt-2 mx-auto sm:mx-0 rounded-full" />
              </div>
              <nav className="flex flex-col gap-3.5 text-sm">
                <Link to="/" className="group text-slate-300 hover:text-brand-yellow transition-all flex items-center gap-2">
                  <ChevronRight className="w-4 h-4 text-sky-400 group-hover:translate-x-0.5 group-hover:text-brand-yellow transition-all" />
                  <span>À la Une</span>
                </Link>
                <Link to="/apropos" className="group text-slate-300 hover:text-brand-yellow transition-all flex items-center gap-2">
                  <ChevronRight className="w-4 h-4 text-sky-400 group-hover:translate-x-0.5 group-hover:text-brand-yellow transition-all" />
                  <span>À propos</span>
                </Link>
                <Link to="/contact" className="group text-slate-300 hover:text-brand-yellow transition-all flex items-center gap-2">
                  <ChevronRight className="w-4 h-4 text-sky-400 group-hover:translate-x-0.5 group-hover:text-brand-yellow transition-all" />
                  <span>Contactez-nous</span>
                </Link>
              </nav>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="mt-12 pt-6 border-t border-slate-800/90 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-slate-400 text-center sm:text-left">
            <p>© {new Date().getFullYear()} {general.copyright || 'SHINY MÉDIA. Tous droits réservés.'}</p>
            <p className="text-sky-300/80 font-medium tracking-wide">
              Information &amp; Communication • RDC
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default PublicLayout;
