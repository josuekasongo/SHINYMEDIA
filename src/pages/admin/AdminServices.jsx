import { useState } from 'react';
import {
  AlertCircle,
  Briefcase,
  CheckCircle2,
  Edit,
  Eye,
  EyeOff,
  Plus,
  Save,
  Trash2,
  Upload,
  X
} from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { uploadApi } from '../../services/api';
import { renderServiceIcon, SERVICE_ICON_OPTIONS } from '../../utils/serviceIcons';

const EMPTY_FORM = {
  name: '',
  desc: '',
  longDesc: '',
  iconName: 'Video',
  image: '',
  detailsText: '',
  sortOrder: 0,
  isActive: true,
};

function AdminServices() {
  const { services, addService, updateService, deleteService, siteBackendConnected } = useSite();
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, sortOrder: services.length + 1 });
    setShowForm(true);
    setFeedback({ type: '', text: '' });
  };

  const openEdit = (service) => {
    setEditingId(service.id);
    setForm({
      name: service.name || '',
      desc: service.desc || '',
      longDesc: service.longDesc || '',
      iconName: service.iconName || 'Video',
      image: service.image || '',
      detailsText: Array.isArray(service.details) ? service.details.join('\n') : '',
      sortOrder: service.sortOrder ?? 0,
      isActive: service.isActive !== false,
    });
    setShowForm(true);
    setFeedback({ type: '', text: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback({ type: '', text: '' });

    const payload = {
      name: form.name.trim(),
      desc: form.desc.trim(),
      longDesc: form.longDesc.trim(),
      iconName: form.iconName,
      image: form.image.trim(),
      details: form.detailsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      sortOrder: Number(form.sortOrder) || 0,
      isActive: Boolean(form.isActive),
    };

    try {
      if (editingId) {
        await updateService(editingId, payload);
        setFeedback({ type: 'success', text: 'Service mis à jour avec succès.' });
      } else {
        await addService(payload);
        setFeedback({ type: 'success', text: 'Nouveau service ajouté.' });
      }
      setShowForm(false);
      setEditingId(null);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Erreur lors de la sauvegarde.' });
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (service) => {
    try {
      await updateService(service.id, { isActive: service.isActive === false });
      setFeedback({
        type: 'success',
        text: service.isActive === false ? 'Service activé sur le site.' : 'Service masqué.',
      });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Impossible de modifier le statut.' });
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteService(id);
      setFeedback({ type: 'success', text: 'Service supprimé.' });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Suppression impossible.' });
    }
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <div className="bg-slate-800/90 p-6 sm:p-8 rounded-2xl border border-slate-700/60 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
            <Briefcase className="w-7 h-7 text-yellow-400" /> Catalogue des Services
          </h1>
          <p className="text-slate-400 text-sm sm:text-base mt-1">
            Ajoutez, modifiez ou masquez les services affichés sur la page Services.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 text-white px-5 py-3 rounded-xl font-bold text-sm shadow-lg shadow-red-900/30 shrink-0"
        >
          <Plus className="w-5 h-5" /> Nouveau Service
        </button>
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

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-slate-800 border border-slate-700 rounded-2xl p-6 sm:p-8 space-y-5 shadow-2xl"
        >
          <div className="flex items-center justify-between border-b border-slate-700/60 pb-4">
            <h2 className="text-xl font-bold text-white">
              {editingId ? 'Modifier le service' : 'Créer un service'}
            </h2>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                Nom du service *
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                className="w-full p-3 bg-slate-900 border border-slate-700 rounded-xl text-white text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                  Icône
                </label>
                <select
                  value={form.iconName}
                  onChange={(e) => setForm((f) => ({ ...f, iconName: e.target.value }))}
                  className="w-full p-3 bg-slate-900 border border-slate-700 rounded-xl text-white text-sm"
                >
                  {SERVICE_ICON_OPTIONS.map((ic) => (
                    <option key={ic} value={ic}>
                      {ic}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                  Ordre
                </label>
                <input
                  type="number"
                  value={form.sortOrder}
                  onChange={(e) => setForm((f) => ({ ...f, sortOrder: e.target.value }))}
                  className="w-full p-3 bg-slate-900 border border-slate-700 rounded-xl text-white text-sm"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
              Description courte *
            </label>
            <input
              type="text"
              required
              value={form.desc}
              onChange={(e) => setForm((f) => ({ ...f, desc: e.target.value }))}
              className="w-full p-3 bg-slate-900 border border-slate-700 rounded-xl text-white text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
              Description détaillée (modale)
            </label>
            <textarea
              rows={3}
              value={form.longDesc}
              onChange={(e) => setForm((f) => ({ ...f, longDesc: e.target.value }))}
              className="w-full p-3 bg-slate-900 border border-slate-700 rounded-xl text-white text-sm"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                Image (URL ou import)
              </label>
              <div className="flex gap-2">
                <input
                  type="url"
                  value={form.image}
                  onChange={(e) => setForm((f) => ({ ...f, image: e.target.value }))}
                  placeholder="https://..."
                  className="flex-1 p-3 bg-slate-900 border border-slate-700 rounded-xl text-white text-sm"
                />
                <label className="cursor-pointer px-3 py-3 rounded-xl bg-slate-700 hover:bg-slate-600 text-white text-xs font-semibold inline-flex items-center gap-1.5 shrink-0">
                  <Upload className="w-4 h-4" />
                  {uploading ? '...' : 'Upload'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      if (siteBackendConnected) {
                        setUploading(true);
                        try {
                          const res = await uploadApi.uploadImage(file);
                          setForm((f) => ({ ...f, image: res.url }));
                        } catch (err) {
                          setFeedback({ type: 'error', text: err.message });
                        } finally {
                          setUploading(false);
                        }
                      }
                    }}
                  />
                </label>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                Points inclus (1 par ligne)
              </label>
              <textarea
                rows={3}
                value={form.detailsText}
                onChange={(e) => setForm((f) => ({ ...f, detailsText: e.target.value }))}
                placeholder={'Tournage & réalisation\nMontage professionnel'}
                className="w-full p-3 bg-slate-900 border border-slate-700 rounded-xl text-white text-sm"
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-slate-700/60">
            <label className="inline-flex items-center gap-2 text-sm text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))}
                className="w-4 h-4 accent-red-600"
              />
              Visible sur le site public
            </label>

            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-700 text-white font-bold text-sm inline-flex items-center gap-2"
            >
              <Save className="w-4 h-4" /> {saving ? 'Enregistrement...' : 'Enregistrer'}
            </button>
          </div>
        </form>
      )}

      {/* Services List */}
      <div className="grid md:grid-cols-2 gap-5">
        {services.map((service) => {
          const active = service.isActive !== false;
          return (
            <div
              key={service.id}
              className={`bg-slate-800/80 border rounded-2xl p-5 flex flex-col justify-between gap-4 ${
                active ? 'border-slate-700/60' : 'border-slate-700/30 opacity-65'
              }`}
            >
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-yellow-500 text-slate-900 flex items-center justify-center shrink-0">
                  {renderServiceIcon(service.iconName, 'w-6 h-6')}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-bold text-white text-lg truncate">{service.name}</h3>
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-slate-900 text-slate-400">
                      #{service.sortOrder}
                    </span>
                  </div>
                  <p className="text-slate-400 text-xs mt-1 line-clamp-2">{service.desc}</p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-700/50">
                <button
                  type="button"
                  onClick={() => handleToggleActive(service)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                    active
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                      : 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                  }`}
                >
                  {active ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  {active ? 'Actif' : 'Masqué'}
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEdit(service)}
                    className="p-2 rounded-lg bg-blue-950/60 text-blue-400 hover:bg-blue-900/60 border border-blue-800/40"
                    title="Modifier"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(service.id)}
                    className="p-2 rounded-lg bg-rose-950/60 text-rose-400 hover:bg-rose-900/60 border border-rose-800/40"
                    title="Supprimer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default AdminServices;
