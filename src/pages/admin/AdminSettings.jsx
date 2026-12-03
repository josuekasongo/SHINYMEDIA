import { useEffect, useState } from 'react';
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Crown,
  KeyRound,
  Lock,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { auditApi, authApi, usersApi } from '../../services/api';

function AdminSettings() {
  const { user, updateSession } = useAuth();
  const isSuperAdmin = user?.role === 'super_admin';
  const isAdmin = user?.role === 'admin' || isSuperAdmin;

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [passwordFeedback, setPasswordFeedback] = useState({ type: '', text: '' });
  const [savingPassword, setSavingPassword] = useState(false);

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
  const [loadingLogs, setLoadingLogs] = useState(isAdmin);

  useEffect(() => {
    if (!isAdmin) return;
    let active = true;

    async function fetchAdminData() {
      setLoadingTeam(true);
      setLoadingLogs(true);
      try {
        const [usersRes, logsRes] = await Promise.all([
          usersApi.list(),
          auditApi.list(30),
        ]);
        if (active) {
          setTeam(usersRes.users || []);
          setAuditLogs(logsRes.logs || []);
        }
      } catch (err) {
        if (active) {
          setTeamFeedback({
            type: 'error',
            text: err.message || 'Impossible de charger les paramètres administrateur.',
          });
        }
      } finally {
        if (active) {
          setLoadingTeam(false);
          setLoadingLogs(false);
        }
      }
    }

    fetchAdminData();
    return () => {
      active = false;
    };
  }, [isAdmin]);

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

  const canDeleteMember = (member) => {
    if (String(member.id) === String(user?.id)) return false;
    if (member.role === 'super_admin') return false;
    if (isSuperAdmin) return true;
    return member.role === 'redacteur';
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <div className="bg-slate-50 p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Paramètres &amp; Sécurité
        </h1>
        <p className="text-slate-600 text-sm sm:text-base mt-1">
          Sécurisez votre compte, gérez les accès de la rédaction et consultez le journal d'audit.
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

      {/* Password Update Card */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-red-50 border border-red-200 text-brand-accent flex items-center justify-center">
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
              className="px-6 py-2.5 rounded-xl bg-brand-accent hover:bg-red-700 disabled:opacity-60 text-white font-bold text-sm transition-all"
            >
              {savingPassword ? 'Mise à jour...' : 'Mettre à jour le mot de passe'}
            </button>
          </div>
        </form>
      </section>

      {/* Team Management (Admin & Super Admin) */}
      {isAdmin && (
        <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200 text-blue-600 flex items-center justify-center">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-900">Équipe de Rédaction</h2>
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
            className="grid sm:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200"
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
                      <div className="text-xs text-slate-500 mt-0.5">{member.email}</div>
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

      {/* Audit Log Viewer */}
      {isAdmin && (
        <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900">Journal d'audit (Sécurité)</h2>
              <p className="text-xs text-slate-500">
                Historique récent des connexions, tentatives échouées et modifications effectuées.
              </p>
            </div>
          </div>

          {loadingLogs ? (
            <div className="text-sm text-slate-500">Chargement du journal...</div>
          ) : auditLogs.length === 0 ? (
            <div className="text-sm text-slate-500">Aucun événement enregistré pour l'instant.</div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 uppercase tracking-wider border-b border-slate-200">
                  <tr>
                    <th className="p-3">Date</th>
                    <th className="p-3">Utilisateur</th>
                    <th className="p-3">Action</th>
                    <th className="p-3">Ressource</th>
                    <th className="p-3">IP</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-slate-700">
                  {auditLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50">
                      <td className="p-3 whitespace-nowrap text-slate-500">
                        {new Date(log.createdAt).toLocaleString('fr-FR')}
                      </td>
                      <td className="p-3 font-medium text-slate-900">{log.actorEmail}</td>
                      <td className="p-3">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                            log.action === 'LOGIN_FAILED'
                              ? 'bg-rose-100 text-rose-700'
                              : log.action === 'DELETE'
                              ? 'bg-amber-100 text-amber-800'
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
                      <td className="p-3 font-mono text-slate-500">{log.ipAddress}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </div>
  );
}

export default AdminSettings;
