import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  FolderKanban,
  Plus,
  Save,
  Trash2
} from 'lucide-react';
import { useSite } from '../../context/SiteContext';

function AdminCategories() {
  const { categories, addCategory, updateCategory, deleteCategory } = useSite();
  const [form, setForm] = useState({ name: '', path: '', sortOrder: categories.length + 1 });
  const [editingId, setEditingId] = useState(null);
  const [editDraft, setEditDraft] = useState({ name: '', path: '', sortOrder: 0 });
  const [feedback, setFeedback] = useState({ type: '', text: '' });
  const [saving, setSaving] = useState(false);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    setSaving(true);
    setFeedback({ type: '', text: '' });

    try {
      await addCategory({
        name: form.name.trim(),
        path: form.path.trim(),
        sortOrder: Number(form.sortOrder) || categories.length + 1,
        isActive: true,
      });
      setForm({ name: '', path: '', sortOrder: categories.length + 2 });
      setFeedback({ type: 'success', text: 'Rubrique ajoutée au menu et à MySQL.' });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Impossible de créer la rubrique.' });
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (cat) => {
    setEditingId(cat.id);
    setEditDraft({
      name: cat.name,
      path: cat.path,
      sortOrder: cat.sortOrder,
    });
  };

  const handleSaveEdit = async (id) => {
    setFeedback({ type: '', text: '' });
    try {
      await updateCategory(id, {
        name: editDraft.name.trim(),
        path: editDraft.path.trim(),
        sortOrder: Number(editDraft.sortOrder) || 0,
      });
      setEditingId(null);
      setFeedback({ type: 'success', text: 'Rubrique mise à jour.' });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Erreur lors de la modification.' });
    }
  };

  const handleToggleActive = async (cat) => {
    setFeedback({ type: '', text: '' });
    try {
      await updateCategory(cat.id, { isActive: cat.isActive === false });
      setFeedback({
        type: 'success',
        text: cat.isActive === false ? 'Rubrique affichée dans le menu.' : 'Rubrique masquée.',
      });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Impossible de changer le statut.' });
    }
  };

  const handleDelete = async (id) => {
    setFeedback({ type: '', text: '' });
    try {
      await deleteCategory(id);
      setFeedback({ type: 'success', text: 'Rubrique supprimée.' });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Suppression impossible.' });
    }
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <div className="bg-slate-800/90 p-6 sm:p-8 rounded-2xl border border-slate-700/60 shadow-xl">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
          <FolderKanban className="w-7 h-7 text-red-400" /> Rubriques &amp; Menu Principal
        </h1>
        <p className="text-slate-400 text-sm sm:text-base mt-1">
          Gérez les rubriques affichées dans la barre de navigation, le pied de page et l’éditeur d’articles.
        </p>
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

      {/* Add Category Form */}
      <form
        onSubmit={handleCreate}
        className="bg-slate-800/80 border border-slate-700/60 rounded-2xl p-6 grid sm:grid-cols-4 gap-3 shadow-xl"
      >
        <input
          type="text"
          required
          placeholder="Nom (ex: Technologie)"
          value={form.name}
          onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          className="p-3 bg-slate-900 border border-slate-700 rounded-xl text-white text-sm"
        />
        <input
          type="text"
          placeholder="Chemin personnalisé (optionnel)"
          value={form.path}
          onChange={(e) => setForm((f) => ({ ...f, path: e.target.value }))}
          className="p-3 bg-slate-900 border border-slate-700 rounded-xl text-white text-sm"
        />
        <input
          type="number"
          placeholder="Ordre"
          value={form.sortOrder}
          onChange={(e) => setForm((f) => ({ ...f, sortOrder: e.target.value }))}
          className="p-3 bg-slate-900 border border-slate-700 rounded-xl text-white text-sm"
        />
        <button
          type="submit"
          disabled={saving}
          className="px-5 py-3 rounded-xl bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 text-white font-bold text-sm inline-flex items-center justify-center gap-2"
        >
          <Plus className="w-4 h-4" /> Ajouter
        </button>
      </form>

      {/* Categories List */}
      <div className="bg-slate-800/80 border border-slate-700/60 rounded-2xl divide-y divide-slate-700/50 overflow-hidden shadow-xl">
        {categories.map((cat) => {
          const active = cat.isActive !== false;
          const isEditing = editingId === cat.id;

          return (
            <div
              key={cat.id}
              className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-800/90"
            >
              {isEditing ? (
                <div className="grid sm:grid-cols-3 gap-2 flex-1">
                  <input
                    type="text"
                    value={editDraft.name}
                    onChange={(e) => setEditDraft((d) => ({ ...d, name: e.target.value }))}
                    className="p-2 bg-slate-900 border border-slate-600 rounded-lg text-white text-sm"
                  />
                  <input
                    type="text"
                    value={editDraft.path}
                    onChange={(e) => setEditDraft((d) => ({ ...d, path: e.target.value }))}
                    className="p-2 bg-slate-900 border border-slate-600 rounded-lg text-white text-sm"
                  />
                  <input
                    type="number"
                    value={editDraft.sortOrder}
                    onChange={(e) => setEditDraft((d) => ({ ...d, sortOrder: e.target.value }))}
                    className="p-2 bg-slate-900 border border-slate-600 rounded-lg text-white text-sm"
                  />
                </div>
              ) : (
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="text-xs font-bold px-2 py-0.5 rounded bg-slate-900 text-slate-400">
                      #{cat.sortOrder}
                    </span>
                    <span className="font-bold text-white">{cat.name}</span>
                  </div>
                  <div className="text-xs text-slate-400 mt-0.5">{cat.path}</div>
                </div>
              )}

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleToggleActive(cat)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border ${
                    active
                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                      : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                  }`}
                >
                  {active ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  {active ? 'Visible' : 'Masquée'}
                </button>

                {isEditing ? (
                  <button
                    type="button"
                    onClick={() => handleSaveEdit(cat.id)}
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-1"
                  >
                    <Save className="w-3.5 h-3.5" /> Valider
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => startEdit(cat)}
                    className="px-3 py-1.5 rounded-lg bg-blue-950/60 text-blue-400 hover:bg-blue-900/60 border border-blue-800/40 text-xs font-semibold"
                  >
                    Modifier
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => handleDelete(cat.id)}
                  className="p-2 rounded-lg bg-rose-950/60 hover:bg-rose-900/70 border border-rose-800/40 text-rose-400"
                  title="Supprimer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default AdminCategories;
