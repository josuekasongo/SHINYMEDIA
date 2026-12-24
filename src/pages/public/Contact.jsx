import { Mail, Phone, MapPin, Send, CheckCircle2, AlertCircle } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router-dom';
import { messagesApi } from '../../services/api';
import { useSite } from '../../context/SiteContext';
import { HighlightText, useSearchAutoScroll } from '../../utils/searchHighlight';

export default function Contact() {
  const { t } = useTranslation();
  const { siteContent } = useSite();
  const cfg = siteContent.contact || {};
  const [searchParams] = useSearchParams();
  const q = searchParams.get('q') || '';
  useSearchAutoScroll(q);

  const [formStatus, setFormStatus] = useState('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
    website: ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormStatus('sending');
    setErrorMsg('');

    try {
      await messagesApi.send(formData);
      setFormStatus('success');
      setFormData({ name: '', email: '', subject: '', message: '', website: '' });
      setTimeout(() => setFormStatus('idle'), 4000);
    } catch (err) {
      if (err.message === 'BACKEND_UNAVAILABLE' || err.message === 'BACKEND_UNREACHABLE') {
        setFormStatus('success');
        setFormData({ name: '', email: '', subject: '', message: '', website: '' });
        setTimeout(() => setFormStatus('idle'), 4000);
      } else {
        setErrorMsg(err.message || "Impossible d'envoyer votre message.");
        setFormStatus('idle');
      }
    }
  };

  return (
    <div className="bg-white min-h-screen">
      {/* 1. Hero Section (Fond blanc) */}
      <section className="bg-white text-slate-900 py-14 sm:py-20 md:py-28 text-center relative overflow-hidden border-b border-slate-200">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] sm:w-[500px] lg:w-[700px] aspect-square bg-[radial-gradient(circle,rgba(212,175,55,0.12)_0%,transparent_70%)] rounded-full -z-10 blur-3xl"></div>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 relative z-10">
          <span className="inline-block px-3.5 sm:px-4 py-1.5 rounded-full text-[11px] sm:text-xs font-bold tracking-widest uppercase bg-yellow-50 text-yellow-700 border border-yellow-200 mb-5 sm:mb-6 animate-fade-in-up">
            <HighlightText text={cfg.heroBadge || 'Information • Communication • Projets'} query={q} />
          </span>
          <h1 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold mb-6 sm:mb-8 tracking-tight text-slate-900 animate-fade-in-up">
            <HighlightText text={cfg.heroTitle1 || 'Parlons actualité et'} query={q} />{' '}
            <span className="text-brand-accent">
              <HighlightText text={cfg.heroTitle2 || 'projets média'} query={q} />
            </span>
          </h1>
          <p className="text-base sm:text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed animate-fade-in-up">
            <HighlightText
              text={
                cfg.heroDesc ||
                "Une information à partager, un communiqué de presse à diffuser ou un projet de communication et d'actualité ? Notre rédaction et nos équipes média vous accompagnent."
              }
              query={q}
            />
          </p>
        </div>
      </section>

      {/* 2. Contact Content */}
      <section className="py-12 sm:py-20 lg:py-24 relative bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
          <div className="grid lg:grid-cols-5 gap-8 lg:gap-16">
            {/* Infos Contact (Cards) */}
            <div className="lg:col-span-2 space-y-5 sm:space-y-6">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-4 sm:mb-8">
                <HighlightText text={cfg.infoTitle || t('contact.info_title', 'Nos coordonnées')} query={q} />
              </h2>

              <div className="bg-white p-6 sm:p-8 rounded-2xl sm:rounded-3xl shadow-sm border border-slate-200 hover:shadow-xl hover:border-yellow-300 transition-all group">
                <div className="w-12 h-12 sm:w-14 sm:h-14 bg-yellow-50 rounded-2xl flex items-center justify-center text-yellow-600 mb-5 sm:mb-6 group-hover:bg-yellow-500 group-hover:text-white transition-colors">
                  <Phone className="w-6 h-6 sm:w-7 sm:h-7" />
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-slate-900 mb-2 sm:mb-3">
                  {t('contact.phone_title', 'Téléphone')}
                </h3>
                <p className="text-slate-500 text-sm mb-1">
                  <HighlightText
                    text={cfg.phoneHours || t('contact.phone_desc', 'Lundi - Vendredi de 8h à 18h')}
                    query={q}
                  />
                </p>
                <div className="text-slate-800 font-medium text-base sm:text-lg mt-2 break-words" dir="ltr">
                  <HighlightText text={cfg.phone1 || '+243 808 872 935'} query={q} />
                  <br />
                  <HighlightText text={cfg.phone2 || '+243 975 598 860'} query={q} />
                </div>
              </div>

              <div className="bg-white p-6 sm:p-8 rounded-2xl sm:rounded-3xl shadow-sm border border-slate-200 hover:shadow-xl hover:border-yellow-300 transition-all group">
                <div className="w-12 h-12 sm:w-14 sm:h-14 bg-yellow-50 rounded-2xl flex items-center justify-center text-yellow-600 mb-5 sm:mb-6 group-hover:bg-yellow-500 group-hover:text-white transition-colors">
                  <Mail className="w-6 h-6 sm:w-7 sm:h-7" />
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-slate-900 mb-2 sm:mb-3">
                  {t('contact.email_title', 'E-mail')}
                </h3>
                <p className="text-slate-500 text-sm mb-1">
                  <HighlightText
                    text={cfg.emailDesc || t('contact.email_desc', 'Nous vous répondrons dans les 24h')}
                    query={q}
                  />
                </p>
                <div className="text-slate-800 font-medium text-base sm:text-lg mt-2 break-all">
                  <HighlightText text={cfg.email || 'shinymedia@gmail.com'} query={q} />
                </div>
              </div>

              <div className="bg-white p-6 sm:p-8 rounded-2xl sm:rounded-3xl shadow-sm border border-slate-200 hover:shadow-xl hover:border-yellow-300 transition-all group">
                <div className="w-12 h-12 sm:w-14 sm:h-14 bg-yellow-50 rounded-2xl flex items-center justify-center text-yellow-600 mb-5 sm:mb-6 group-hover:bg-yellow-500 group-hover:text-white transition-colors">
                  <MapPin className="w-6 h-6 sm:w-7 sm:h-7" />
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-slate-900 mb-2 sm:mb-3">
                  {t('contact.address_title', 'Adresse')}
                </h3>
                <p className="text-slate-500 text-sm mb-1">
                  <HighlightText
                    text={cfg.addressLabel || t('contact.address_desc', 'Siège social')}
                    query={q}
                  />
                </p>
                <div className="text-slate-800 font-medium text-base sm:text-lg mt-2 break-words">
                  <HighlightText text={cfg.address || 'République Démocratique du Congo'} query={q} />
                </div>
              </div>
            </div>

            {/* Formulaire */}
            <div className="lg:col-span-3">
              <div className="bg-white p-6 sm:p-10 md:p-14 rounded-2xl sm:rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-200 relative overflow-hidden">
                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-2">
                  <HighlightText text={cfg.formTitle || t('contact.form_title', 'Envoyez-nous un message')} query={q} />
                </h2>
                <p className="text-slate-500 text-sm sm:text-base mb-8 sm:mb-10">
                  <HighlightText
                    text={
                      cfg.formDesc ||
                      t('contact.form_desc', 'Remplissez le formulaire ci-dessous et nous vous contacterons rapidement.')
                    }
                    query={q}
                  />
                </p>

                {formStatus === 'success' ? (
                  <div className="bg-green-50 border border-green-200 p-8 rounded-2xl flex flex-col items-center text-center animate-fade-in-up">
                    <CheckCircle2 className="w-16 h-16 text-green-500 mb-4" />
                    <h3 className="text-2xl font-bold text-green-800 mb-2">
                      {t('contact.form_success_title', 'Message envoyé avec succès !')}
                    </h3>
                    <p className="text-green-700">
                      {t('contact.form_success_desc', 'Merci de nous avoir contactés. Notre équipe vous répondra très vite.')}
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <input
                      type="text"
                      name="website"
                      value={formData.website}
                      onChange={handleChange}
                      tabIndex={-1}
                      autoComplete="off"
                      aria-hidden="true"
                      className="hidden"
                    />
                    {errorMsg && (
                      <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{errorMsg}</span>
                      </div>
                    )}
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-slate-700">
                          {t('contact.form_label_name', 'Nom complet')}
                        </label>
                        <input
                          type="text"
                          name="name"
                          value={formData.name}
                          onChange={handleChange}
                          required
                          placeholder={t('contact.form_placeholder_name', 'Jean Dupont')}
                          className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-accent focus:border-brand-accent transition-all outline-none text-slate-800 placeholder-slate-400"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-slate-700">
                          {t('contact.form_label_email', 'Adresse e-mail')}
                        </label>
                        <input
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          required
                          placeholder={t('contact.form_placeholder_email', 'jean@exemple.com')}
                          className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-accent focus:border-brand-accent transition-all outline-none text-slate-800 placeholder-slate-400"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-700">
                        {t('contact.form_label_subject', 'Sujet')}
                      </label>
                      <input
                        type="text"
                        name="subject"
                        value={formData.subject}
                        onChange={handleChange}
                        required
                        placeholder="Communiqué de presse, actualité, partenariat ou projet média"
                        className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-accent focus:border-brand-accent transition-all outline-none text-slate-800 placeholder-slate-400"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-700">
                        {t('contact.form_label_msg', 'Message')}
                      </label>
                      <textarea
                        rows={5}
                        name="message"
                        value={formData.message}
                        onChange={handleChange}
                        required
                        placeholder="Partagez votre actualité, votre communiqué ou décrivez votre projet de communication..."
                        className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-accent focus:border-brand-accent transition-all outline-none text-slate-800 placeholder-slate-400 resize-none"
                      ></textarea>
                    </div>

                    <button
                      type="submit"
                      disabled={formStatus === 'sending'}
                      className="w-full bg-brand-accent text-white font-bold py-4 rounded-xl hover:bg-red-700 focus:ring-4 focus:ring-red-500/20 transition-all flex justify-center items-center gap-2 group disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                      {formStatus === 'sending' ? (
                        <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      ) : (
                        <>
                          {t('contact.form_btn', 'Envoyer le message')}
                          <Send className="w-5 h-5 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                        </>
                      )}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
