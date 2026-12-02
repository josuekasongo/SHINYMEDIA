import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Globe, Save } from 'lucide-react';
import { useSite } from '../../context/SiteContext';

const TABS = [
  { id: 'general', label: 'Général & Réseaux' },
  { id: 'home', label: 'Accueil' },
  { id: 'apropos', label: 'À propos' },
  { id: 'services', label: 'Services (Textes)' },
  { id: 'contact', label: 'Contact' },
  { id: 'autres', label: 'Autres' },
];

const FIELD_DEFINITIONS = {
  general: [
    { key: 'topLinkAbout', label: 'Lien barre du haut : À propos', type: 'text' },
    { key: 'topLinkContact', label: 'Lien barre du haut : Contact', type: 'text' },
    { key: 'topLinkAdmin', label: 'Lien barre du haut : Espace Rédaction', type: 'text' },
    { key: 'footerCategoriesTitle', label: 'Titre colonne pied de page 1', type: 'text' },
    { key: 'footerJournalTitle', label: 'Titre colonne pied de page 2', type: 'text' },
    { key: 'footerDesc', label: 'Description du pied de page', type: 'textarea' },
    { key: 'copyright', label: 'Mention copyright', type: 'text' },
    { key: 'facebookUrl', label: 'Lien Facebook', type: 'url' },
    { key: 'instagramUrl', label: 'Lien Instagram', type: 'url' },
    { key: 'twitterUrl', label: 'Lien Twitter / X', type: 'url' },
    { key: 'youtubeUrl', label: 'Lien YouTube', type: 'url' },
  ],
  home: [
    { key: 'tickerLabel', label: 'Badge du bandeau d’actualité', type: 'text' },
    {
      key: 'breakingNews',
      label: 'Message flash personnalisé (laisser vide pour afficher le dernier article)',
      type: 'text',
    },
    { key: 'latestTitle', label: 'Titre colonne latérale', type: 'text' },
    { key: 'mustReadTitle', label: 'Titre section du bas', type: 'text' },
  ],
  apropos: [
    { key: 'heroBadge', label: 'Badge Hero', type: 'text' },
    { key: 'heroTitle1', label: 'Titre Hero (partie 1)', type: 'text' },
    { key: 'heroTitle2', label: 'Titre Hero (accentué)', type: 'text' },
    { key: 'heroDesc', label: 'Description Hero', type: 'textarea' },
    { key: 'whoTitle1', label: 'Titre Qui sommes-nous (partie 1)', type: 'text' },
    { key: 'whoTitle2', label: 'Titre Qui sommes-nous (accentué)', type: 'text' },
    { key: 'whoP1', label: 'Paragraphe 1 (après SHINY MEDIA)', type: 'textarea' },
    { key: 'whoP2', label: 'Paragraphe 2', type: 'textarea' },
    { key: 'whoP3', label: 'Paragraphe 3', type: 'textarea' },
    { key: 'whoLinkText', label: 'Texte du lien vers Contact', type: 'text' },
    { key: 'visionTitle', label: 'Titre Vision', type: 'text' },
    { key: 'visionDesc', label: 'Texte Vision', type: 'textarea' },
    { key: 'missionTitle', label: 'Titre Mission', type: 'text' },
    { key: 'missionDesc', label: 'Texte Mission', type: 'textarea' },
    { key: 'valuesBadge', label: 'Badge Valeurs', type: 'text' },
    { key: 'valuesTitle1', label: 'Titre Valeurs (partie 1)', type: 'text' },
    { key: 'valuesTitle2', label: 'Titre Valeurs (accentué)', type: 'text' },
    { key: 'valuesDesc', label: 'Description Valeurs', type: 'textarea' },
    { key: 'val1Name', label: 'Valeur 1 - Titre', type: 'text' },
    { key: 'val1Desc', label: 'Valeur 1 - Description', type: 'text' },
    { key: 'val2Name', label: 'Valeur 2 - Titre', type: 'text' },
    { key: 'val2Desc', label: 'Valeur 2 - Description', type: 'text' },
    { key: 'val3Name', label: 'Valeur 3 - Titre', type: 'text' },
    { key: 'val3Desc', label: 'Valeur 3 - Description', type: 'text' },
    { key: 'val4Name', label: 'Valeur 4 - Titre', type: 'text' },
    { key: 'val4Desc', label: 'Valeur 4 - Description', type: 'text' },
    { key: 'quote', label: 'Citation', type: 'textarea' },
    { key: 'founders', label: 'Membres fondateurs', type: 'text' },
    { key: 'partners', label: 'Partenaires officiels', type: 'text' },
  ],
  services: [
    { key: 'heroBadge', label: 'Badge Hero', type: 'text' },
    { key: 'heroTitle1', label: 'Titre Hero (partie 1)', type: 'text' },
    { key: 'heroTitle2', label: 'Titre Hero (accentué)', type: 'text' },
    { key: 'heroDesc', label: 'Description Hero', type: 'textarea' },
    { key: 'methTitle1', label: 'Titre Méthodologie (partie 1)', type: 'text' },
    { key: 'methTitle2', label: 'Titre Méthodologie (accentué)', type: 'text' },
    { key: 'methDesc', label: 'Description Méthodologie', type: 'textarea' },
    { key: 'meth1Title', label: 'Étape 1 - Titre', type: 'text' },
    { key: 'meth1Desc', label: 'Étape 1 - Description', type: 'textarea' },
    { key: 'meth2Title', label: 'Étape 2 - Titre', type: 'text' },
    { key: 'meth2Desc', label: 'Étape 2 - Description', type: 'textarea' },
    { key: 'meth3Title', label: 'Étape 3 - Titre', type: 'text' },
    { key: 'meth3Desc', label: 'Étape 3 - Description', type: 'textarea' },
    { key: 'catTitle1', label: 'Titre Catalogue (partie 1)', type: 'text' },
    { key: 'catTitle2', label: 'Titre Catalogue (accentué)', type: 'text' },
    { key: 'catDesc', label: 'Description Catalogue', type: 'textarea' },
    { key: 'ctaTitle1', label: 'Titre CTA (partie 1)', type: 'text' },
    { key: 'ctaTitle2', label: 'Titre CTA (accentué)', type: 'text' },
    { key: 'ctaDesc', label: 'Description CTA', type: 'textarea' },
    { key: 'ctaBtn', label: 'Texte du bouton CTA', type: 'text' },
  ],
  contact: [
    { key: 'heroBadge', label: 'Badge Hero', type: 'text' },
    { key: 'heroTitle1', label: 'Titre Hero (partie 1)', type: 'text' },
    { key: 'heroTitle2', label: 'Titre Hero (accentué)', type: 'text' },
    { key: 'heroDesc', label: 'Description Hero', type: 'textarea' },
    { key: 'infoTitle', label: 'Titre Coordonnées', type: 'text' },
    { key: 'phoneHours', label: 'Horaires téléphone', type: 'text' },
    { key: 'phone1', label: 'Téléphone 1', type: 'text' },
    { key: 'phone2', label: 'Téléphone 2', type: 'text' },
    { key: 'emailDesc', label: 'Sous-titre Email', type: 'text' },
    { key: 'email', label: 'Adresse Email', type: 'email' },
    { key: 'addressLabel', label: 'Libellé Adresse', type: 'text' },
    { key: 'address', label: 'Adresse / Ville / Pays', type: 'text' },
    { key: 'formTitle', label: 'Titre du formulaire', type: 'text' },
    { key: 'formDesc', label: 'Description du formulaire', type: 'textarea' },
  ],
  autres: [
    { key: 'heroBadge', label: 'Badge Hero', type: 'text' },
    { key: 'heroTitle', label: 'Titre principal', type: 'text' },
    { key: 'heroDesc', label: 'Description Hero', type: 'textarea' },
    { key: 'articlesSub', label: 'Sous-titre section Articles', type: 'text' },
    { key: 'articlesTitle', label: 'Titre section Articles', type: 'text' },
    { key: 'formatsSub', label: 'Sous-titre section Formats', type: 'text' },
    { key: 'formatsTitle', label: 'Titre section Formats', type: 'text' },
    { key: 'format1Title', label: 'Carte Format 1 - Titre', type: 'text' },
    { key: 'format1Tag', label: 'Carte Format 1 - Badge', type: 'text' },
    { key: 'format1Desc', label: 'Carte Format 1 - Description', type: 'textarea' },
    { key: 'format2Title', label: 'Carte Format 2 - Titre', type: 'text' },
    { key: 'format2Tag', label: 'Carte Format 2 - Badge', type: 'text' },
    { key: 'format2Desc', label: 'Carte Format 2 - Description', type: 'textarea' },
    { key: 'format3Title', label: 'Carte Format 3 - Titre', type: 'text' },
    { key: 'format3Tag', label: 'Carte Format 3 - Badge', type: 'text' },
    { key: 'format3Desc', label: 'Carte Format 3 - Description', type: 'textarea' },
    { key: 'format4Title', label: 'Carte Format 4 - Titre', type: 'text' },
    { key: 'format4Tag', label: 'Carte Format 4 - Badge', type: 'text' },
    { key: 'format4Desc', label: 'Carte Format 4 - Description', type: 'textarea' },
    { key: 'universeSub', label: 'Sous-titre section Univers', type: 'text' },
    { key: 'universeTitle', label: 'Titre section Univers', type: 'text' },
    { key: 'ctaTitle', label: 'Titre bannière du bas', type: 'text' },
    { key: 'ctaDesc', label: 'Texte bannière du bas', type: 'textarea' },
  ],
};

