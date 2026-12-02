import { Eye, Target, ChevronRight, Award, Zap, HeartHandshake } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSite } from '../../context/SiteContext';

export default function APropos() {
  const { siteContent } = useSite();
  const cfg = siteContent.apropos || {};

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
    <div className="bg-slate-50 min-h-screen">
      {/* 1. Hero Section */}
      <section className="bg-slate-900 text-white py-32 text-center relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_top,rgba(212,175,55,0.15)_0%,transparent_70%)]"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-yellow-500/10 rounded-full blur-3xl"></div>

        <div className="max-w-4xl mx-auto px-6 relative z-10">
          <span className="inline-block px-4 py-1.5 rounded-full text-xs font-bold tracking-widest uppercase bg-yellow-500/10 text-yellow-500 border border-yellow-500/20 mb-6 animate-fade-in-up">
            {cfg.heroBadge || 'Notre Histoire'}
          </span>
          <h1 className="text-5xl sm:text-7xl font-extrabold mb-8 tracking-tight animate-fade-in-up">
            {cfg.heroTitle1 || 'À propos de'}{' '}
            <span className="text-yellow-400">{cfg.heroTitle2 || 'Nous'}</span>
          </h1>
          <p className="text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed animate-fade-in-up">
            {cfg.heroDesc}
          </p>
        </div>
      </section>

      {/* 2. Qui sommes-nous */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="relative">
              <div className="absolute -left-8 -top-8 w-24 h-24 bg-yellow-100 rounded-full blur-2xl opacity-50"></div>
              <h2 className="text-4xl sm:text-5xl font-extrabold text-slate-900 mb-8 relative z-10">
                {cfg.whoTitle1 || "L'Agence des"}{' '}
                <span className="text-gradient">{cfg.whoTitle2 || 'Talents'}</span>
              </h2>
              <div className="space-y-6 text-lg text-slate-600 leading-relaxed relative z-10">
                <p>
                  <strong className="text-slate-900 font-extrabold">SHINY MEDIA</strong> {cfg.whoP1}
                </p>
                <p>{cfg.whoP2}</p>
                <p>{cfg.whoP3}</p>
              </div>

              <Link
                to="/contact"
                className="inline-flex items-center gap-2 mt-10 font-bold text-yellow-600 hover:text-yellow-500 transition-colors uppercase tracking-widest text-sm group"
              >
                {cfg.whoLinkText || 'Rencontrer notre équipe'}
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>

            <div className="space-y-8 relative">
              <div className="bg-white border border-slate-100 shadow-xl shadow-slate-200/40 rounded-3xl p-10 hover:-translate-y-2 transition-transform duration-300 relative overflow-hidden group">
                <div className="flex items-center gap-5 mb-6">
                  <div className="p-4 bg-yellow-100 rounded-2xl text-yellow-600">
                    <Eye className="h-8 w-8" />
                  </div>
                  <h3 className="text-2xl font-bold text-slate-900">
                    {cfg.visionTitle || 'Notre Vision'}
                  </h3>
                </div>
                <p className="text-slate-600 leading-relaxed text-lg">{cfg.visionDesc}</p>
              </div>

              <div className="bg-slate-900 border border-slate-800 shadow-xl shadow-slate-900/20 rounded-3xl p-10 hover:-translate-y-2 transition-transform duration-300 relative overflow-hidden">
                <div className="flex items-center gap-5 mb-6">
                  <div className="p-4 bg-slate-800 rounded-2xl text-yellow-500">
                    <Target className="h-8 w-8" />
                  </div>
                  <h3 className="text-2xl font-bold text-white">
                    {cfg.missionTitle || 'Notre Mission'}
                  </h3>
                </div>
                <p className="text-slate-400 leading-relaxed text-lg">{cfg.missionDesc}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Valeurs */}
      <section className="py-24 bg-slate-50 border-t border-slate-200 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="text-center mb-16">
            <span className="text-yellow-600 font-bold tracking-widest uppercase text-sm mb-3 block">
              {cfg.valuesBadge || "L'ADN Shiny"}
            </span>
            <h2 className="text-4xl sm:text-5xl font-extrabold text-slate-900 mb-6">
              {cfg.valuesTitle1 || 'Nos'} <span className="text-gradient">{cfg.valuesTitle2 || 'Valeurs'}</span>
            </h2>
            <p className="text-slate-500 text-lg max-w-2xl mx-auto">
              {cfg.valuesDesc}
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((val, idx) => (
              <div
                key={idx}
                className="bg-white border border-slate-100 rounded-3xl p-8 shadow-sm hover:shadow-2xl hover:border-yellow-400 hover:-translate-y-2 transition-all duration-300 group text-center"
              >
                <div className="w-16 h-16 mx-auto bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400 mb-6 group-hover:bg-yellow-500 group-hover:text-white transition-colors duration-300">
                  {val.icon}
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">{val.name}</h3>
                <p className="text-slate-500 leading-relaxed text-sm">{val.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Fondateurs & Partenaires */}
      <section className="py-24 relative bg-slate-900 overflow-hidden text-center">
        <div className="max-w-5xl mx-auto px-6 relative z-10">
          <div className="text-yellow-500 mb-8 flex justify-center">
            <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="currentColor" className="opacity-50">
              <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z" />
            </svg>
          </div>
          <blockquote className="text-3xl md:text-4xl font-light text-white leading-tight italic mb-16 max-w-4xl mx-auto">
            {cfg.quote}
          </blockquote>

          <div className="flex flex-col md:flex-row justify-center items-center gap-8">
            <div className="px-8 py-5 bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl text-white font-medium hover:bg-white/10 transition-colors">
              <span className="text-slate-400 block text-sm mb-1 uppercase tracking-widest">
                Membres fondateurs
              </span>
              <span className="text-xl text-yellow-400 font-bold">{cfg.founders || 'SHINY COMPANY'}</span>
            </div>

            <div className="hidden md:block text-slate-600 font-light text-2xl">+</div>

            <div className="px-8 py-5 bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl text-white font-medium hover:bg-white/10 transition-colors">
              <span className="text-slate-400 block text-sm mb-1 uppercase tracking-widest">
                Partenaires officiels
              </span>
              <span className="text-xl text-yellow-400 font-bold">{cfg.partners || 'ASDPE-Asbl'}</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
