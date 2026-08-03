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
  Send
} from 'lucide-react';
import { useArticles } from '../../context/ArticleContext';

function ArticleEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getArticleById, addArticle, updateArticle } = useArticles();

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

  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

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

  const handleSubmit = (e, targetStatus = null) => {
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
        updateArticle(id, payload);
      } else {
        addArticle(payload);
      }

      setTimeout(() => {
        setIsSubmitting(false);
        navigate('/admin');
      }, 300);
    } catch (err) {
      console.error(err);
      setError('Une erreur est survenue lors de l\'enregistrement.');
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
              <option value="Politique">Politique</option>
              <option value="Economie">Économie</option>
              <option value="Société">Société</option>
              <option value="Culture">Culture</option>
              <option value="Sport">Sport</option>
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

        {/* Image URL & Preview */}
        <div>
          <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-300 mb-2">
            URL de l'image de couverture
          </label>
          <div className="space-y-3">
            <input 
              type="url" 
              name="imageUrl"
              value={formData.imageUrl}
              onChange={handleChange}
              placeholder="https://images.unsplash.com/..." 
              className="w-full p-3.5 bg-slate-900/90 border border-slate-700/80 rounded-xl text-slate-200 placeholder-slate-500 focus:outline-none focus:border-red-500 text-sm"
            />
            {formData.imageUrl && (
              <div className="relative w-full h-48 rounded-xl overflow-hidden bg-slate-900 border border-slate-700/80">
                <img 
                  src={formData.imageUrl} 
                  alt="Aperçu de la couverture" 
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.style.display = 'none';
                  }}
                />
                <div className="absolute bottom-2 left-2 bg-slate-950/80 text-slate-300 px-3 py-1 rounded-lg text-xs font-semibold backdrop-blur-md">
                  Aperçu de la couverture
                </div>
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
