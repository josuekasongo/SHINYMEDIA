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
      <div className="bg-slate-50 p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2.5">
          <FolderKanban className="w-7 h-7 text-brand-accent" /> Rubriques &amp; Menu principal
        </h1>
        <p className="text-slate-600 text-sm sm:text-base mt-1">
          Gérez les rubriques affichées dans la barre de navigation, le pied de page et l’éditeur d’articles.
        </p>
      </div>

      {feedback.text && (
        <div
          className={`p-4 rounded-xl border text-sm flex items-center gap-2.5 ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
              : 'bg-rose-50 border-rose-200 text-rose-700'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      <form
        onSubmit={handleCreate}
        className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 shadow-sm"
      >
        <input
          type="text"
          required
          placeholder="Nom (ex. : Technologie)"
          value={form.name}
          onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-sm focus:bg-white focus:outline-none focus:border-brand-accent"
        />
        <input
          type="text"
          placeholder="Chemin personnalisé (optionnel)"
          value={form.path}
          onChange={(e) => setForm((f) => ({ ...f, path: e.target.value }))}
          className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-sm focus:bg-white focus:outline-none focus:border-brand-accent"
        />
        <input
          type="number"
          placeholder="Ordre"
          value={form.sortOrder}
          onChange={(e) => setForm((f) => ({ ...f, sortOrder: e.target.value }))}
          className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-sm focus:bg-white focus:outline-none focus:border-brand-accent"
        />
        <button
          type="submit"
          disabled={saving}
          className="px-5 py-3 rounded-xl bg-brand-accent hover:bg-brand-goldDark text-white font-bold text-sm inline-flex items-center justify-center gap-2"
        >
          <Plus className="w-4 h-4" /> Ajouter
        </button>
      </form>

      <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-200 overflow-hidden shadow-sm">
        {categories.map((cat) => {
          const active = cat.isActive !== false;
          const isEditing = editingId === cat.id;

          return (
            <div
              key={cat.id}
              className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50"
            >
              {isEditing ? (
                <div className="grid sm:grid-cols-3 gap-2 flex-1">
                  <input
                    type="text"
                    value={editDraft.name}
                    onChange={(e) => setEditDraft((d) => ({ ...d, name: e.target.value }))}
                    className="p-2 bg-white border border-slate-300 rounded-lg text-slate-900 text-sm"
                  />
                  <input
                    type="text"
                    value={editDraft.path}
                    onChange={(e) => setEditDraft((d) => ({ ...d, path: e.target.value }))}
                    className="p-2 bg-white border border-slate-300 rounded-lg text-slate-900 text-sm"
                  />
                  <input
                    type="number"
                    value={editDraft.sortOrder}
                    onChange={(e) => setEditDraft((d) => ({ ...d, sortOrder: e.target.value }))}
                    className="p-2 bg-white border border-slate-300 rounded-lg text-slate-900 text-sm"
                  />
                </div>
              ) : (
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="text-xs font-bold px-2 py-0.5 rounded bg-slate-100 border border-slate-200 text-slate-600">
                      #{cat.sortOrder}
                    </span>
                    <span className="font-bold text-slate-900">{cat.name}</span>
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">{cat.path}</div>
                </div>
              )}

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleToggleActive(cat)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border ${
                    active
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-amber-50 text-amber-700 border-amber-200'
                  }`}
                >
                  {active ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  {active ? 'Visible' : 'Masquée'}
                </button>

                {isEditing ? (
                  <button
                    type="button"
                    onClick={() => handleSaveEdit(cat.id)}
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1"
                  >
                    <Save className="w-3.5 h-3.5" /> Valider
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => startEdit(cat)}
                    className="px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 text-xs font-semibold"
                  >
                    Modifier
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => handleDelete(cat.id)}
                  className="p-2 rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-600"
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
