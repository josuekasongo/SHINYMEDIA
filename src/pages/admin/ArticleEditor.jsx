import { Link } from 'react-router-dom';
import { ArrowLeft, Save, Image as ImageIcon } from 'lucide-react';

function ArticleEditor() {
  return (
    <div className="p-8 font-sans max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-8 border-b border-slate-200 pb-4">
        <div className="flex items-center gap-4">
          <Link to="/admin" className="text-slate-500 hover:text-slate-900 transition-colors">
            <ArrowLeft className="w-6 h-6" />
          </Link>
          <h1 className="text-3xl font-bold text-slate-900">Rédiger un article</h1>
        </div>
        <button className="flex items-center gap-2 bg-brand-accent text-white px-6 py-2 rounded-lg font-bold hover:bg-red-800 transition-colors">
          <Save className="w-5 h-5" /> Publier
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 mb-6">
        <div className="mb-6">
          <label className="block text-sm font-bold text-slate-700 mb-2 uppercase tracking-wide">Titre de l'article</label>
          <input 
            type="text" 
            placeholder="Saisissez un titre accrocheur..." 
            className="w-full text-2xl p-4 border border-slate-200 rounded-lg focus:outline-none focus:border-brand-accent focus:ring-1 focus:ring-brand-accent font-serif"
          />
        </div>

        <div className="mb-6">
          <label className="block text-sm font-bold text-slate-700 mb-2 uppercase tracking-wide">Résumé (Chapô)</label>
          <textarea 
            rows="3"
            placeholder="Un court résumé de l'article..." 
            className="w-full p-4 border border-slate-200 rounded-lg focus:outline-none focus:border-brand-accent focus:ring-1 focus:ring-brand-accent font-sans"
          ></textarea>
        </div>

        <div className="grid grid-cols-2 gap-6 mb-6">
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2 uppercase tracking-wide">Catégorie</label>
            <select className="w-full p-4 border border-slate-200 rounded-lg focus:outline-none focus:border-brand-accent focus:ring-1 focus:ring-brand-accent bg-white">
              <option>Politique</option>
              <option>Économie</option>
              <option>Société</option>
              <option>Culture</option>
              <option>Sport</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2 uppercase tracking-wide">Image de couverture</label>
            <button className="w-full p-4 border-2 border-dashed border-slate-300 rounded-lg text-slate-500 hover:border-brand-accent hover:text-brand-accent transition-colors flex flex-col items-center justify-center gap-2">
              <ImageIcon className="w-6 h-6" />
              <span>Cliquer pour ajouter une image</span>
            </button>
          </div>
        </div>

        <div>
          <label className="block text-sm font-bold text-slate-700 mb-2 uppercase tracking-wide">Contenu de l'article</label>
          <textarea 
            rows="15"
            placeholder="Rédigez votre article ici..." 
            className="w-full p-4 border border-slate-200 rounded-lg focus:outline-none focus:border-brand-accent focus:ring-1 focus:ring-brand-accent font-sans leading-relaxed text-lg"
          ></textarea>
        </div>
      </div>
    </div>
  );
}

export default ArticleEditor;
