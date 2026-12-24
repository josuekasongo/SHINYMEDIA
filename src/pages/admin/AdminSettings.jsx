import { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  Archive,
  CheckCircle2,
  Crown,
  KeyRound,
  Lock,
  Mail,
  Pencil,
  RotateCcw,
  ShieldCheck,
  Timer,
  Trash2,
  UserPlus,
  Users
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useArticles } from '../../context/ArticleContext';
import { useSite } from '../../context/SiteContext';
import { auditApi, authApi, usersApi } from '../../services/api';

const RETENTION_PRESETS = [
  { value: 0, label: 'Permanent (pas de disparition)' },
  { value: 5, label: '5 minutes' },
  { value: 15, label: '15 minutes' },
  { value: 60, label: '1 heure' },
  { value: 1440, label: '24 heures' },
  { value: 10080, label: '7 jours' },
  { value: 43200, label: '30 jours' },
];

const ENTITY_LABELS = {
  articles: 'Article',
  categories: 'Rubrique',
  messages: 'Message',
  comments: 'Commentaire',
};

function formatCountdown(expiresAtIso, nowMs) {
  if (!expiresAtIso) return null;
  const diffSec = Math.floor((new Date(expiresAtIso).getTime() - nowMs) / 1000);
  if (diffSec <= 0) return 'Expiré';
  const days = Math.floor(diffSec / 86400);
  const hours = Math.floor((diffSec % 86400) / 3600);
  const mins = Math.floor((diffSec % 3600) / 60);
  const secs = diffSec % 60;
  if (days > 0) return `${days}j ${hours}h`;
  if (hours > 0) return `${hours}h ${mins}m`;
  if (mins > 0) return `${mins}m ${secs}s`;
  return `${secs}s`;
}

