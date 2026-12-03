import { MessageSquare, Wand2, Rocket, ArrowRight, CheckCircle2, X } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useSite } from '../../context/SiteContext';
import { renderServiceIcon } from '../../utils/serviceIcons';
import { HighlightText, useSearchAutoScroll } from '../../utils/searchHighlight';

export default function Services() {
  const { services: rawServices, siteContent } = useSite();
  const cfg = siteContent.services || {};
  const [selectedService, setSelectedService] = useState(null);
  const [searchParams] = useSearchParams();
  const q = searchParams.get('q') || '';
  useSearchAutoScroll(q);

  const services = rawServices.filter((s) => s.isActive !== false);

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') setSelectedService(null);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  useEffect(() => {
    document.body.style.overflow = selectedService ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [selectedService]);

  return (
    <div className="bg-slate-50 min-h-screen">
      {/* === MODAL === */}
      {selectedService && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          onClick={() => setSelectedService(null)}
        >
          <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm animate-fade-in" />

          <div
            className="relative bg-white rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-fade-in-up z-10"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-56 overflow-hidden rounded-t-3xl bg-slate-800">
              <img
                src={selectedService.image}
                alt={selectedService.name}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = `https://placehold.co/800x400/0f172a/ffffff?text=${encodeURIComponent(
                    selectedService.name
                  )}`;
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 to-transparent" />
              <div className="absolute bottom-5 left-6 flex items-center gap-4">
                <div className="w-14 h-14 bg-yellow-500 rounded-2xl flex items-center justify-center text-slate-900 shadow-lg">
                  {renderServiceIcon(selectedService.iconName, 'h-8 w-8')}
                </div>
                <h2 className="text-2xl font-extrabold text-white drop-shadow">{selectedService.name}</h2>
              </div>
              <button
                onClick={() => setSelectedService(null)}
                className="absolute top-4 right-4 w-10 h-10 bg-black/40 backdrop-blur-sm rounded-full flex items-center justify-center text-white hover:bg-black/60 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-8">
              <p className="text-slate-600 leading-relaxed text-lg mb-8">
                {selectedService.longDesc || selectedService.desc}
              </p>

              {Array.isArray(selectedService.details) && selectedService.details.length > 0 && (
                <>
                  <h3 className="text-sm font-bold tracking-widest uppercase text-yellow-600 mb-4">
                    Ce qui est inclus
                  </h3>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8">
                    {selectedService.details.map((detail, i) => (
                      <li
                        key={i}
                        className="flex items-center gap-3 bg-slate-50 px-4 py-3 rounded-xl border border-slate-100 text-slate-700 font-medium text-sm"
                      >
                        <CheckCircle2 className="w-5 h-5 text-yellow-500 flex-shrink-0" />
                        {detail}
                      </li>
                    ))}
                  </ul>
                </>
              )}

              <Link
                to="/contact"
                onClick={() => setSelectedService(null)}
                className="w-full flex items-center justify-center gap-3 px-8 py-4 rounded-2xl bg-slate-900 text-white font-bold uppercase tracking-widest hover:bg-yellow-600 transition-all"
              >
                Demander un devis
                <ArrowRight className="w-5 h-5" />
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* 1. Hero Section */}
      <section className="bg-slate-900 text-white py-32 text-center relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-[radial-gradient(circle,rgba(212,175,55,0.15)_0%,transparent_70%)] rounded-full -z-10 blur-3xl animate-pulse"></div>
        <div className="absolute top-0 right-0 w-96 h-96 bg-[radial-gradient(ellipse_at_center,rgba(212,175,55,0.1)_0%,transparent_70%)]"></div>

        <div className="max-w-4xl mx-auto px-6 relative z-10">
          <span className="inline-block px-4 py-1.5 rounded-full text-xs font-bold tracking-widest uppercase bg-yellow-500/10 text-yellow-500 border border-yellow-500/20 mb-6 animate-fade-in-up">
            {cfg.heroBadge || 'Nos expertises'}
          </span>
          <h1 className="text-5xl sm:text-7xl font-extrabold mb-8 tracking-tight animate-fade-in-up">
            {cfg.heroTitle1 || 'Des solutions pour'}{' '}
            <span className="text-yellow-400">{cfg.heroTitle2 || 'inspirer'}</span>
          </h1>
          <p className="text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed animate-fade-in-up">
            {cfg.heroDesc}
          </p>
        </div>
      </section>

      {/* 2. Méthodologie */}
      <section className="py-24 bg-white relative">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-extrabold text-slate-900 mb-4">
              {cfg.methTitle1 || 'Notre'} <span className="text-gradient">{cfg.methTitle2 || 'Méthodologie'}</span>
            </h2>
            <p className="text-slate-500 text-lg max-w-2xl mx-auto">
              {cfg.methDesc}
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 relative">
            <div className="hidden md:block absolute top-12 left-[15%] right-[15%] h-0.5 bg-gradient-to-r from-transparent via-yellow-300 to-transparent"></div>

            <div className="relative bg-white z-10 text-center px-6">
              <div className="w-24 h-24 mx-auto bg-slate-50 rounded-full border-4 border-white shadow-xl shadow-slate-200/50 flex items-center justify-center mb-6 text-yellow-500">
                <MessageSquare className="w-10 h-10" />
              </div>
              <h3 className="text-xl font-bold text-slate-800 mb-3">{cfg.meth1Title || '1. Écoute & Analyse'}</h3>
              <p className="text-slate-500 leading-relaxed">
                {cfg.meth1Desc}
              </p>
            </div>

            <div className="relative bg-white z-10 text-center px-6">
              <div className="w-24 h-24 mx-auto bg-yellow-500 rounded-full border-4 border-white shadow-xl shadow-yellow-500/30 flex items-center justify-center mb-6 text-white">
                <Wand2 className="w-10 h-10" />
              </div>
              <h3 className="text-xl font-bold text-slate-800 mb-3">{cfg.meth2Title || '2. Création & Production'}</h3>
              <p className="text-slate-500 leading-relaxed">
                {cfg.meth2Desc}
              </p>
            </div>

            <div className="relative bg-white z-10 text-center px-6">
              <div className="w-24 h-24 mx-auto bg-slate-900 rounded-full border-4 border-white shadow-xl shadow-slate-900/20 flex items-center justify-center mb-6 text-yellow-400">
                <Rocket className="w-10 h-10" />
              </div>
              <h3 className="text-xl font-bold text-slate-800 mb-3">{cfg.meth3Title || '3. Déploiement & Impact'}</h3>
              <p className="text-slate-500 leading-relaxed">
                {cfg.meth3Desc}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Services Grid */}
      <section className="py-28 bg-slate-50 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-20">
            <h2 className="text-4xl font-extrabold text-slate-900 mb-4">
              {cfg.catTitle1 || 'Catalogue des'} <span className="text-gradient">{cfg.catTitle2 || 'Services'}</span>
            </h2>
            <p className="text-slate-500 text-lg max-w-2xl mx-auto">
              {cfg.catDesc}
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {services.map((service) => (
              <button
                key={service.id}
                onClick={() => setSelectedService(service)}
                className="group bg-white rounded-3xl shadow-sm border border-slate-200 hover:shadow-2xl hover:border-yellow-400 hover:-translate-y-2 transition-all duration-300 flex flex-col relative overflow-hidden text-left cursor-pointer"
              >
                <div className="relative h-44 w-full overflow-hidden rounded-t-3xl bg-slate-800">
                  <img
                    src={service.image}
                    alt={service.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = `https://placehold.co/800x400/0f172a/ffffff?text=${encodeURIComponent(
                        service.name
                      )}`;
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 to-transparent" />
                  <div className="absolute bottom-4 left-4 w-12 h-12 bg-yellow-500 rounded-xl flex items-center justify-center text-slate-900 shadow-lg group-hover:scale-110 transition-transform duration-300">
                    {renderServiceIcon(service.iconName, 'h-6 w-6')}
                  </div>
                  <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity bg-white/20 backdrop-blur-sm text-white text-xs font-bold px-2 py-1 rounded-full">
                    En savoir plus →
                  </div>
                </div>

                <div className="p-6 flex flex-col flex-grow w-full">
                  <h3 className="text-xl font-bold text-slate-900 mb-2">
                    <HighlightText text={service.name} query={q} />
                  </h3>
                  <p className="text-slate-500 text-sm leading-relaxed mb-4 flex-grow">
                    <HighlightText text={service.desc} query={q} />
                  </p>
                  {Array.isArray(service.details) && service.details.length > 0 && (
                    <ul className="space-y-2 pt-4 border-t border-slate-100">
                      {service.details.map((detail, i) => (
                        <li key={i} className="flex items-center gap-2 text-xs text-slate-600 font-medium">
                          <CheckCircle2 className="w-4 h-4 text-yellow-500 flex-shrink-0" />
                          <HighlightText text={detail} query={q} />
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 4. CTA */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900"></div>
        <div className="absolute -bottom-1/2 -right-1/4 w-full h-full bg-[radial-gradient(circle,rgba(212,175,55,0.1)_0%,transparent_50%)]"></div>

        <div className="max-w-4xl mx-auto px-6 relative z-10 text-center">
          <div className="w-20 h-20 mx-auto bg-yellow-500/10 rounded-full flex items-center justify-center mb-8 border border-yellow-500/30">
            <MessageSquare className="w-10 h-10 text-yellow-500" />
          </div>
          <h2 className="text-4xl sm:text-5xl font-extrabold text-white mb-6">
            {cfg.ctaTitle1 || 'Prêt à lancer votre'}{' '}
            <span className="text-yellow-400">{cfg.ctaTitle2 || 'projet'}</span>?
          </h2>
          <p className="text-xl text-slate-300 mb-12 max-w-2xl mx-auto leading-relaxed">
            {cfg.ctaDesc}
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link
              to="/contact"
              className="inline-flex items-center justify-center gap-3 px-10 py-4 rounded-2xl bg-gradient-to-r from-yellow-400 to-yellow-600 text-slate-900 font-bold uppercase tracking-widest hover:shadow-xl hover:shadow-yellow-500/30 hover:-translate-y-1 transition-all"
            >
              {cfg.ctaBtn || 'Obtenir un devis gratuit'}
              <ArrowRight className="h-5 w-5" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
