import { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { Facebook, Instagram, Twitter, Youtube, ChevronRight, Menu, X, Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Logo from '../components/Logo';
import { useSite } from '../context/SiteContext';

function PublicLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const isActive = (path) => location.pathname === path || (path !== '/' && location.pathname.startsWith(path));
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { t } = useTranslation();
  const { siteContent } = useSite();
  const general = siteContent.general || {};

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    setIsMobileMenuOpen(false);
    navigate(trimmed ? `/recherche?q=${encodeURIComponent(trimmed)}` : '/recherche');
  };

  const categories = [
    { name: "À la Une", path: "/" },
    { name: "Politique", path: "/category/politique" },
    { name: "Économie", path: "/category/economie" },
    { name: "Société", path: "/category/societe" },
    { name: "Culture", path: "/category/culture" },
    { name: "Sport", path: "/category/sport" },
    { name: "Autres", path: "/autres" }
  ];

  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      {/* Top Bar - Very thin, for date and tiny links */}
      <div className="bg-slate-900 text-slate-300 py-1 text-xs font-sans">
        <div className="max-w-7xl mx-auto px-6 flex justify-between items-center">
          <div>{new Date().toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</div>
          <div className="flex gap-4">
            <Link to="/apropos" className="hover:text-white transition-colors">À propos</Link>
            <Link to="/contact" className="hover:text-white transition-colors">Contact</Link>
            <Link to="/login" className="hover:text-white transition-colors">Espace Rédaction</Link>
          </div>
        </div>
      </div>

      {/* Header - Brand */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          {/* Mobile Menu Toggle */}
          <button 
            className="md:hidden p-2 text-slate-900 hover:text-brand-accent focus:outline-none"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X className="h-7 w-7" /> : <Menu className="h-7 w-7" />}
          </button>

          {/* Brand Logo */}
          <Link to="/" className="flex-1 md:flex-none flex justify-center md:justify-start" onClick={() => setIsMobileMenuOpen(false)}>
            <Logo className="h-10 sm:h-14 w-auto text-slate-900" />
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
                  className="pl-10 pr-4 py-2 rounded-full border border-slate-200 bg-slate-50 focus:outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary text-sm font-sans"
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

        {/* Desktop Navigation - Categories */}
        <nav className="hidden md:flex justify-center border-t border-slate-100 bg-white">
          <ul className="flex space-x-8 font-sans text-sm font-bold uppercase tracking-wider text-slate-700">
            {categories.map((cat, idx) => (
              <li key={idx}>
                <Link 
                  to={cat.path} 
                  className={`block py-3 hover:text-brand-accent transition-colors ${isActive(cat.path) && (cat.path !== '/' || location.pathname === '/') ? 'text-brand-accent border-b-2 border-brand-accent' : ''}`}
                >
                  {cat.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Mobile Nav */}
        {isMobileMenuOpen && (
          <nav className="md:hidden absolute top-full left-0 w-full bg-white border-b border-slate-200 shadow-xl py-4 px-6 flex flex-col gap-4 font-sans font-bold text-slate-700 uppercase tracking-wider">
            {categories.map((cat, idx) => (
              <Link 
                key={idx}
                to={cat.path} 
                onClick={() => setIsMobileMenuOpen(false)} 
                className={`block py-2 ${isActive(cat.path) && (cat.path !== '/' || location.pathname === '/') ? 'text-brand-accent' : ''}`}
              >
                {cat.name}
              </Link>
            ))}
            <form onSubmit={handleSearchSubmit} className="relative mt-4">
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
      <footer className="bg-slate-900 text-slate-300 pt-16 pb-8 mt-20 border-t-4 border-brand-accent font-sans">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-12">
          
          {/* Brand Column */}
          <div className="md:col-span-2 flex flex-col items-center md:items-start text-center md:text-left">
            <div className="bg-white p-3 rounded-xl mb-6 inline-block shadow-lg">
              <Logo className="h-10 w-auto text-slate-900" />
            </div>
            <p className="text-slate-400 text-sm mb-6 leading-relaxed max-w-sm">
              {general.footerDesc}
            </p>
            <div className="flex gap-3">
              <a href={general.facebookUrl || '#'} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center hover:bg-brand-accent hover:text-white transition-all hover:-translate-y-1">
                 <Facebook className="w-5 h-5" />
              </a>
              <a href={general.instagramUrl || '#'} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center hover:bg-brand-accent hover:text-white transition-all hover:-translate-y-1">
                 <Instagram className="w-5 h-5" />
              </a>
              <a href={general.twitterUrl || '#'} target="_blank" rel="noopener noreferrer" aria-label="Twitter" className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center hover:bg-brand-accent hover:text-white transition-all hover:-translate-y-1">
                 <Twitter className="w-5 h-5" />
              </a>
              <a href={general.youtubeUrl || '#'} target="_blank" rel="noopener noreferrer" aria-label="YouTube" className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center hover:bg-brand-accent hover:text-white transition-all hover:-translate-y-1">
                 <Youtube className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Links Column 1 */}
          <div className="flex flex-col items-center md:items-start">
            <h3 className="text-white font-bold text-sm mb-6 uppercase tracking-widest">Rubriques</h3>
            <nav className="flex flex-col gap-4 text-sm">
              <Link to="/category/politique" className="hover:text-brand-accent transition-colors flex items-center gap-2"><ChevronRight className="w-4 h-4 text-slate-600" /> Politique</Link>
              <Link to="/category/economie" className="hover:text-brand-accent transition-colors flex items-center gap-2"><ChevronRight className="w-4 h-4 text-slate-600" /> Économie</Link>
              <Link to="/category/societe" className="hover:text-brand-accent transition-colors flex items-center gap-2"><ChevronRight className="w-4 h-4 text-slate-600" /> Société</Link>
              <Link to="/category/culture" className="hover:text-brand-accent transition-colors flex items-center gap-2"><ChevronRight className="w-4 h-4 text-slate-600" /> Culture</Link>
              <Link to="/autres" className="hover:text-brand-accent transition-colors flex items-center gap-2"><ChevronRight className="w-4 h-4 text-slate-600" /> Autres</Link>
            </nav>
          </div>

          {/* Links Column 2 */}
          <div className="flex flex-col items-center md:items-start">
            <h3 className="text-white font-bold text-sm mb-6 uppercase tracking-widest">Le Journal</h3>
            <nav className="flex flex-col gap-4 text-sm">
              <Link to="/apropos" className="hover:text-brand-accent transition-colors flex items-center gap-2"><ChevronRight className="w-4 h-4 text-slate-600" /> La Rédaction</Link>
              <Link to="/services" className="hover:text-brand-accent transition-colors flex items-center gap-2"><ChevronRight className="w-4 h-4 text-slate-600" /> Nos Services</Link>
              <Link to="/contact" className="hover:text-brand-accent transition-colors flex items-center gap-2"><ChevronRight className="w-4 h-4 text-slate-600" /> Contactez-nous</Link>
              <Link to="/login" className="hover:text-brand-accent transition-colors flex items-center gap-2"><ChevronRight className="w-4 h-4 text-slate-600" /> Espace Rédaction</Link>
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
