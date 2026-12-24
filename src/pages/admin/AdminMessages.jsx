import { useEffect, useState } from 'react';
import { Inbox, Mail, MailOpen, Trash2, CheckCircle2, AlertCircle, Clock } from 'lucide-react';
import { messagesApi } from '../../services/api';

function AdminMessages() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notification, setNotification] = useState('');

  const showToast = (msg) => {
    setNotification(msg);
    setTimeout(() => setNotification(''), 3000);
  };

  useEffect(() => {
    let active = true;

    async function loadMessages() {
      setLoading(true);
      setError('');
      try {
        const res = await messagesApi.list();
        if (active) {
          setMessages(res.messages || []);
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Impossible de charger les messages depuis MySQL.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadMessages();
    return () => {
      active = false;
    };
  }, []);

  const handleToggleRead = async (msg) => {
    try {
      const res = await messagesApi.markRead(msg.id, !msg.isRead);
      setMessages((prev) => prev.map((m) => (m.id === msg.id ? res.data : m)));
      showToast(res.data.isRead ? 'Message marqué comme lu.' : 'Message marqué comme non lu.');
    } catch (err) {
      setError(err.message || 'Erreur lors de la mise à jour.');
    }
  };

  const handleDelete = async (id) => {
    try {
      await messagesApi.remove(id);
      setMessages((prev) => prev.filter((m) => m.id !== id));
      showToast('Message supprimé.');
    } catch (err) {
      setError(err.message || 'Impossible de supprimer le message.');
    }
  };

  const unreadCount = messages.filter((m) => !m.isRead).length;

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {notification && (
        <div className="fixed bottom-6 right-6 z-50 bg-emerald-600 text-white px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5" />
          <span className="text-sm font-semibold">{notification}</span>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50 p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Messages reçus
          </h1>
          <p className="text-slate-600 text-sm sm:text-base mt-1">
            Consultez et gérez les demandes envoyées depuis la page Contact.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold uppercase tracking-wider text-slate-700">
            Total : {messages.length}
          </span>
          <span className="px-4 py-2 rounded-xl bg-amber-50 border border-amber-200 text-xs font-bold uppercase tracking-wider text-amber-700">
            Non lus : {unreadCount}
          </span>
        </div>
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-200 p-4 rounded-xl text-rose-700 flex items-center gap-3 text-sm">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center text-slate-500">
          Chargement des messages...
        </div>
      ) : messages.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center text-slate-500 space-y-3">
          <Inbox className="w-12 h-12 mx-auto text-slate-300" />
          <p className="text-lg font-semibold text-slate-800">Aucun message pour le moment</p>
          <p className="text-sm text-slate-500">
            Les messages envoyés via le formulaire Contact apparaîtront ici.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`rounded-2xl border p-6 transition-all bg-white shadow-sm ${
                msg.isRead ? 'border-slate-200' : 'border-amber-300 ring-1 ring-amber-200'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-4">
                <div>
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h2 className="text-lg font-bold text-slate-900">{msg.subject}</h2>
                    {!msg.isRead && (
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-100 text-amber-800 border border-amber-200">
                        Nouveau
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-slate-500 mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="font-semibold text-slate-800">{msg.name}</span>
                    <span>&bull;</span>
                    <a href={`mailto:${msg.email}`} className="text-brand-accent hover:underline">
                      {msg.email}
                    </a>
                    <span>&bull;</span>
                    <span className="inline-flex items-center gap-1" title="Heure locale de Goma (UTC+2)">
                      <Clock className="w-3.5 h-3.5" />
                      {new Date(msg.createdAt).toLocaleString('fr-FR', { timeZone: 'Africa/Lubumbashi' })} (Goma)
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleToggleRead(msg)}
                    className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-xs font-semibold text-slate-800 inline-flex items-center gap-1.5 transition-colors"
                  >
                    {msg.isRead ? (
                      <>
                        <Mail className="w-3.5 h-3.5 text-amber-600" /> Marquer non lu
                      </>
                    ) : (
                      <>
                        <MailOpen className="w-3.5 h-3.5 text-emerald-600" /> Marquer lu
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(msg.id)}
                    className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-600 transition-colors"
                    title="Supprimer ce message"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <p className="text-slate-700 text-sm leading-relaxed whitespace-pre-line bg-slate-50 p-4 rounded-xl border border-slate-200">
                {msg.message}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default AdminMessages;
