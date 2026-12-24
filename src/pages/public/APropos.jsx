import { Eye, Target, ChevronRight, Award, Zap, HeartHandshake } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { useSite } from '../../context/SiteContext';
import { HighlightText, useSearchAutoScroll } from '../../utils/searchHighlight';

export default function APropos() {
  const { siteContent } = useSite();
  const cfg = siteContent.apropos || {};
  const [searchParams] = useSearchParams();
  const q = searchParams.get('q') || '';
  useSearchAutoScroll(q);

  const values = [
    {
      name: cfg.val1Name || 'Excellence',
      desc: cfg.val1Desc || "Nous visons l'excellence dans chaque production et chaque service que nous offrons.",
      icon: <Award className="w-6 h-6" />,
    },
    {
      name: cfg.val2Name || 'Innovation',
      desc: cfg.val2Desc || 'Nous adoptons les technologies modernes pour des solutions créatives et avant-gardistes.',
      icon: <Zap className="w-6 h-6" />,
    },
    {
      name: cfg.val3Name || 'Intégrité',
      desc: cfg.val3Desc || 'Nous agissons avec honnêteté et transparence envers nos clients et partenaires.',
      icon: <HeartHandshake className="w-6 h-6" />,
    },
    {
      name: cfg.val4Name || 'Impact social',
      desc: cfg.val4Desc || 'Nous croyons au rôle des médias dans le développement et la transformation de la société.',
      icon: <Target className="w-6 h-6" />,
    },
  ];

  return (
    <div className="bg-white min-h-screen">
      {/* 1. Hero Section (Fond blanc) */}
      <section className="bg-white text-slate-900 py-14 sm:py-20 md:py-28 text-center relative overflow-hidden border-b border-slate-200">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_top,rgba(212,175,55,0.12)_0%,transparent_70%)]"></div>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 relative z-10">
          <span className="inline-block px-3.5 sm:px-4 py-1.5 rounded-full text-[11px] sm:text-xs font-bold tracking-widest uppercase bg-yellow-50 text-yellow-700 border border-yellow-200 mb-5 sm:mb-6 animate-fade-in-up">
            <HighlightText text={cfg.heroBadge || 'Notre Histoire'} query={q} />
          </span>
          <h1 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold mb-6 sm:mb-8 tracking-tight text-slate-900 animate-fade-in-up">
            <HighlightText text={cfg.heroTitle1 || 'À propos de'} query={q} />{' '}
            <span className="text-brand-accent">
              <HighlightText text={cfg.heroTitle2 || 'nous'} query={q} />
            </span>
          </h1>
          <p className="text-base sm:text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed animate-fade-in-up">
            <HighlightText text={cfg.heroDesc} query={q} />
          </p>
        </div>
      </section>

      {/* 2. Qui sommes-nous */}
      <section className="py-14 sm:py-20 lg:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
            <div className="relative">
              <div className="hidden sm:block absolute -left-8 -top-8 w-24 h-24 bg-yellow-100 rounded-full blur-2xl opacity-50"></div>
              <h2 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 mb-6 sm:mb-8 relative z-10">
                <HighlightText text={cfg.whoTitle1 || "L'Agence des"} query={q} />{' '}
                <span className="text-brand-accent">
                  <HighlightText text={cfg.whoTitle2 || 'Talents'} query={q} />
                </span>
              </h2>
              <div className="space-y-5 sm:space-y-6 text-base sm:text-lg text-slate-600 leading-relaxed relative z-10">
                <p>
                  <strong className="text-slate-900 font-extrabold">SHINY MÉDIA</strong>{' '}
                  <HighlightText text={cfg.whoP1} query={q} />
                </p>
                <p>
                  <HighlightText text={cfg.whoP2} query={q} />
                </p>
                <p>
                  <HighlightText text={cfg.whoP3} query={q} />
                </p>
              </div>

              <Link
                to="/contact"
                className="inline-flex items-center gap-2 mt-10 font-bold text-brand-accent hover:text-slate-900 transition-colors uppercase tracking-widest text-sm group"
              >
                <HighlightText text={cfg.whoLinkText || 'Rencontrer notre équipe'} query={q} />
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>

            <div className="space-y-6 sm:space-y-8 relative">
              <div className="bg-white border border-slate-200 shadow-xl shadow-slate-200/40 rounded-2xl sm:rounded-3xl p-6 sm:p-8 lg:p-10 hover:-translate-y-2 transition-transform duration-300 relative overflow-hidden group">
                <div className="flex items-center gap-4 sm:gap-5 mb-4 sm:mb-6">
                  <div className="p-3 sm:p-4 bg-yellow-100 rounded-2xl text-yellow-700 shrink-0">
                    <Eye className="h-6 w-6 sm:h-8 sm:w-8" />
                  </div>
                  <h3 className="text-xl sm:text-2xl font-bold text-slate-900">
                    <HighlightText text={cfg.visionTitle || 'Notre Vision'} query={q} />
                  </h3>
                </div>
                <p className="text-slate-600 leading-relaxed text-base sm:text-lg">
                  <HighlightText text={cfg.visionDesc} query={q} />
                </p>
              </div>

              <div className="bg-white border border-slate-200 shadow-xl shadow-slate-200/40 rounded-2xl sm:rounded-3xl p-6 sm:p-8 lg:p-10 hover:-translate-y-2 transition-transform duration-300 relative overflow-hidden">
                <div className="flex items-center gap-4 sm:gap-5 mb-4 sm:mb-6">
                  <div className="p-3 sm:p-4 bg-amber-50 border border-amber-200 rounded-2xl text-brand-accent shrink-0">
                    <Target className="h-6 w-6 sm:h-8 sm:w-8" />
                  </div>
                  <h3 className="text-xl sm:text-2xl font-bold text-slate-900">
                    <HighlightText text={cfg.missionTitle || 'Notre Mission'} query={q} />
                  </h3>
                </div>
                <p className="text-slate-600 leading-relaxed text-base sm:text-lg">
                  <HighlightText text={cfg.missionDesc} query={q} />
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Valeurs */}
      <section className="py-14 sm:py-20 lg:py-24 bg-slate-50 border-t border-slate-200 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
          <div className="text-center mb-10 sm:mb-16">
            <span className="text-yellow-600 font-bold tracking-widest uppercase text-xs sm:text-sm mb-3 block">
              <HighlightText text={cfg.valuesBadge || "L'ADN Shiny"} query={q} />
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 mb-4 sm:mb-6">
              <HighlightText text={cfg.valuesTitle1 || 'Nos'} query={q} />{' '}
              <span className="text-brand-accent">
                <HighlightText text={cfg.valuesTitle2 || 'Valeurs'} query={q} />
              </span>
            </h2>
            <p className="text-slate-600 text-base sm:text-lg max-w-2xl mx-auto">
              <HighlightText text={cfg.valuesDesc} query={q} />
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-8">
            {values.map((val, idx) => (
              <div
                key={idx}
                className="bg-white border border-slate-200 rounded-2xl sm:rounded-3xl p-6 sm:p-8 shadow-sm hover:shadow-xl hover:border-yellow-400 hover:-translate-y-2 transition-all duration-300 group text-center"
              >
                <div className="w-14 h-14 sm:w-16 sm:h-16 mx-auto bg-slate-50 rounded-2xl flex items-center justify-center text-slate-500 mb-5 sm:mb-6 group-hover:bg-yellow-500 group-hover:text-white transition-colors duration-300">
                  {val.icon}
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-slate-900 mb-2 sm:mb-3">
                  <HighlightText text={val.name} query={q} />
                </h3>
                <p className="text-slate-600 leading-relaxed text-sm">
                  <HighlightText text={val.desc} query={q} />
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Fondateurs & Partenaires (Fond blanc) */}
      <section className="py-14 sm:py-20 lg:py-24 relative bg-white border-t border-slate-200 overflow-hidden text-center">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 relative z-10">
          <div className="text-yellow-500 mb-6 sm:mb-8 flex justify-center">
            <svg xmlns="http://www.w3.org/2000/svg" width="52" height="52" viewBox="0 0 24 24" fill="currentColor" className="opacity-60">
              <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z" />
            </svg>
          </div>
          <blockquote className="text-xl sm:text-3xl md:text-4xl font-light text-slate-800 leading-snug italic mb-10 sm:mb-16 max-w-4xl mx-auto">
            <HighlightText text={cfg.quote} query={q} />
          </blockquote>

          <div className="flex flex-col sm:flex-row justify-center items-center gap-4 sm:gap-8">
            <div className="w-full sm:w-auto px-6 py-4 sm:px-8 sm:py-5 bg-slate-50 border border-slate-200 rounded-2xl text-slate-900 font-medium shadow-sm hover:shadow-md transition-all">
              <span className="text-slate-500 block text-xs sm:text-sm mb-1 uppercase tracking-widest">
                Membres fondateurs
              </span>
              <span className="text-lg sm:text-xl text-yellow-600 font-bold">
                <HighlightText text={cfg.founders || 'SHINY COMPANY'} query={q} />
              </span>
            </div>

            <div className="hidden sm:block text-slate-400 font-light text-2xl">+</div>

            <div className="w-full sm:w-auto px-6 py-4 sm:px-8 sm:py-5 bg-slate-50 border border-slate-200 rounded-2xl text-slate-900 font-medium shadow-sm hover:shadow-md transition-all">
              <span className="text-slate-500 block text-xs sm:text-sm mb-1 uppercase tracking-widest">
                Partenaires officiels
              </span>
              <span className="text-lg sm:text-xl text-yellow-600 font-bold">
                <HighlightText text={cfg.partners || 'ASDPE-Asbl'} query={q} />
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
