import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FileText,
  Plus,
  Search,
  Edit,
  Trash2,
  Eye,
  EyeOff,
  Filter,
  CheckCircle2,
  Clock,
  ExternalLink,
  Database
} from 'lucide-react';
import { useArticles } from '../../context/ArticleContext';
import { useSite } from '../../context/SiteContext';

function AdminDashboard() {
  const { articles, backendConnected, deleteArticle, toggleArticleStatus } = useArticles();
  const { categories: rawCategories } = useSite();
  const articleCategories = rawCategories.filter((c) => c.path !== '/');
  const navigate = useNavigate();

  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [deleteCandidate, setDeleteCandidate] = useState(null);
  const [notification, setNotification] = useState(null);

  const showNotification = (msg) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  const handleDeleteConfirm = async () => {
    if (deleteCandidate) {
      try {
        await deleteArticle(deleteCandidate.id);
        showNotification(`Article « ${deleteCandidate.title.substring(0, 25)}... » supprimé avec succès.`);
      } catch (err) {
        showNotification(err.message || 'Erreur lors de la suppression.');
      } finally {
        setDeleteCandidate(null);
      }
    }
  };

  const handleToggleStatus = async (article) => {
    try {
      const updated = await toggleArticleStatus(article.id);
      const nextStatus = updated?.status || (article.status === 'published' ? 'draft' : 'published');
      const label = nextStatus === 'published' ? 'publié avec succès' : 'passé en brouillon';
      showNotification(`L'article est maintenant ${label}.`);
    } catch (err) {
      showNotification(err.message || 'Erreur lors du changement de statut.');
    }
  };

  const filteredArticles = articles.filter((art) => {
    const matchesSearch =
      art.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      art.author?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory =
      categoryFilter === 'all' || art.category.toLowerCase() === categoryFilter.toLowerCase();
    const matchesStatus = statusFilter === 'all' || (art.status || 'published') === statusFilter;
    return matchesSearch && matchesCategory && matchesStatus;
  });

  const publishedCount = articles.filter((a) => (a.status || 'published') === 'published').length;
  const draftCount = articles.filter((a) => a.status === 'draft').length;

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {notification && (
        <div className="fixed bottom-6 right-6 z-50 bg-emerald-600 text-white px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 text-white" />
          <span className="text-sm font-semibold">{notification}</span>
        </div>
      )}

      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50 p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Tableau de bord Administration
            </h1>
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                backendConnected
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-amber-50 text-amber-700 border-amber-200'
              }`}
            >
              <Database className="w-3.5 h-3.5" />
              {backendConnected ? 'MySQL connecté' : 'Mode local'}
            </span>
          </div>
          <p className="text-slate-600 text-sm sm:text-base mt-1 max-w-2xl">
            Gérez vos publications en temps réel. Rédigez, modifiez, basculez le statut ou supprimez vos articles.
          </p>
        </div>
        <Link
          to="/Admin/editor"
          className="inline-flex items-center justify-center gap-2 bg-brand-accent hover:bg-brand-goldDark text-white px-6 py-3.5 rounded-xl font-bold transition-all shadow-md text-sm shrink-0"
        >
          <Plus className="w-5 h-5" /> Rédiger un article
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl border border-blue-200 flex items-center justify-center shrink-0">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <div className="text-3xl font-extrabold text-slate-900">{articles.length}</div>
            <div className="text-slate-500 text-xs font-semibold uppercase tracking-wider mt-0.5">
              Total des articles
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-xl border border-emerald-200 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <div className="text-3xl font-extrabold text-slate-900">{publishedCount}</div>
            <div className="text-slate-500 text-xs font-semibold uppercase tracking-wider mt-0.5">
              Articles publiés
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-xl border border-amber-200 flex items-center justify-center shrink-0">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <div className="text-3xl font-extrabold text-slate-900">{draftCount}</div>
            <div className="text-slate-500 text-xs font-semibold uppercase tracking-wider mt-0.5">
              Brouillons en attente
            </div>
          </div>
        </div>
      </div>

      {/* Search & Filter Controls */}
      <div className="bg-slate-50 p-4 sm:p-5 rounded-2xl border border-slate-200 space-y-4 sm:space-y-0 sm:flex sm:items-center sm:justify-between gap-4">
        <div className="relative flex-1">
          <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Rechercher un article par titre ou auteur..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white text-slate-900 pl-11 pr-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:border-brand-accent focus:ring-1 focus:ring-brand-accent text-sm placeholder-slate-400 transition-all"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-xl border border-slate-200">
            <Filter className="w-4 h-4 text-slate-500" />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="bg-transparent text-slate-800 text-xs font-semibold focus:outline-none cursor-pointer"
            >
              <option value="all">Toutes les catégories</option>
              {articleCategories.map((cat) => (
                <option key={cat.id} value={cat.name === 'Économie' ? 'Economie' : cat.name}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-xl border border-slate-200">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-transparent text-slate-800 text-xs font-semibold focus:outline-none cursor-pointer"
            >
              <option value="all">Tous les statuts</option>
              <option value="published">Publiés</option>
              <option value="draft">Brouillons</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Articles List Section */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
        {filteredArticles.length === 0 ? (
          <div className="p-12 text-center text-slate-500 space-y-3">
            <FileText className="w-12 h-12 mx-auto text-slate-300" />
            <p className="text-lg font-semibold text-slate-800">Aucun article ne correspond à votre recherche.</p>
            <p className="text-sm text-slate-500">Essayez de modifier vos filtres ou créez un nouvel article.</p>
          </div>
        ) : (
          <>
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-extrabold uppercase tracking-wider text-slate-500 bg-slate-50">
                    <th className="p-4 pl-6">Article</th>
                    <th className="p-4">Catégorie</th>
                    <th className="p-4">Statut</th>
                    <th className="p-4">Date</th>
                    <th className="p-4 text-right pr-6">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm">
                  {filteredArticles.map((article) => {
                    const isPublished = (article.status || 'published') === 'published';
                    return (
                      <tr key={article.id} className="hover:bg-slate-50 transition-colors">
                        <td className="p-4 pl-6">
                          <div className="flex items-center gap-4">
                            <div className="w-14 h-10 rounded-lg overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                              <img
                                src={article.imageUrl || article.fallbackImage}
                                alt=""
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div>
                              <div className="font-semibold text-slate-900 line-clamp-1 max-w-md">{article.title}</div>
                              <div className="text-xs text-slate-500 mt-0.5">Par {article.author || 'Inconnu'}</div>
                            </div>
                          </div>
                        </td>
                        <td className="p-4">
                          <span className="bg-slate-100 text-slate-700 border border-slate-200 px-2.5 py-1 rounded-full text-xs font-semibold uppercase">
                            {article.category}
                          </span>
                        </td>
                        <td className="p-4">
                          <button
                            onClick={() => handleToggleStatus(article)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition-all ${
                              isPublished
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                                : 'bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100'
                            }`}
                            title="Cliquer pour changer de statut"
                          >
                            {isPublished ? (
                              <>
                                <Eye className="w-3.5 h-3.5" /> Publié
                              </>
                            ) : (
                              <>
                                <EyeOff className="w-3.5 h-3.5" /> Brouillon
                              </>
                            )}
                          </button>
                        </td>
                        <td className="p-4 text-slate-500 text-xs">
                          {new Date(article.date).toLocaleDateString('fr-FR', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric'
                          })}
                        </td>
                        <td className="p-4 text-right pr-6">
                          <div className="flex items-center justify-end gap-2">
                            <Link
                              to={`/article/${article.id}`}
                              target="_blank"
                              className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
                              title="Voir l'article public"
                            >
                              <ExternalLink className="w-4 h-4" />
                            </Link>

                            <button
                              onClick={() => navigate(`/Admin/editor/${article.id}`)}
                              className="p-2 text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors"
                              title="Modifier l'article"
                            >
                              <Edit className="w-4 h-4" />
                            </button>

                            <button
                              onClick={() => setDeleteCandidate(article)}
                              className="p-2 text-rose-600 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors"
                              title="Supprimer l'article"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="lg:hidden divide-y divide-slate-200">
              {filteredArticles.map((article) => {
                const isPublished = (article.status || 'published') === 'published';
                return (
                  <div key={article.id} className="p-4 sm:p-5 space-y-3 hover:bg-slate-50 transition-colors">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-lg overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                          <img
                            src={article.imageUrl || article.fallbackImage}
                            alt=""
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div>
                          <span className="inline-block bg-slate-100 text-slate-700 border border-slate-200 px-2 py-0.5 rounded text-[10px] font-bold uppercase mb-1">
                            {article.category}
                          </span>
                          <h3 className="font-semibold text-slate-900 text-sm line-clamp-2 leading-snug">
                            {article.title}
                          </h3>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
                      <button
                        onClick={() => handleToggleStatus(article)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold ${
                          isPublished
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}
                      >
                        {isPublished ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                        {isPublished ? 'Publié' : 'Brouillon'}
                      </button>

                      <span className="text-slate-500 text-[11px]">
                        {new Date(article.date).toLocaleDateString('fr-FR')}
                      </span>
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-2">
                      <Link
                        to={`/article/${article.id}`}
                        target="_blank"
                        className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 text-xs font-medium flex items-center gap-1 border border-slate-200"
                      >
                        <ExternalLink className="w-3.5 h-3.5" /> Voir
                      </Link>

                      <button
                        onClick={() => navigate(`/Admin/editor/${article.id}`)}
                        className="px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 text-xs font-medium flex items-center gap-1 border border-blue-200"
                      >
                        <Edit className="w-3.5 h-3.5" /> Modifier
                      </button>

                      <button
                        onClick={() => setDeleteCandidate(article)}
                        className="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 text-xs font-medium flex items-center gap-1 border border-rose-200"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Supprimer
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Confirmation Modal for Delete */}
      {deleteCandidate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h3 className="text-lg font-bold text-slate-900">Confirmer la suppression</h3>
            <p className="text-slate-600 text-sm leading-relaxed">
              Êtes-vous sûr de vouloir supprimer définitivement l'article{' '}
              <span className="font-semibold text-slate-900">« {deleteCandidate.title} »</span> ? Cette action est irréversible.
            </p>
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
              <button
                onClick={() => setDeleteCandidate(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 text-sm font-semibold transition-all"
              >
                Annuler
              </button>
              <button
                onClick={handleDeleteConfirm}
                className="px-4 py-2 rounded-xl bg-rose-600 text-white hover:bg-rose-700 text-sm font-semibold transition-all"
              >
                Oui, supprimer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminDashboard;
