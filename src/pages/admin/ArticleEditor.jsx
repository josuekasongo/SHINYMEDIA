import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  ArrowLeft, 
  Save, 
  Image as ImageIcon, 
  CheckCircle2, 
  AlertCircle, 
  Sparkles,
  Eye,
  Send,
  Upload,
  X,
  Link as LinkIcon
} from 'lucide-react';
import { useArticles } from '../../context/ArticleContext';
import { useSite } from '../../context/SiteContext';
import { uploadApi } from '../../services/api';

function ArticleEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getArticleById, addArticle, updateArticle, backendConnected } = useArticles();
  const { categories: rawCategories } = useSite();
  const articleCategories = rawCategories.filter((c) => c.path !== '/');

  const isEditMode = Boolean(id);

  const [formData, setFormData] = useState({
    title: '',
    summary: '',
    content: '',
    category: 'Politique',
    author: 'Jean Dupont',
    imageUrl: '',
    status: 'published',
    isFeatured: false
  });

  const [showUrlInput, setShowUrlInput] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  useEffect(() => {
    if (isEditMode) {
      const existing = getArticleById(id);
      if (existing) {
        setFormData({
          title: existing.title || '',
          summary: existing.summary || '',
          content: existing.content || '',
          category: existing.category || 'Politique',
          author: existing.author || 'Jean Dupont',
          imageUrl: existing.imageUrl || '',
          status: existing.status || 'published',
          isFeatured: Boolean(existing.isFeatured)
        });
      } else {
        setError("L'article demandé est introuvable.");
      }
    }
  }, [id, isEditMode, getArticleById]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e, targetStatus = null) => {
    if (e) e.preventDefault();
    setError('');

    if (!formData.title.trim()) {
      setError('Veuillez saisir un titre pour l\'article.');
      return;
    }

    if (!formData.content.trim()) {
      setError('Le contenu de l\'article ne peut pas être vide.');
      return;
    }

    setIsSubmitting(true);

    const finalStatus = targetStatus || formData.status;
    const payload = {
      ...formData,
      status: finalStatus
    };

    try {
      if (isEditMode) {
        await updateArticle(id, payload);
      } else {
        await addArticle(payload);
      }

      navigate('/admin');
    } catch (err) {
      console.error(err);
      setError(err.message || 'Une erreur est survenue lors de l\'enregistrement.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-700/60 pb-6">
        <div className="flex items-center gap-4">
          <Link 
            to="/admin" 
            className="p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-slate-400 hover:text-white hover:bg-slate-700 transition-all"
            title="Retour au tableau de bord"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              {isEditMode ? 'Modifier l\'article' : 'Rédiger un nouvel article'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
              Remplissez les champs ci-dessous puis choisissez de publier ou sauvegarder en brouillon.
            </p>
          </div>
        </div>

        {/* Buttons Bar */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={(e) => handleSubmit(e, 'draft')}
            disabled={isSubmitting}
            className="flex-1 sm:flex-initial px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-slate-200 hover:bg-slate-700 transition-all font-semibold text-sm flex items-center justify-center gap-2"
          >
            <Save className="w-4 h-4 text-slate-400" /> Sauvegarder Brouillon
          </button>

          <button
            type="button"
            onClick={(e) => handleSubmit(e, 'published')}
            disabled={isSubmitting}
            className="flex-1 sm:flex-initial px-6 py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-700 text-white font-bold hover:from-red-500 hover:to-rose-600 transition-all shadow-lg shadow-red-900/30 text-sm flex items-center justify-center gap-2"
          >
            <Send className="w-4 h-4" /> {isEditMode ? 'Mettre à jour' : 'Publier Maintenant'}
          </button>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="bg-rose-950/70 border border-rose-500/50 p-4 rounded-xl text-rose-200 flex items-center gap-3 text-sm animate-fade-in">
          <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Main Form */}
      <form onSubmit={(e) => handleSubmit(e)} className="bg-slate-800/80 border border-slate-700/60 rounded-2xl p-6 sm:p-8 space-y-6 shadow-xl">
        {/* Title */}
        <div>
          <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-300 mb-2">
            Titre de l'article *
          </label>
          <input 
            type="text" 
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder="Saisissez un titre accrocheur..." 
            className="w-full text-xl sm:text-2xl font-serif p-4 bg-slate-900/90 border border-slate-700/80 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition-all"
            required
          />
        </div>

        {/* Summary (Chapô) */}
        <div>
          <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-300 mb-2">
            Résumé (Chapô / Extrait)
          </label>
          <textarea 
            name="summary"
            rows="3"
            value={formData.summary}
            onChange={handleChange}
            placeholder="Un bref résumé engageant pour introduire l'article..." 
            className="w-full p-4 bg-slate-900/90 border border-slate-700/80 rounded-xl text-slate-200 placeholder-slate-500 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 text-sm leading-relaxed transition-all"
          />
        </div>

        {/* Metadata Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {/* Category */}
          <div>
            <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-300 mb-2">
              Catégorie
            </label>
            <select 
              name="category"
              value={formData.category}
              onChange={handleChange}
              className="w-full p-3.5 bg-slate-900/90 border border-slate-700/80 rounded-xl text-slate-200 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 text-sm font-semibold cursor-pointer"
            >
              {articleCategories.map((cat) => (
                <option key={cat.id} value={cat.name === 'Économie' ? 'Economie' : cat.name}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          {/* Author */}
          <div>
            <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-300 mb-2">
              Nom de l'Auteur
            </label>
            <input 
              type="text" 
              name="author"
              value={formData.author}
              onChange={handleChange}
              placeholder="Nom du rédacteur..." 
              className="w-full p-3.5 bg-slate-900/90 border border-slate-700/80 rounded-xl text-slate-200 placeholder-slate-500 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 text-sm"
            />
          </div>
        </div>

        {/* Image Selection & Preview */}
        <div className="space-y-3">
          <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-300">
            Photo de l'annonce / Couverture *
          </label>
          <p className="text-xs text-slate-400">
            Choisissez une photo depuis votre appareil, sélectionnez une image suggérée ou indiquez un lien web.
          </p>

          {/* Mode switch tabs & Uploader */}
          <div className="bg-slate-900/90 border border-slate-700/80 rounded-xl p-4 space-y-4">
            <div className="flex flex-wrap gap-2">
              <label className="flex-1 min-w-[140px] cursor-pointer">
                <input 
                  type="file" 
                  accept="image/*" 
                  className="hidden" 
                  onChange={async (e) => {
                    const file = e.target.files && e.target.files[0];
                    if (!file) return;
                    setError('');
                    if (backendConnected) {
                      setIsUploadingImage(true);
                      try {
                        const res = await uploadApi.uploadImage(file);
                        setFormData(prev => ({ ...prev, imageUrl: res.url }));
                      } catch (err) {
                        setError(err.message || 'Erreur lors du téléversement de l\'image.');
                      } finally {
                        setIsUploadingImage(false);
                      }
                    } else {
                      const reader = new FileReader();
                      reader.onloadend = () => {
                        setFormData(prev => ({ ...prev, imageUrl: reader.result }));
                      };
                      reader.readAsDataURL(file);
                    }
                  }}
                />
                <div className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-red-600/20 hover:bg-red-600/30 border border-red-500/40 text-red-300 font-semibold text-xs transition-all">
                  <Upload className="w-4 h-4" /> {isUploadingImage ? 'Téléversement...' : 'Importer un fichier'}
                </div>
              </label>

              <button
                type="button"
                onClick={() => setShowUrlInput(!showUrlInput)}
                className={`py-2.5 px-4 rounded-lg border font-semibold text-xs flex items-center justify-center gap-2 transition-all ${
                  showUrlInput 
                    ? 'bg-slate-700 border-slate-500 text-white' 
                    : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
                }`}
              >
                <LinkIcon className="w-4 h-4" /> Lien URL Web
              </button>
            </div>

            {/* URL Input field if toggled or if custom URL is set */}
            {(showUrlInput || (formData.imageUrl && !formData.imageUrl.startsWith('data:'))) && (
              <div className="pt-2">
                <input 
                  type="url" 
                  name="imageUrl"
                  value={formData.imageUrl}
                  onChange={handleChange}
                  placeholder="https://images.unsplash.com/..." 
                  className="w-full p-3 bg-slate-950 border border-slate-700 rounded-lg text-slate-200 placeholder-slate-500 focus:outline-none focus:border-red-500 text-xs"
                />
              </div>
            )}

            {/* Preset Images Gallery */}
            <div>
              <p className="text-xs font-semibold text-slate-400 mb-2">Ou choisissez parmi nos images suggérées :</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { name: 'Économie', url: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&h=500&fit=crop&auto=format' },
                  { name: 'Politique', url: 'https://images.unsplash.com/photo-1541872526868-b7fdb2ebc413?w=800&h=500&fit=crop&auto=format' },
                  { name: 'Culture', url: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800&h=500&fit=crop&auto=format' },
                  { name: 'Sport', url: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=800&h=500&fit=crop&auto=format' },
                  { name: 'Technologie', url: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&h=500&fit=crop&auto=format' },
                  { name: 'Société', url: 'https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?w=800&h=500&fit=crop&auto=format' }
                ].map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setFormData(prev => ({ ...prev, imageUrl: preset.url }))}
                    className={`relative rounded-lg overflow-hidden h-16 border-2 transition-all group ${
                      formData.imageUrl === preset.url ? 'border-red-500 ring-2 ring-red-500/50' : 'border-transparent hover:border-slate-500'
                    }`}
                  >
                    <img src={preset.url} alt={preset.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center p-1">
                      <span className="text-[10px] font-bold text-white tracking-wide truncate">{preset.name}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Selected Image Preview */}
            {formData.imageUrl ? (
              <div className="relative w-full h-56 rounded-xl overflow-hidden bg-slate-950 border border-slate-700/80 mt-4 group">
                <img 
                  src={formData.imageUrl} 
                  alt="Aperçu de la couverture choisie" 
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.style.display = 'none';
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent flex items-end justify-between p-4">
                  <div className="bg-slate-900/90 border border-slate-700 text-slate-200 px-3 py-1 rounded-lg text-xs font-semibold backdrop-blur-md flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Photo sélectionnée
                  </div>
                  <button
                    type="button"
                    onClick={() => setFormData(prev => ({ ...prev, imageUrl: '' }))}
                    className="px-3 py-1 rounded-lg bg-rose-600/80 hover:bg-rose-600 text-white text-xs font-semibold backdrop-blur-md flex items-center gap-1 transition-all"
                  >
                    <X className="w-3.5 h-3.5" /> Retirer la photo
                  </button>
                </div>
              </div>
            ) : (
              <div className="border-2 border-dashed border-slate-700 rounded-xl p-6 text-center text-slate-400">
                <ImageIcon className="w-8 h-8 mx-auto text-slate-500 mb-2" />
                <p className="text-xs font-medium">Aucune photo sélectionnée pour l'instant.</p>
                <p className="text-[11px] text-slate-500 mt-1">Veuillez choisir une photo ci-dessus pour illustrer votre annonce.</p>
              </div>
            )}
          </div>
        </div>

        {/* Content */}
        <div>
          <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-300 mb-2">
            Contenu complet de l'article *
          </label>
          <textarea 
            name="content"
            rows="12"
            value={formData.content}
            onChange={handleChange}
            placeholder="Rédigez le texte principal de votre article ici..." 
            className="w-full p-4 bg-slate-900/90 border border-slate-700/80 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 text-base leading-relaxed transition-all font-sans"
            required
          />
        </div>

        {/* Options */}
        <div className="pt-4 border-t border-slate-700/60 flex items-center gap-6">
          <label className="flex items-center gap-3 cursor-pointer">
            <input 
              type="checkbox" 
              name="isFeatured"
              checked={formData.isFeatured}
              onChange={handleChange}
              className="w-4 h-4 accent-red-600 rounded cursor-pointer"
            />
            <span className="text-sm font-semibold text-slate-200">Mettre à la une (A la Une)</span>
          </label>
        </div>
      </form>
    </div>
  );
}

export default ArticleEditor;