function AdminSettings() {
  const { user, updateSession } = useAuth();
  const { refreshArticles } = useArticles();
  const { refreshSiteData } = useSite();
  const isSuperAdmin = user?.role === 'super_admin';
  const isAdmin = user?.role === 'admin' || isSuperAdmin;

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [passwordFeedback, setPasswordFeedback] = useState({ type: '', text: '' });
  const [savingPassword, setSavingPassword] = useState(false);

  const [emailForm, setEmailForm] = useState({
    newEmail: '',
    currentPassword: '',
  });
  const [emailFeedback, setEmailFeedback] = useState({ type: '', text: '' });
  const [savingEmail, setSavingEmail] = useState(false);
  const [editingMemberId, setEditingMemberId] = useState(null);
  const [editingMemberEmail, setEditingMemberEmail] = useState('');

  const [team, setTeam] = useState([]);
  const [loadingTeam, setLoadingTeam] = useState(isAdmin);
  const [teamFeedback, setTeamFeedback] = useState({ type: '', text: '' });
  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    password: '',
    role: 'redacteur',
  });
  const [creatingUser, setCreatingUser] = useState(false);

  const [auditLogs, setAuditLogs] = useState([]);
  const [archivedLogs, setArchivedLogs] = useState([]);
  const [deletedRecords, setDeletedRecords] = useState([]);
  const [retentionMinutes, setRetentionMinutes] = useState(0);
  const [customMinutes, setCustomMinutes] = useState('');
  const [auditTab, setAuditTab] = useState('active'); // 'active' | 'archived'
  const [loadingLogs, setLoadingLogs] = useState(isAdmin);
  const [securityFeedback, setSecurityFeedback] = useState({ type: '', text: '' });
  const [nowMs, setNowMs] = useState(() => Date.now());

  const loadAuditAndTrash = useCallback(async () => {
    if (!isAdmin) return;
    setLoadingLogs(true);
    try {
      const logsRes = await auditApi.list(50);
      setAuditLogs(logsRes.logs || []);
      setArchivedLogs(logsRes.archivedLogs || []);
      setDeletedRecords(logsRes.deletedRecords || []);
      const mins = Number(logsRes.retentionMinutes || 0);
      setRetentionMinutes(mins);
      const isPreset = RETENTION_PRESETS.some((p) => p.value === mins);
      setCustomMinutes(isPreset ? '' : String(mins));
    } catch (err) {
      setSecurityFeedback({
        type: 'error',
        text: err.message || 'Impossible de charger le journal de sécurité.',
      });
    } finally {
      setLoadingLogs(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (!isAdmin) return;
    let active = true;

    async function fetchAdminData() {
      setLoadingTeam(true);
      try {
        const usersRes = await usersApi.list();
        if (active) {
          setTeam(usersRes.users || []);
        }
      } catch (err) {
        if (active) {
          setTeamFeedback({
            type: 'error',
            text: err.message || 'Impossible de charger les comptes administrateur.',
          });
        }
      } finally {
        if (active) setLoadingTeam(false);
      }
    }

    fetchAdminData();
    loadAuditAndTrash();
    return () => {
      active = false;
    };
  }, [isAdmin, loadAuditAndTrash]);

  // Chronomètre en direct chaque seconde lorsque des logs ont un délai de disparition
  useEffect(() => {
    const hasExpiring = auditLogs.some((l) => Boolean(l.expiresAt));
    if (!hasExpiring) return undefined;
    const id = setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => clearInterval(id);
  }, [auditLogs]);

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordFeedback({ type: '', text: '' });

    if (passwordForm.newPassword.length < 8) {
      setPasswordFeedback({
        type: 'error',
        text: 'Le nouveau mot de passe doit contenir au moins 8 caractères.',
      });
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordFeedback({
        type: 'error',
        text: 'La confirmation ne correspond pas au nouveau mot de passe.',
      });
      return;
    }

    setSavingPassword(true);
    try {
      const res = await authApi.changePassword(
        passwordForm.currentPassword,
        passwordForm.newPassword
      );
      if (res.token && res.user) {
        updateSession(res.token, res.user);
      }
      setPasswordFeedback({
        type: 'success',
        text: res.message || 'Mot de passe mis à jour.',
      });
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      setPasswordFeedback({
        type: 'error',
        text: err.message || 'Impossible de mettre à jour le mot de passe.',
      });
    } finally {
      setSavingPassword(false);
    }
  };

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    setEmailFeedback({ type: '', text: '' });

    const cleanEmail = emailForm.newEmail.trim().toLowerCase();
    if (!cleanEmail) {
      setEmailFeedback({ type: 'error', text: 'Veuillez saisir une nouvelle adresse e-mail.' });
      return;
    }

    setSavingEmail(true);
    try {
      const res = await authApi.changeEmail(cleanEmail, emailForm.currentPassword);
      if (res.token && res.user) {
        updateSession(res.token, res.user);
      }
      setTeam((prev) =>
        prev.map((m) => (String(m.id) === String(res.user?.id) ? { ...m, email: res.user.email } : m))
      );
      setEmailFeedback({
        type: 'success',
        text: res.message || 'Adresse e-mail mise à jour.',
      });
      setEmailForm({ newEmail: '', currentPassword: '' });
      await loadAuditAndTrash();
    } catch (err) {
      setEmailFeedback({
        type: 'error',
        text: err.message || 'Impossible de mettre à jour l’adresse e-mail.',
      });
    } finally {
      setSavingEmail(false);
    }
  };

  const handleMemberEmailSave = async (member) => {
    setTeamFeedback({ type: '', text: '' });
    const cleanEmail = editingMemberEmail.trim().toLowerCase();
    if (!cleanEmail) {
      setTeamFeedback({ type: 'error', text: 'Veuillez saisir une adresse e-mail valide.' });
      return;
    }

    try {
      const res = await usersApi.updateEmail(member.id, cleanEmail);
      setTeam((prev) => prev.map((u) => (u.id === member.id ? res.user : u)));
      setEditingMemberId(null);
      setEditingMemberEmail('');
      setTeamFeedback({
        type: 'success',
        text: `Adresse e-mail de « ${member.name} » mise à jour.`,
      });
      await loadAuditAndTrash();
    } catch (err) {
      setTeamFeedback({
        type: 'error',
        text: err.message || 'Impossible de modifier l’e-mail de ce compte.',
      });
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setTeamFeedback({ type: '', text: '' });

    if (newUser.password.length < 8) {
      setTeamFeedback({
        type: 'error',
        text: 'Le mot de passe du nouveau compte doit contenir au moins 8 caractères.',
      });
      return;
    }

    setCreatingUser(true);

    try {
      const payload = isSuperAdmin ? newUser : { ...newUser, role: 'redacteur' };
      const res = await usersApi.create(payload);
      setTeam((prev) => [...prev, res.user]);
      setNewUser({ name: '', email: '', password: '', role: 'redacteur' });
      setTeamFeedback({
        type: 'success',
        text: `Compte « ${res.user.name} » créé avec succès.`,
      });
    } catch (err) {
      setTeamFeedback({
        type: 'error',
        text: err.message || 'Impossible de créer le compte.',
      });
    } finally {
      setCreatingUser(false);
    }
  };

  const handleRoleChange = async (member, nextRole) => {
    setTeamFeedback({ type: '', text: '' });
    try {
      const res = await usersApi.updateRole(member.id, nextRole);
      setTeam((prev) => prev.map((u) => (u.id === member.id ? res.user : u)));
      setTeamFeedback({
        type: 'success',
        text: `Rôle de « ${member.name} » mis à jour (${nextRole}).`,
      });
    } catch (err) {
      setTeamFeedback({
        type: 'error',
        text: err.message || 'Impossible de changer le rôle.',
      });
    }
  };

  const handleDeleteUser = async (member) => {
    setTeamFeedback({ type: '', text: '' });
    try {
      await usersApi.remove(member.id);
      setTeam((prev) => prev.filter((u) => u.id !== member.id));
      setTeamFeedback({ type: 'success', text: `Compte « ${member.name} » supprimé.` });
    } catch (err) {
      setTeamFeedback({
        type: 'error',
        text: err.message || 'Suppression impossible.',
      });
    }
  };

  const handleApplyRetention = async (minutes) => {
    setSecurityFeedback({ type: '', text: '' });
    try {
      const res = await auditApi.setRetention(Number(minutes) || 0);
      setSecurityFeedback({ type: 'success', text: res.message });
      await loadAuditAndTrash();
    } catch (err) {
      setSecurityFeedback({
        type: 'error',
        text: err.message || 'Impossible de régler le chronomètre.',
      });
    }
  };

  const handleArchiveActiveLogs = async () => {
    setSecurityFeedback({ type: '', text: '' });
    try {
      const res = await auditApi.archiveActive();
      setSecurityFeedback({ type: 'success', text: res.message });
      await loadAuditAndTrash();
    } catch (err) {
      setSecurityFeedback({ type: 'error', text: err.message || 'Erreur lors de la suppression.' });
    }
  };

  const handleDeleteLog = async (log, permanent = false) => {
    setSecurityFeedback({ type: '', text: '' });
    try {
      const res = await auditApi.deleteLog(log.id, permanent);
      setSecurityFeedback({ type: 'success', text: res.message });
      await loadAuditAndTrash();
    } catch (err) {
      setSecurityFeedback({ type: 'error', text: err.message || 'Impossible de supprimer cette entrée.' });
    }
  };

  const handlePurgeArchivedLogs = async () => {
    setSecurityFeedback({ type: '', text: '' });
    try {
      const res = await auditApi.purgeArchivedLogs();
      setSecurityFeedback({ type: 'success', text: res.message });
      await loadAuditAndTrash();
    } catch (err) {
      setSecurityFeedback({ type: 'error', text: err.message || 'Impossible de vider les archives.' });
    }
  };

  const handleRestoreLog = async (id) => {
    setSecurityFeedback({ type: '', text: '' });
    try {
      const res = await auditApi.restoreLog(id);
      setSecurityFeedback({ type: 'success', text: res.message });
      await loadAuditAndTrash();
    } catch (err) {
      setSecurityFeedback({ type: 'error', text: err.message || 'Impossible de restaurer.' });
    }
  };

  const handleRestoreAllLogs = async () => {
    setSecurityFeedback({ type: '', text: '' });
    try {
      const res = await auditApi.restoreAllLogs();
      setSecurityFeedback({ type: 'success', text: res.message });
      setAuditTab('active');
      await loadAuditAndTrash();
    } catch (err) {
      setSecurityFeedback({ type: 'error', text: err.message || 'Impossible de tout restaurer.' });
    }
  };

  const handleRestoreRecord = async (rec) => {
    setSecurityFeedback({ type: '', text: '' });
    try {
      const res = await auditApi.restoreRecord(rec.id);
      setSecurityFeedback({ type: 'success', text: res.message });
      await Promise.all([loadAuditAndTrash(), refreshArticles(), refreshSiteData()]);
    } catch (err) {
      setSecurityFeedback({ type: 'error', text: err.message || 'Impossible de restaurer la donnée.' });
    }
  };

  const handlePurgeRecord = async (rec) => {
    setSecurityFeedback({ type: '', text: '' });
    try {
      const res = await auditApi.purgeRecord(rec.id);
      setSecurityFeedback({ type: 'success', text: res.message });
      await loadAuditAndTrash();
    } catch (err) {
      setSecurityFeedback({ type: 'error', text: err.message || 'Suppression définitive impossible.' });
    }
  };

  const canDeleteMember = (member) => {
    if (String(member.id) === String(user?.id)) return false;
    if (member.role === 'super_admin') return false;
    if (isSuperAdmin) return true;
    return member.role === 'redacteur';
  };

  const displayedLogs = auditTab === 'active' ? auditLogs : archivedLogs;

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <div className="bg-slate-50 p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Paramètres &amp; Sécurité
        </h1>
        <p className="text-slate-600 text-sm sm:text-base mt-1">
          Sécurisez votre compte, gérez l'équipe, réglez le chronomètre du journal d'audit et récupérez les données effacées.
        </p>
      </div>

      {user?.mustChangePassword && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 flex items-start gap-3 text-amber-900">
          <AlertTriangle className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <h2 className="font-bold text-amber-800 text-sm uppercase tracking-wider">
              Alerte de sécurité : mot de passe initial actif
            </h2>
            <p className="text-xs sm:text-sm mt-1 leading-relaxed">
              Vous utilisez encore le mot de passe par défaut. Avant de mettre le site en ligne, veuillez définir un nouveau mot de passe fort (8 caractères minimum) ci-dessous.
            </p>
          </div>
        </div>
      )}

      {/* Email Update Card */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200 text-blue-600 flex items-center justify-center">
            <Mail className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">Modifier mon adresse e-mail</h2>
            <p className="text-xs text-slate-500">
              Adresse actuelle : <span className="text-slate-900 font-semibold">{user?.email}</span>
            </p>
          </div>
        </div>

        {emailFeedback.text && (
          <div
            className={`mb-5 p-4 rounded-xl border text-sm flex items-center gap-2.5 ${
              emailFeedback.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                : 'bg-rose-50 border-rose-200 text-rose-700'
            }`}
          >
            {emailFeedback.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
            )}
            <span>{emailFeedback.text}</span>
          </div>
        )}

        <form onSubmit={handleEmailSubmit} className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Nouvelle adresse e-mail
            </label>
            <input
              type="email"
              required
              placeholder="nouveau@domaine.com"
              value={emailForm.newEmail}
              onChange={(e) => setEmailForm((p) => ({ ...p, newEmail: e.target.value }))}
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-sm focus:bg-white focus:outline-none focus:border-brand-accent"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Mot de passe actuel (confirmation)
            </label>
            <input
              type="password"
              required
              value={emailForm.currentPassword}
              onChange={(e) => setEmailForm((p) => ({ ...p, currentPassword: e.target.value }))}
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-sm focus:bg-white focus:outline-none focus:border-brand-accent"
            />
          </div>

          <div className="sm:col-span-2 flex justify-end pt-2">
            <button
              type="submit"
              disabled={savingEmail}
              className="px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-brand-accent disabled:opacity-60 text-white font-bold text-sm transition-all"
            >
              {savingEmail ? 'Mise à jour...' : "Mettre à jour l'e-mail"}
            </button>
          </div>
        </form>
      </section>

      {/* Password Update Card */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 text-brand-accent flex items-center justify-center">
            <KeyRound className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">Changer mon mot de passe</h2>
            <p className="text-xs text-slate-500">
              Compte actif : <span className="text-slate-900 font-semibold">{user?.email}</span>
            </p>
          </div>
        </div>

        {passwordFeedback.text && (
          <div
            className={`mb-5 p-4 rounded-xl border text-sm flex items-center gap-2.5 ${
              passwordFeedback.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                : 'bg-rose-50 border-rose-200 text-rose-700'
            }`}
          >
            {passwordFeedback.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
            )}
            <span>{passwordFeedback.text}</span>
          </div>
        )}

        <form onSubmit={handlePasswordSubmit} className="grid sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Mot de passe actuel
            </label>
            <input
              type="password"
              required
              value={passwordForm.currentPassword}
              onChange={(e) =>
                setPasswordForm((p) => ({ ...p, currentPassword: e.target.value }))
              }
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-sm focus:bg-white focus:outline-none focus:border-brand-accent"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Nouveau (8+ caractères)
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={passwordForm.newPassword}
              onChange={(e) =>
                setPasswordForm((p) => ({ ...p, newPassword: e.target.value }))
              }
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-sm focus:bg-white focus:outline-none focus:border-brand-accent"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Confirmation
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={passwordForm.confirmPassword}
              onChange={(e) =>
                setPasswordForm((p) => ({ ...p, confirmPassword: e.target.value }))
              }
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-sm focus:bg-white focus:outline-none focus:border-brand-accent"
            />
          </div>

          <div className="sm:col-span-3 flex justify-end pt-2">
            <button
              type="submit"
              disabled={savingPassword}
              className="px-6 py-2.5 rounded-xl bg-brand-accent hover:bg-brand-goldDark disabled:opacity-60 text-white font-bold text-sm transition-all"
            >
              {savingPassword ? 'Mise à jour...' : 'Mettre à jour le mot de passe'}
            </button>
          </div>
        </form>
      </section>

      {/* Team Management */}
      {isAdmin && (
        <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200 text-blue-600 flex items-center justify-center">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-900">Équipe d'administration</h2>
                <p className="text-xs text-slate-500">
                  {isSuperAdmin
                    ? 'En tant qu’Admin Principal, vous pouvez créer et supprimer les autres administrateurs et les rédacteurs.'
                    : 'Vous pouvez gérer les comptes rédacteurs. Seul l’Admin Principal peut gérer les autres administrateurs.'}
                </p>
              </div>
            </div>
          </div>

          {teamFeedback.text && (
            <div
              className={`p-4 rounded-xl border text-sm flex items-center gap-2.5 ${
                teamFeedback.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                  : 'bg-rose-50 border-rose-200 text-rose-700'
              }`}
            >
              {teamFeedback.type === 'success' ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              ) : (
                <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
              )}
              <span>{teamFeedback.text}</span>
            </div>
          )}

          <form
            onSubmit={handleCreateUser}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200"
          >
            <input
              type="text"
              required
              placeholder="Nom complet"
              value={newUser.name}
              onChange={(e) => setNewUser((u) => ({ ...u, name: e.target.value }))}
              className="p-3 bg-white border border-slate-200 rounded-xl text-slate-900 text-sm focus:outline-none focus:border-brand-accent"
            />
            <input
              type="email"
              required
              placeholder="email@shinymedia.com"
              value={newUser.email}
              onChange={(e) => setNewUser((u) => ({ ...u, email: e.target.value }))}
              className="p-3 bg-white border border-slate-200 rounded-xl text-slate-900 text-sm focus:outline-none focus:border-brand-accent"
            />
            <input
              type="password"
              required
              minLength={8}
              placeholder="Mot de passe (8+ car.)"
              value={newUser.password}
              onChange={(e) => setNewUser((u) => ({ ...u, password: e.target.value }))}
              className="p-3 bg-white border border-slate-200 rounded-xl text-slate-900 text-sm focus:outline-none focus:border-brand-accent"
            />
            <div className="flex gap-2">
              <select
                value={isSuperAdmin ? newUser.role : 'redacteur'}
                onChange={(e) => setNewUser((u) => ({ ...u, role: e.target.value }))}
                className="flex-1 p-3 bg-white border border-slate-200 rounded-xl text-slate-900 text-sm focus:outline-none"
              >
                <option value="redacteur">Rédacteur</option>
                {isSuperAdmin && <option value="admin">Admin</option>}
              </select>
              <button
                type="submit"
                disabled={creatingUser}
                className="px-4 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-bold text-xs inline-flex items-center gap-1.5 shrink-0"
              >
                <UserPlus className="w-4 h-4" /> Ajouter
              </button>
            </div>
          </form>

          {loadingTeam ? (
            <div className="text-sm text-slate-500 py-4">Chargement de l'équipe...</div>
          ) : (
            <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 overflow-hidden">
              {team.map((member) => {
                const isSelf = String(member.id) === String(user?.id);
                const isMemberSuper = member.role === 'super_admin';
                const deletable = canDeleteMember(member);

                return (
                  <div
                    key={member.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-white hover:bg-slate-50 transition-colors"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-slate-900 text-sm">{member.name}</span>
                        {isMemberSuper ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-yellow-50 text-yellow-800 border border-yellow-300">
                            <Crown className="w-3 h-3" /> Admin Principal
                          </span>
                        ) : (
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                              member.role === 'admin'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-slate-100 text-slate-700 border border-slate-200'
                            }`}
                          >
                            <ShieldCheck className="w-3 h-3" /> {member.role}
                          </span>
                        )}
                        {isSelf && (
                          <span className="text-[10px] text-amber-700 font-semibold">(Vous)</span>
                        )}
                      </div>
                      {editingMemberId === member.id ? (
                        <div className="flex flex-wrap items-center gap-2 mt-2">
                          <input
                            type="email"
                            value={editingMemberEmail}
                            onChange={(e) => setEditingMemberEmail(e.target.value)}
                            className="px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-brand-accent"
                          />
                          <button
                            type="button"
                            onClick={() => handleMemberEmailSave(member)}
                            className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                          >
                            Enregistrer
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingMemberId(null);
                              setEditingMemberEmail('');
                            }}
                            className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold"
                          >
                            Annuler
                          </button>
                        </div>
                      ) : (
                        <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-2">
                          <span>{member.email}</span>
                          {isSuperAdmin && !isMemberSuper && (
                            <button
                              type="button"
                              onClick={() => {
                                setEditingMemberId(member.id);
                                setEditingMemberEmail(member.email);
                              }}
                              className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 hover:underline"
                              title="Modifier l'e-mail de ce compte"
                            >
                              <Pencil className="w-3 h-3" /> Modifier e-mail
                            </button>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2 self-start sm:self-center">
                      {isMemberSuper ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 border border-slate-200 text-slate-700 text-xs font-semibold">
                          <Lock className="w-3.5 h-3.5 text-yellow-600" /> Compte protégé
                        </span>
                      ) : (
                        <>
                          {isSuperAdmin && (
                            <select
                              value={member.role}
                              onChange={(e) => handleRoleChange(member, e.target.value)}
                              aria-label={`Changer le rôle de ${member.name}`}
                              className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-800 text-xs font-semibold focus:outline-none"
                            >
                              <option value="redacteur">Rédacteur</option>
                              <option value="admin">Admin</option>
                            </select>
                          )}

                          {deletable && (
                            <button
                              type="button"
                              onClick={() => handleDeleteUser(member)}
                              className="px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold inline-flex items-center gap-1.5 border border-rose-200"
                            >
                              <Trash2 className="w-3.5 h-3.5" /> Supprimer
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Security Audit Log + Chronomètre de disparition */}
      {isAdmin && (
        <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center">
                <Activity className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-900">Journal d'audit (Sécurité)</h2>
                <p className="text-xs text-slate-500">
                  Chronomètre de disparition automatique et récupération des entrées archivées.
                </p>
              </div>
            </div>

            {/* Chronomètre Controls */}
            <div className="flex flex-wrap items-center gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-200">
              <Timer className="w-4 h-4 text-brand-accent ml-1" />
              <select
                value={RETENTION_PRESETS.some((p) => p.value === retentionMinutes) ? retentionMinutes : 'custom'}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val !== 'custom') {
                    handleApplyRetention(Number(val));
                  }
                }}
                aria-label="Chronomètre de disparition"
                className="bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-800 focus:outline-none"
              >
                {RETENTION_PRESETS.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
                <option value="custom">Durée personnalisée (min)</option>
              </select>

              <input
                type="number"
                min={1}
                placeholder="Min..."
                value={customMinutes}
                onChange={(e) => setCustomMinutes(e.target.value)}
                className="w-20 bg-white border border-slate-200 rounded-lg px-2 py-1.5 text-xs text-slate-900 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => customMinutes && handleApplyRetention(Number(customMinutes))}
                className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-brand-accent text-white text-xs font-bold transition-colors"
              >
                Appliquer
              </button>
            </div>
          </div>

          {securityFeedback.text && (
            <div
              className={`p-4 rounded-xl border text-sm flex items-center gap-2.5 ${
                securityFeedback.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                  : 'bg-rose-50 border-rose-200 text-rose-700'
              }`}
            >
              {securityFeedback.type === 'success' ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              ) : (
                <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
              )}
              <span>{securityFeedback.text}</span>
            </div>
          )}

          {/* Active vs Archived Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setAuditTab('active')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  auditTab === 'active'
                    ? 'bg-brand-accent text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                Journal actif ({auditLogs.length})
              </button>
              <button
                type="button"
                onClick={() => setAuditTab('archived')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors inline-flex items-center gap-1.5 ${
                  auditTab === 'archived'
                    ? 'bg-brand-accent text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Archive className="w-3.5 h-3.5" /> Entrées disparues ({archivedLogs.length})
              </button>
            </div>

            {auditTab === 'active' && auditLogs.length > 0 && (
              <button
                type="button"
                onClick={handleArchiveActiveLogs}
                className="px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" /> Tout supprimer
              </button>
            )}
            {auditTab === 'archived' && archivedLogs.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleRestoreAllLogs}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Tout récupérer
                </button>
                <button
                  type="button"
                  onClick={handlePurgeArchivedLogs}
                  className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Tout supprimer définitivement
                </button>
              </div>
            )}
          </div>

          {loadingLogs ? (
            <div className="text-sm text-slate-500">Chargement du journal...</div>
          ) : displayedLogs.length === 0 ? (
            <div className="text-sm text-slate-500 py-4">
              {auditTab === 'active'
                ? 'Aucune entrée active dans le journal.'
                : 'Aucune entrée disparue ou archivée.'}
            </div>
          ) : (
            <>
              <div className="hidden md:block overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600 uppercase tracking-wider border-b border-slate-200">
                    <tr>
                      <th className="p-3">Date (Goma)</th>
                      <th className="p-3">Utilisateur</th>
                      <th className="p-3">Action</th>
                      <th className="p-3">Ressource</th>
                      <th className="p-3">{auditTab === 'active' ? 'Chronomètre' : 'Récupération'}</th>
                      <th className="p-3">IP</th>
                      <th className="p-3 text-right">Supprimer</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-slate-700">
                    {displayedLogs.map((log) => {
                      const countdown = formatCountdown(log.expiresAt, nowMs);
                      return (
                        <tr key={log.id} className="hover:bg-slate-50">
                          <td className="p-3 whitespace-nowrap text-slate-500">
                            {new Date(log.createdAt).toLocaleString('fr-FR', { timeZone: 'Africa/Lubumbashi' })}
                          </td>
                          <td className="p-3 font-medium text-slate-900">{log.actorEmail}</td>
                          <td className="p-3">
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                                log.action === 'LOGIN_FAILED' || log.action === 'PASSWORD_RESET_FAILED'
                                  ? 'bg-rose-100 text-rose-700'
                                  : log.action === 'DELETE'
                                  ? 'bg-amber-100 text-amber-800'
                                  : log.action === 'RESTORE'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-slate-100 text-slate-700'
                              }`}
                            >
                              {log.action}
                            </span>
                          </td>
                          <td className="p-3 text-slate-700">
                            {log.entity}
                            {log.entityId ? ` #${log.entityId}` : ''}
                            {log.details ? ` — ${log.details}` : ''}
                          </td>
                          <td className="p-3 whitespace-nowrap">
                            {auditTab === 'active' ? (
                              countdown ? (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 font-mono text-[11px]">
                                  <Timer className="w-3 h-3" /> {countdown}
                                </span>
                              ) : (
                                <span className="text-slate-400">Permanent</span>
                              )
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleRestoreLog(log.id)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 font-semibold"
                              >
                                <RotateCcw className="w-3 h-3" /> Récupérer
                              </button>
                            )}
                          </td>
                          <td className="p-3 font-mono text-slate-500">{log.ipAddress}</td>
                          <td className="p-3 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => handleDeleteLog(log, auditTab === 'archived')}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-600 text-xs font-semibold transition-colors"
                              title={auditTab === 'archived' ? 'Supprimer définitivement' : 'Supprimer du journal actif'}
                            >
                              <Trash2 className="w-3.5 h-3.5" /> Supprimer
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile Card View (< md) */}
              <div className="md:hidden divide-y divide-slate-200 rounded-xl border border-slate-200 overflow-hidden">
                {displayedLogs.map((log) => {
                  const countdown = formatCountdown(log.expiresAt, nowMs);
                  return (
                    <div key={log.id} className="p-4 space-y-2.5 bg-white text-xs">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                            log.action === 'LOGIN_FAILED' || log.action === 'PASSWORD_RESET_FAILED'
                              ? 'bg-rose-100 text-rose-700'
                              : log.action === 'DELETE'
                              ? 'bg-amber-100 text-amber-800'
                              : log.action === 'RESTORE'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {log.action}
                        </span>
                        <span className="text-slate-500">
                          {new Date(log.createdAt).toLocaleString('fr-FR', { timeZone: 'Africa/Lubumbashi' })}
                        </span>
                      </div>

                      <div className="font-semibold text-slate-900 break-all">{log.actorEmail}</div>
                      <div className="text-slate-600 break-words">
                        {log.entity}
                        {log.entityId ? ` #${log.entityId}` : ''}
                        {log.details ? ` — ${log.details}` : ''}
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 flex-wrap">
                        <span className="font-mono text-[11px] text-slate-400">IP: {log.ipAddress}</span>
                        <div className="flex items-center gap-2">
                          {auditTab === 'active' ? (
                            countdown ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 font-mono text-[11px]">
                                <Timer className="w-3 h-3" /> {countdown}
                              </span>
                            ) : (
                              <span className="text-slate-400">Permanent</span>
                            )
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleRestoreLog(log.id)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 font-semibold"
                            >
                              <RotateCcw className="w-3 h-3" /> Récupérer
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => handleDeleteLog(log, auditTab === 'archived')}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-600 font-semibold"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> Supprimer
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </section>
      )}

      {/* Corbeille — Récupération des données effacées */}
      {isAdmin && (
        <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center">
              <RotateCcw className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Corbeille — Récupération des données effacées ({deletedRecords.length})
              </h2>
              <p className="text-xs text-slate-500">
                Chaque article, rubrique, message ou commentaire supprimé est sauvegardé ici et peut être restauré à tout moment.
              </p>
            </div>
          </div>

          {deletedRecords.length === 0 ? (
            <div className="text-sm text-slate-500 py-4">
              Aucune donnée effacée en attente de récupération.
            </div>
          ) : (
            <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 overflow-hidden">
              {deletedRecords.map((rec) => (
                <div
                  key={rec.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50"
                >
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-slate-100 border border-slate-200 text-slate-700">
                        {ENTITY_LABELS[rec.entity] || rec.entity}
                      </span>
                      <span className="font-semibold text-sm text-slate-900">{rec.label}</span>
                    </div>
                    <div className="text-xs text-slate-500 mt-1">
                      Supprimé par <strong className="text-slate-700">{rec.deletedBy}</strong> le{' '}
                      {new Date(rec.deletedAt).toLocaleString('fr-FR', { timeZone: 'Africa/Lubumbashi' })}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleRestoreRecord(rec)}
                      className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> Récupérer
                    </button>
                    {isSuperAdmin && (
                      <button
                        type="button"
                        onClick={() => handlePurgeRecord(rec)}
                        className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-600"
                        title="Supprimer définitivement"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}

export default AdminSettings;
