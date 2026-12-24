import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  MessageSquare,
  Trash2
} from 'lucide-react';
import { commentsApi } from '../../services/api';

function AdminComments() {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notification, setNotification] = useState('');

  const showToast = (msg) => {
    setNotification(msg);
    setTimeout(() => setNotification(''), 3000);
  };

  useEffect(() => {
    let active = true;

    async function loadComments() {
      setLoading(true);
      try {
        const res = await commentsApi.listAll();
        if (active) {
          setComments(res.comments || []);
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Impossible de charger les commentaires.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadComments();
    return () => {
      active = false;
    };
  }, []);

  const handleToggleStatus = async (comment) => {
    const nextStatus = comment.status === 'approved' ? 'hidden' : 'approved';
    try {
      const res = await commentsApi.updateStatus(comment.id, nextStatus);
      setComments((prev) => prev.map((c) => (c.id === comment.id ? res.comment : c)));
      showToast(nextStatus === 'approved' ? 'Commentaire approuvé.' : 'Commentaire masqué.');
    } catch (err) {
      setError(err.message || 'Erreur lors de la mise à jour.');
    }
  };

  const handleDelete = async (id) => {
    try {
      await commentsApi.remove(id);
      setComments((prev) => prev.filter((c) => c.id !== id));
      showToast('Commentaire supprimé.');
    } catch (err) {
      setError(err.message || 'Suppression impossible.');
    }
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {notification && (
        <div className="fixed bottom-6 right-6 z-50 bg-emerald-600 text-white px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5" />
          <span className="text-sm font-semibold">{notification}</span>
        </div>
      )}

      <div className="bg-slate-50 p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2.5">
            <MessageSquare className="w-7 h-7 text-brand-accent" /> Modération des commentaires
          </h1>
          <p className="text-slate-600 text-sm sm:text-base mt-1">
            Approuvez, masquez ou supprimez les commentaires publiés sur vos articles.
          </p>
        </div>
        <span className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold uppercase tracking-wider text-slate-700">
          Total : {comments.length}
        </span>
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-200 p-4 rounded-xl text-rose-700 flex items-center gap-3 text-sm">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center text-slate-500">
          Chargement des commentaires...
        </div>
      ) : comments.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center text-slate-500 space-y-3">
          <MessageSquare className="w-12 h-12 mx-auto text-slate-300" />
          <p className="text-lg font-semibold text-slate-800">Aucun commentaire pour le moment</p>
        </div>
      ) : (
        <div className="space-y-4">
          {comments.map((comment) => {
            const approved = comment.status === 'approved';
            return (
              <div
                key={comment.id}
                className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-start justify-between gap-4 shadow-sm"
              >
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-bold text-slate-900 text-sm">{comment.authorName}</span>
                    <span>&bull;</span>
                    <Link
                      to={`/article/${comment.articleId}`}
                      target="_blank"
                      className="text-brand-accent hover:underline font-medium"
                    >
                      {comment.articleTitle || `Article #${comment.articleId}`}
                    </Link>
                    <span>&bull;</span>
                    <span>
                      {new Date(comment.createdAt).toLocaleString('fr-FR', { timeZone: 'Africa/Lubumbashi' })}
                    </span>
                  </div>
                  <p className="text-slate-700 text-sm leading-relaxed">{comment.content}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleToggleStatus(comment)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border ${
                      approved
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-amber-50 text-amber-700 border-amber-200'
                    }`}
                  >
                    {approved ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    {approved ? 'Visible' : 'Masqué'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(comment.id)}
                    className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-600"
                    title="Supprimer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default AdminComments;
