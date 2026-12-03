import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { HighlightText, useSearchAutoScroll } from '../../utils/searchHighlight';
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Compass,
  FileText,
  Globe,
  Headphones,
  Info,
  Mail,
  Mic,
  Newspaper,
  Sparkles,
  Tv,
  Users
} from 'lucide-react';
import { useArticles } from '../../context/ArticleContext';
import { useSite } from '../../context/SiteContext';

export default function Autres() {
  const { articles } = useArticles();
  const { siteContent, services } = useSite();
  const cfg = siteContent.autres || {};
  const [selectedTopic, setSelectedTopic] = useState('tous');
  const [searchParams] = useSearchParams();
  const q = searchParams.get('q') || '';
  useSearchAutoScroll(q);

  // Published articles in the "Autres" category
  const otherArticles = articles
    .filter(
      (a) =>
        (a.category || '').toLowerCase() === 'autres' &&
        (a.status || 'published') === 'published'
    )
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  const topicFilters = [
    { id: 'tous', label: 'Tout voir' },
    { id: 'articles', label: 'Articles & Dossiers' },
    { id: 'formats', label: 'Formats Médias' },
    { id: 'univers', label: 'Univers SHINY' }
  ];

  const mediaFormats = [
    {
      title: cfg.format1Title || 'Podcasts & Émissions Audio',
      tag: cfg.format1Tag || 'Audio',
      desc: cfg.format1Desc || 'Entretiens exclusifs, débats de société et chroniques culturelles enregistrés dans notre studio.',
      icon: Headphones,
      link: '/services',
      cta: 'Découvrir la production audio'
    },
    {
      title: cfg.format2Title || 'Reportages & Vidéos',
      tag: cfg.format2Tag || 'Vidéo',
      desc: cfg.format2Desc || 'Documentaires de terrain, portraits de talents locaux et couvertures d’événements en images.',
      icon: Tv,
      link: '/services',
      cta: 'Voir nos solutions vidéo'
    },
    {
      title: cfg.format3Title || 'Tech, Science & Innovation',
      tag: cfg.format3Tag || 'Dossier',
      desc: cfg.format3Desc || 'Décryptages sur la transformation numérique, les startups africaines et les nouvelles technologies.',
      icon: Globe,
      link: '/category/economie',
      cta: 'Explorer les analyses'
    },
    {
      title: cfg.format4Title || 'Tribunes & Communiqués',
      tag: cfg.format4Tag || 'Éditorial',
      desc: cfg.format4Desc || 'Espace d’expression pour les experts, partenaires institutionnels et acteurs associatifs.',
      icon: Newspaper,
      link: '/contact',
      cta: 'Proposer une tribune'
    }
  ];

  const shinyUniverse = [
    {
      title: 'Services & Production',
      desc: `${services.filter((s) => s.isActive !== false).length} expertises actives : audiovisuel, photo, couverture médiatique et stratégie digitale.`,
      to: '/services',
      icon: Briefcase,
      badge: 'Agence'
    },
    {
      title: 'À propos de SHINY MÉDIA',
      desc: 'Notre histoire, notre vision, nos valeurs et nos partenaires fondateurs.',
      to: '/apropos',
      icon: Info,
      badge: 'Le Journal'
    },
    {
      title: 'Contact & Devis',
      desc: 'Une information à partager, un partenariat ou un projet créatif ? Écrivez-nous.',
      to: '/contact',
      icon: Mail,
      badge: 'Équipe'
    },
    {
      title: 'Espace Rédaction',
      desc: 'Accès réservé aux journalistes et éditeurs pour publier et gérer les contenus.',
      to: '/login',
      icon: Users,
      badge: 'Admin'
    }
  ];

  const showArticles = selectedTopic === 'tous' || selectedTopic === 'articles';
  const showFormats = selectedTopic === 'tous' || selectedTopic === 'formats';
  const showUniverse = selectedTopic === 'tous' || selectedTopic === 'univers';

  return (
    <div className="bg-slate-50 min-h-screen">
      {/* Editorial Hero Header */}
      <section className="bg-slate-900 text-white py-20 md:py-24 relative overflow-hidden border-b-4 border-brand-accent">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(185,28,28,0.22)_0%,transparent_55%)]" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-yellow-500/10 rounded-full blur-3xl" />

        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-sans font-bold uppercase tracking-widest bg-brand-accent/20 text-red-300 border border-red-500/30 mb-6">
              <Compass className="w-3.5 h-3.5" /> {cfg.heroBadge || 'Rubrique Complémentaire'}
            </span>
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold mb-6 tracking-tight">
              <HighlightText text={cfg.heroTitle || 'Autres & Découvertes'} query={q} />
            </h1>
            <p className="text-lg md:text-xl text-slate-300 font-sans leading-relaxed mb-8">
              <HighlightText text={cfg.heroDesc} query={q} />
            </p>

            {/* Interactive Filter Tabs */}
            <div className="flex flex-wrap gap-2.5 font-sans">
              {topicFilters.map((tab) => {
                const active = selectedTopic === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setSelectedTopic(tab.id)}
                    className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-all ${
                      active
                        ? 'bg-brand-accent text-white shadow-lg shadow-red-900/30'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white border border-slate-700'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-6 py-14 space-y-16">
        {/* Section 1: Articles classés dans "Autres" */}
        {showArticles && (
          <section>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b-2 border-slate-900 pb-4 mb-8">
              <div>
                <span className="text-brand-accent font-sans font-bold uppercase tracking-widest text-xs">
                  {cfg.articlesSub || 'Actualités & Dossiers'}
                </span>
                <h2 className="text-3xl font-bold text-slate-900 mt-1">
                  {cfg.articlesTitle || 'Publications « Autres »'}
                </h2>
              </div>
              <span className="text-xs font-sans font-semibold uppercase tracking-wider text-slate-500">
                {otherArticles.length} {otherArticles.length > 1 ? 'articles publiés' : 'article publié'}
              </span>
            </div>

            {otherArticles.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center font-sans">
                <FileText className="w-10 h-10 text-slate-400 mx-auto mb-3" />
                <h3 className="text-lg font-bold text-slate-800 mb-1">
                  Aucun article dans la rubrique « Autres » pour le moment
                </h3>
                <p className="text-sm text-slate-500 max-w-md mx-auto mb-5">
                  Les prochains articles publiés avec la catégorie Autres depuis l’Espace Rédaction apparaîtront automatiquement ici.
                </p>
                <Link
                  to="/"
                  className="inline-flex items-center gap-2 text-sm font-bold text-brand-accent hover:underline"
                >
                  Retourner à la Une <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                {otherArticles.map((article) => (
                  <Link
                    key={article.id}
                    to={`/article/${article.id}`}
                    className="group flex flex-col bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all border border-slate-200/80"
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
                            'https://placehold.co/800x500/0f172a/ffffff?text=SHINY+MEDIA';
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
                        <span className="font-bold text-slate-700">{article.author}</span>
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
          </section>
        )}

        {/* Section 2: Formats Médias & Rubriques Spéciales */}
        {showFormats && (
          <section>
            <div className="border-b-2 border-slate-900 pb-4 mb-8">
              <span className="text-brand-accent font-sans font-bold uppercase tracking-widest text-xs">
                {cfg.formatsSub || 'Au-delà de l’écrit'}
              </span>
              <h2 className="text-3xl font-bold text-slate-900 mt-1">
                {cfg.formatsTitle || 'Formats & Dossiers Spéciaux'}
              </h2>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {mediaFormats.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <div
                    key={idx}
                    className="bg-white rounded-2xl p-7 border border-slate-200/90 shadow-sm hover:shadow-md hover:border-slate-300 transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-5">
                        <div className="w-12 h-12 rounded-xl bg-slate-900 text-white flex items-center justify-center">
                          <Icon className="w-6 h-6 text-yellow-400" />
                        </div>
                        <span className="text-[11px] font-sans font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-slate-100 text-slate-700">
                          {item.tag}
                        </span>
                      </div>
                      <h3 className="text-2xl font-bold text-slate-900 mb-3">
                        <HighlightText text={item.title} query={q} />
                      </h3>
                      <p className="text-slate-600 font-sans text-sm leading-relaxed mb-6">
                        <HighlightText text={item.desc} query={q} />
                      </p>
                    </div>

                    <Link
                      to={item.link}
                      className="inline-flex items-center gap-2 font-sans text-sm font-bold text-brand-accent hover:text-slate-900 transition-colors group"
                    >
                      {item.cta}
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </Link>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Section 3: Univers SHINY MÉDIA */}
        {showUniverse && (
          <section>
            <div className="border-b-2 border-slate-900 pb-4 mb-8">
              <span className="text-brand-accent font-sans font-bold uppercase tracking-widest text-xs">
                {cfg.universeSub || 'Navigation Rapide'}
              </span>
              <h2 className="text-3xl font-bold text-slate-900 mt-1">
                {cfg.universeTitle || 'Tout l’univers SHINY MÉDIA'}
              </h2>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {shinyUniverse.map((card, idx) => {
                const Icon = card.icon;
                return (
                  <Link
                    key={idx}
                    to={card.to}
                    className="group bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all flex flex-col"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-11 h-11 rounded-xl bg-red-50 text-brand-accent flex items-center justify-center group-hover:bg-brand-accent group-hover:text-white transition-colors">
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="text-[10px] font-sans font-bold uppercase tracking-widest text-slate-400">
                        {card.badge}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 group-hover:text-brand-accent transition-colors mb-2">
                      {card.title}
                    </h3>
                    <p className="text-xs font-sans text-slate-600 leading-relaxed flex-grow">
                      {card.desc}
                    </p>
                    <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-sans font-bold text-slate-800 group-hover:text-brand-accent">
                      <span>Accéder</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {/* Bottom CTA Banner */}
        <section className="bg-slate-900 text-white rounded-3xl p-8 md:p-12 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-72 h-72 bg-brand-accent/20 rounded-full blur-3xl" />
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 text-yellow-400 text-xs font-sans font-bold uppercase tracking-widest mb-3">
                <Sparkles className="w-4 h-4" /> Participer à SHINY MÉDIA
              </div>
              <h2 className="text-3xl md:text-4xl font-bold mb-3">
                {cfg.ctaTitle || 'Vous avez une information, un événement ou un projet média ?'}
              </h2>
              <p className="text-slate-300 font-sans text-sm md:text-base leading-relaxed">
                {cfg.ctaDesc || 'Notre rédaction et notre pôle production accompagnent les initiatives locales, les entreprises et les créateurs.'}
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0 font-sans">
              <Link
                to="/services"
                className="px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-sm transition-colors border border-white/15 inline-flex items-center gap-2"
              >
                <BookOpen className="w-4 h-4" /> Nos Services
              </Link>
              <Link
                to="/contact"
                className="px-6 py-3.5 rounded-xl bg-brand-accent hover:bg-red-700 text-white font-bold text-sm transition-colors inline-flex items-center gap-2 shadow-lg shadow-red-900/40"
              >
                <Mic className="w-4 h-4" /> Nous contacter
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