function AdminSiteContent() {
  const { siteContent, updateSiteSection } = useSite();
  const [activeTab, setActiveTab] = useState('general');
  const [draft, setDraft] = useState(siteContent[activeTab] || {});
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  useEffect(() => {
    setDraft(siteContent[activeTab] || {});
    setFeedback({ type: '', text: '' });
  }, [activeTab, siteContent]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback({ type: '', text: '' });
    try {
      await updateSiteSection(activeTab, draft);
      setFeedback({ type: 'success', text: 'Contenu enregistré dans MySQL et mis à jour sur le site.' });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Erreur lors de la sauvegarde.' });
    } finally {
      setSaving(false);
    }
  };

  const fields = FIELD_DEFINITIONS[activeTab] || [];

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <div className="bg-slate-800/90 p-6 sm:p-8 rounded-2xl border border-slate-700/60 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
            <Globe className="w-7 h-7 text-red-400" /> Contenu des Pages
          </h1>
          <p className="text-slate-400 text-sm sm:text-base mt-1">
            Modifiez dynamiquement les textes, coordonnées et liens de chaque page du site.
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
              activeTab === tab.id
                ? 'bg-gradient-to-r from-red-600 to-rose-700 text-white shadow-lg shadow-red-900/30'
                : 'bg-slate-800 text-slate-300 border border-slate-700 hover:bg-slate-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {feedback.text && (
        <div
          className={`p-4 rounded-xl border text-sm flex items-center gap-2.5 ${
            feedback.type === 'success'
              ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-200'
              : 'bg-rose-950/70 border-rose-500/50 text-rose-200'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      <form
        onSubmit={handleSave}
        className="bg-slate-800/80 border border-slate-700/60 rounded-2xl p-6 sm:p-8 space-y-5 shadow-xl"
      >
        {fields.map((field) => (
          <div key={field.key}>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
              {field.label}
            </label>
            {field.type === 'textarea' ? (
              <textarea
                rows={3}
                value={draft[field.key] ?? ''}
                onChange={(e) => setDraft((p) => ({ ...p, [field.key]: e.target.value }))}
                className="w-full p-3.5 bg-slate-900/90 border border-slate-700 rounded-xl text-slate-100 text-sm focus:outline-none focus:border-red-500"
              />
            ) : (
              <input
                type={field.type}
                value={draft[field.key] ?? ''}
                onChange={(e) => setDraft((p) => ({ ...p, [field.key]: e.target.value }))}
                className="w-full p-3.5 bg-slate-900/90 border border-slate-700 rounded-xl text-slate-100 text-sm focus:outline-none focus:border-red-500"
              />
            )}
          </div>
        ))}

        <div className="pt-4 border-t border-slate-700/60 flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 disabled:opacity-60 text-white font-bold text-sm inline-flex items-center gap-2 shadow-lg shadow-red-900/30"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Enregistrement...' : 'Enregistrer cette page'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default AdminSiteContent;
