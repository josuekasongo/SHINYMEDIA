import { Link } from 'react-router-dom';
import { FileText, Plus, Settings, MessageSquare, Edit, Trash2 } from 'lucide-react';
import { mockArticles } from '../../data/mockArticles';

function AdminDashboard() {
  return (
    <div className="p-8 font-sans">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Tableau de bord de la Rédaction</h1>
          <p className="text-slate-500 mt-2">
            Bienvenue dans l'espace d'administration de SHINY MEDIA. Gérez vos articles et publications.
          </p>
        </div>
        <Link to="/admin/editor" className="flex items-center gap-2 bg-brand-accent text-white px-6 py-3 rounded-lg font-bold hover:bg-red-800 transition-colors">
          <Plus className="w-5 h-5" /> Nouvel Article
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-900">{mockArticles.length}</div>
            <div className="text-slate-500 text-sm font-medium">Articles publiés</div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-yellow-100 text-yellow-600 rounded-lg flex items-center justify-center">
            <MessageSquare className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-900">12</div>
            <div className="text-slate-500 text-sm font-medium">Commentaires</div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-green-100 text-green-600 rounded-lg flex items-center justify-center">
            <Settings className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-900">Config</div>
            <div className="text-slate-500 text-sm font-medium">Site web</div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-200 flex justify-between items-center bg-slate-50">
          <h2 className="text-xl font-bold text-slate-900">Articles Récents</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-sm text-slate-500">
                <th className="p-4 font-semibold">Titre</th>
                <th className="p-4 font-semibold">Catégorie</th>
                <th className="p-4 font-semibold">Auteur</th>
                <th className="p-4 font-semibold">Date</th>
                <th className="p-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {mockArticles.map((article) => (
                <tr key={article.id} className="border-b border-slate-100 hover:bg-slate-50">
                  <td className="p-4 font-medium text-slate-900">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded overflow-hidden">
                        <img src={article.imageUrl} alt="" className="w-full h-full object-cover" />
                      </div>
                      <span className="line-clamp-1">{article.title}</span>
                    </div>
                  </td>
                  <td className="p-4">
                    <span className="bg-slate-100 text-slate-700 px-3 py-1 rounded-full text-xs font-bold uppercase">{article.category}</span>
                  </td>
                  <td className="p-4 text-slate-600">{article.author}</td>
                  <td className="p-4 text-slate-600">{new Date(article.date).toLocaleDateString('fr-FR')}</td>
                  <td className="p-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button className="p-2 text-blue-600 hover:bg-blue-50 rounded transition-colors">
                        <Edit className="w-4 h-4" />
                      </button>
                      <button className="p-2 text-red-600 hover:bg-red-50 rounded transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;
