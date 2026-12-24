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

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-300 pt-12 sm:pt-16 pb-8 mt-12 sm:mt-20 border-t-4 border-brand-gold font-sans">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-10 lg:gap-12">
          
          {/* Brand Column */}
          <div className="sm:col-span-2 flex flex-col items-center lg:items-start text-center lg:text-left">
            <div className="bg-white p-3.5 rounded-2xl mb-6 inline-block shadow-lg ring-1 ring-amber-200/60">
              <Logo className="h-14 w-auto" />
            </div>
            <p className="text-slate-400 text-sm mb-6 leading-relaxed max-w-sm">
              {general.footerDesc}
            </p>
            <div className="flex gap-3">
              <a href={safeExternalUrl(general.facebookUrl)} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center hover:bg-brand-accent hover:text-white transition-all hover:-translate-y-1">
                 <Facebook className="w-5 h-5" />
              </a>
              <a href={safeExternalUrl(general.instagramUrl)} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center hover:bg-brand-accent hover:text-white transition-all hover:-translate-y-1">
                 <Instagram className="w-5 h-5" />
              </a>
              <a href={safeExternalUrl(general.twitterUrl)} target="_blank" rel="noopener noreferrer" aria-label="Twitter" className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center hover:bg-brand-accent hover:text-white transition-all hover:-translate-y-1">
                 <Twitter className="w-5 h-5" />
              </a>
              <a href={safeExternalUrl(general.youtubeUrl)} target="_blank" rel="noopener noreferrer" aria-label="YouTube" className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center hover:bg-brand-accent hover:text-white transition-all hover:-translate-y-1">
                 <Youtube className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Links Column 1 */}
          <div className="flex flex-col items-center md:items-start">
            <h3 className="text-white font-bold text-sm mb-6 uppercase tracking-widest">{general.footerCategoriesTitle || 'Rubriques'}</h3>
            <nav className="flex flex-col gap-4 text-sm">
              {footerRubriques.map((cat) => (
                <Link key={cat.id || cat.path} to={cat.path} className="hover:text-brand-accent transition-colors flex items-center gap-2">
                  <ChevronRight className="w-4 h-4 text-slate-600" /> {cat.name}
                </Link>
              ))}
            </nav>
          </div>

          {/* Links Column 2 */}
          <div className="flex flex-col items-center md:items-start">
            <h3 className="text-white font-bold text-sm mb-6 uppercase tracking-widest">{general.footerJournalTitle || 'Navigation'}</h3>
            <nav className="flex flex-col gap-4 text-sm">
              <Link to="/" className="hover:text-brand-accent transition-colors flex items-center gap-2"><ChevronRight className="w-4 h-4 text-slate-600" /> À la Une</Link>
              <Link to="/apropos" className="hover:text-brand-accent transition-colors flex items-center gap-2"><ChevronRight className="w-4 h-4 text-slate-600" /> À propos</Link>
              <Link to="/contact" className="hover:text-brand-accent transition-colors flex items-center gap-2"><ChevronRight className="w-4 h-4 text-slate-600" /> Contactez-nous</Link>
            </nav>
          </div>

        </div>
        
        {/* Bottom Bar */}
        <div className="max-w-7xl mx-auto px-6 mt-12 pt-8 border-t border-slate-800 text-center flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} {general.copyright || 'SHINY MÉDIA. Tous droits réservés.'}</p>
        </div>
      </footer>
    </div>
  );
}

export default PublicLayout;
