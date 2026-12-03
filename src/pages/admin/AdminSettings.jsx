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
        text: `Compte "${res.user.name}" créé avec succès.`,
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
        text: `Rôle de "${member.name}" mis à jour (${nextRole}).`,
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
      setTeamFeedback({ type: 'success', text: `Compte "${member.name}" supprimé.` });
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
      <div className="bg-slate-800/90 p-6 sm:p-8 rounded-2xl border border-slate-700/60 shadow-xl">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          Paramètres &amp; Sécurité
        </h1>
        <p className="text-slate-400 text-sm sm:text-base mt-1">
          Sécurisez votre compte, gérez les accès de la rédaction et consultez le journal d'audit.
        </p>
      </div>

      {user?.mustChangePassword && (
        <div className="bg-amber-950/70 border border-amber-500/50 rounded-2xl p-5 flex items-start gap-3 text-amber-200">
          <AlertTriangle className="w-6 h-6 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <h2 className="font-bold text-amber-300 text-sm uppercase tracking-wider">
              Alerte de sécurité : mot de passe initial actif
            </h2>
            <p className="text-xs sm:text-sm mt-1 leading-relaxed">
              Vous utilisez encore le mot de passe par défaut. Avant de mettre le site en ligne, veuillez définir un nouveau mot de passe fort (8 caractères minimum) ci-dessous.
            </p>
          </div>
        </div>
      )}

      {/* Password Update Card */}
      <section className="bg-slate-800/80 border border-slate-700/60 rounded-2xl p-6 sm:p-8 shadow-xl">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-red-600/20 border border-red-500/30 text-red-400 flex items-center justify-center">
            <KeyRound className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Changer mon mot de passe</h2>
            <p className="text-xs text-slate-400">
              Compte actif : <span className="text-slate-200 font-semibold">{user?.email}</span>
            </p>
          </div>
        </div>

        {passwordFeedback.text && (
          <div
            className={`mb-5 p-4 rounded-xl border text-sm flex items-center gap-2.5 ${
              passwordFeedback.type === 'success'
                ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-200'
                : 'bg-rose-950/70 border-rose-500/50 text-rose-200'
            }`}
          >
            {passwordFeedback.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
            )}
            <span>{passwordFeedback.text}</span>
          </div>
        )}

        <form onSubmit={handlePasswordSubmit} className="grid sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
              Mot de passe actuel
            </label>
            <input
              type="password"
              required
              value={passwordForm.currentPassword}
              onChange={(e) =>
                setPasswordForm((p) => ({ ...p, currentPassword: e.target.value }))
              }
              className="w-full p-3 bg-slate-900/90 border border-slate-700 rounded-xl text-slate-100 text-sm focus:outline-none focus:border-red-500"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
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
              className="w-full p-3 bg-slate-900/90 border border-slate-700 rounded-xl text-slate-100 text-sm focus:outline-none focus:border-red-500"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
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
              className="w-full p-3 bg-slate-900/90 border border-slate-700 rounded-xl text-slate-100 text-sm focus:outline-none focus:border-red-500"
            />
          </div>

          <div className="sm:col-span-3 flex justify-end pt-2">
            <button
              type="submit"
              disabled={savingPassword}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 disabled:opacity-60 text-white font-bold text-sm transition-all"
            >
              {savingPassword ? 'Mise à jour...' : 'Mettre à jour le mot de passe'}
            </button>
          </div>
        </form>
      </section>

      {/* Team Management (Admin & Super Admin) */}
      {isAdmin && (
        <section className="bg-slate-800/80 border border-slate-700/60 rounded-2xl p-6 sm:p-8 shadow-xl space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-500/15 border border-blue-500/30 text-blue-400 flex items-center justify-center">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">Équipe de Rédaction</h2>
                <p className="text-xs text-slate-400">
                  {isSuperAdmin
                    ? 'En tant qu’Admin Principal, vous pouvez créer et supprimer les autres admins et les rédacteurs.'
                    : 'Vous pouvez gérer les comptes rédacteurs. Seul l’Admin Principal peut gérer les autres admins.'}
                </p>
              </div>
            </div>
          </div>

          {teamFeedback.text && (
            <div
              className={`p-4 rounded-xl border text-sm flex items-center gap-2.5 ${
                teamFeedback.type === 'success'
                  ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-200'
                  : 'bg-rose-950/70 border-rose-500/50 text-rose-200'
              }`}
            >
              {teamFeedback.type === 'success' ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              ) : (
                <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
              )}
              <span>{teamFeedback.text}</span>
            </div>
          )}

          <form
            onSubmit={handleCreateUser}
            className="grid sm:grid-cols-4 gap-3 bg-slate-900/60 p-4 rounded-xl border border-slate-700/50"
          >
            <input
              type="text"
              required
              placeholder="Nom complet"
              value={newUser.name}
              onChange={(e) => setNewUser((u) => ({ ...u, name: e.target.value }))}
              className="p-3 bg-slate-950 border border-slate-700 rounded-xl text-slate-100 text-sm focus:outline-none focus:border-red-500"
            />
            <input
              type="email"
              required
              placeholder="email@shinymedia.com"
              value={newUser.email}
              onChange={(e) => setNewUser((u) => ({ ...u, email: e.target.value }))}
              className="p-3 bg-slate-950 border border-slate-700 rounded-xl text-slate-100 text-sm focus:outline-none focus:border-red-500"
            />
            <input
              type="password"
              required
              minLength={8}
              placeholder="Mot de passe (8+ car.)"
              value={newUser.password}
              onChange={(e) => setNewUser((u) => ({ ...u, password: e.target.value }))}
              className="p-3 bg-slate-950 border border-slate-700 rounded-xl text-slate-100 text-sm focus:outline-none focus:border-red-500"
            />
            <div className="flex gap-2">
              <select
                value={isSuperAdmin ? newUser.role : 'redacteur'}
                onChange={(e) => setNewUser((u) => ({ ...u, role: e.target.value }))}
                className="flex-1 p-3 bg-slate-950 border border-slate-700 rounded-xl text-slate-100 text-sm focus:outline-none"
              >
                <option value="redacteur">Rédacteur</option>
                {isSuperAdmin && <option value="admin">Admin</option>}
              </select>
              <button
                type="submit"
                disabled={creatingUser}
                className="px-4 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white font-bold text-xs inline-flex items-center gap-1.5 shrink-0"
              >
                <UserPlus className="w-4 h-4" /> Ajouter
              </button>
            </div>
          </form>

          {loadingTeam ? (
            <div className="text-sm text-slate-400 py-4">Chargement de l'équipe...</div>
          ) : (
            <div className="divide-y divide-slate-700/50 rounded-xl border border-slate-700/60 overflow-hidden">
              {team.map((member) => {
                const isSelf = String(member.id) === String(user?.id);
                const isMemberSuper = member.role === 'super_admin';
                const deletable = canDeleteMember(member);

                return (
                  <div
                    key={member.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-slate-900/40 hover:bg-slate-900/70 transition-colors"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-white text-sm">{member.name}</span>
                        {isMemberSuper ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-yellow-500/15 text-yellow-400 border border-yellow-500/40">
                            <Crown className="w-3 h-3" /> Admin Principal
                          </span>
                        ) : (
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                              member.role === 'admin'
                                ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                                : 'bg-slate-700 text-slate-300'
                            }`}
                          >
                            <ShieldCheck className="w-3 h-3" /> {member.role}
                          </span>
                        )}
                        {isSelf && (
                          <span className="text-[10px] text-amber-400 font-semibold">(Vous)</span>
                        )}
                      </div>
                      <div className="text-xs text-slate-400 mt-0.5">{member.email}</div>
                    </div>

                    <div className="flex items-center gap-2 self-start sm:self-center">
                      {isMemberSuper ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-300 text-xs font-semibold">
                          <Lock className="w-3.5 h-3.5 text-yellow-400" /> Compte protégé
                        </span>
                      ) : (
                        <>
                          {isSuperAdmin && (
                            <select
                              value={member.role}
                              onChange={(e) => handleRoleChange(member, e.target.value)}
                              aria-label={`Changer le rôle de ${member.name}`}
                              className="px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-200 text-xs font-semibold focus:outline-none"
                            >
                              <option value="redacteur">Rédacteur</option>
                              <option value="admin">Admin</option>
                            </select>
                          )}

                          {deletable && (
                            <button
                              type="button"
                              onClick={() => handleDeleteUser(member)}
                              className="px-3 py-1.5 rounded-lg bg-rose-950/60 hover:bg-rose-900/70 text-rose-400 text-xs font-semibold inline-flex items-center gap-1.5 border border-rose-800/40"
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
        <section className="bg-slate-800/80 border border-slate-700/60 rounded-2xl p-6 sm:p-8 shadow-xl space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-400 flex items-center justify-center">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Journal d'Audit (Sécurité)</h2>
              <p className="text-xs text-slate-400">
                Historique récent des connexions, tentatives échouées et modifications effectuées.
              </p>
            </div>
          </div>

          {loadingLogs ? (
            <div className="text-sm text-slate-400">Chargement du journal...</div>
          ) : auditLogs.length === 0 ? (
            <div className="text-sm text-slate-500">Aucun événement enregistré pour l'instant.</div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-slate-700/60">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-900/70 text-slate-400 uppercase tracking-wider">
                  <tr>
                    <th className="p-3">Date</th>
                    <th className="p-3">Utilisateur</th>
                    <th className="p-3">Action</th>
                    <th className="p-3">Ressource</th>
                    <th className="p-3">IP</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700/40 text-slate-300">
                  {auditLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-900/40">
                      <td className="p-3 whitespace-nowrap text-slate-400">
                        {new Date(log.createdAt).toLocaleString('fr-FR')}
                      </td>
                      <td className="p-3 font-medium text-white">{log.actorEmail}</td>
                      <td className="p-3">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                            log.action === 'LOGIN_FAILED'
                              ? 'bg-rose-500/20 text-rose-300'
                              : log.action === 'DELETE'
                              ? 'bg-amber-500/20 text-amber-300'
                              : 'bg-slate-700 text-slate-200'
                          }`}
                        >
                          {log.action}
                        </span>
                      </td>
                      <td className="p-3 text-slate-300">
                        {log.entity}
                        {log.entityId ? ` #${log.entityId}` : ''}
                        {log.details ? ` — ${log.details}` : ''}
                      </td>
                      <td className="p-3 font-mono text-slate-400">{log.ipAddress}</td>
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
