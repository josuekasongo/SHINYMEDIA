import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  ShieldCheck
} from 'lucide-react';
import Logo from '../../components/Logo';
import { useAuth } from '../../context/AuthContext';
import { authApi } from '../../services/api';

function Login() {
  const [mode, setMode] = useState('login'); // 'login' | 'forgot_request' | 'forgot_confirm'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [devResetCode, setDevResetCode] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const navigate = useNavigate();
  const { login, isAuthenticated, updateSession } = useAuth();

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/Admin', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const switchMode = (nextMode) => {
    setError('');
    setSuccessMsg('');
    setMode(nextMode);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setSubmitting(true);

    try {
      await login(email.trim(), password);
      navigate('/Admin', { replace: true });
    } catch (err) {
      if (err.message === 'BACKEND_UNAVAILABLE' || err.message === 'BACKEND_UNREACHABLE') {
        setError('Serveur PHP/MySQL inaccessible. Démarrez Laragon (Apache + MySQL) pour vous connecter.');
      } else {
        setError(err.message || 'Échec de la connexion.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleRequestReset = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setDevResetCode('');
    setSubmitting(true);

    try {
      const cleanEmail = email.trim().toLowerCase();
      setEmail(cleanEmail);
      const res = await authApi.requestPasswordReset(cleanEmail);
      setSuccessMsg(res.message);
      if (res.devCode) {
        setDevResetCode(res.devCode);
        setResetCode(res.devCode);
      }
      setMode('forgot_confirm');
    } catch (err) {
      if (err.message === 'BACKEND_UNAVAILABLE' || err.message === 'BACKEND_UNREACHABLE') {
        setError('Serveur PHP/MySQL inaccessible. Démarrez Laragon pour réinitialiser le mot de passe.');
      } else {
        setError(err.message || 'Impossible de générer le code de réinitialisation.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmReset = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    const cleanCode = resetCode.replace(/\D/g, '');
    if (cleanCode.length !== 6) {
      setError('Veuillez saisir le code de vérification à 6 chiffres.');
      return;
    }

    if (newPassword.length < 8) {
      setError('Le nouveau mot de passe doit contenir au moins 8 caractères.');
      return;
    }

    if (newPassword !== confirmNewPassword) {
      setError('La confirmation ne correspond pas au nouveau mot de passe.');
      return;
    }

    setSubmitting(true);
    try {
      const cleanEmail = email.trim().toLowerCase();
      const res = await authApi.confirmPasswordReset(cleanEmail, cleanCode, newPassword);
      setResetCode('');
      setNewPassword('');
      setConfirmNewPassword('');
      setDevResetCode('');

      // Connecter automatiquement l'utilisateur avec son nouveau mot de passe pour une utilisation immédiate
      if (res.token && res.user) {
        updateSession(res.token, res.user);
        navigate('/Admin', { replace: true });
        return;
      }

      setPassword('');
      setMode('login');
      setSuccessMsg(res.message || 'Mot de passe réinitialisé avec succès.');
    } catch (err) {
      setError(err.message || 'Code invalide ou expiré.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-6 py-12 font-sans relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[520px] bg-[radial-gradient(circle,rgba(212,175,55,0.14)_0%,transparent_70%)] rounded-full pointer-events-none" />
      <div className="w-full max-w-md bg-white border border-amber-200/70 rounded-3xl p-8 shadow-xl relative z-10">
        <div className="flex flex-col items-center text-center mb-8">
          <div className="bg-white border border-amber-200/80 p-3 rounded-2xl shadow-sm mb-4">
            <Logo className="h-14 w-auto" />
          </div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full mb-3">
            <ShieldCheck className="w-3.5 h-3.5" /> Administration
          </span>
          <h1 className="text-2xl font-bold text-slate-900 font-serif">
            {mode === 'login' ? 'Connexion Administrateur' : 'Mot de passe oublié'}
          </h1>
        </div>

        {error && (
          <div className="mb-5 bg-rose-50 border border-rose-200 p-3.5 rounded-xl text-rose-700 flex items-center gap-2.5 text-xs">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="mb-5 bg-emerald-50 border border-emerald-200 p-3.5 rounded-xl text-emerald-800 flex items-center gap-2.5 text-xs">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {mode === 'login' && (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                Adresse e-mail
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  placeholder="admin@exemple.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-brand-accent focus:ring-1 focus:ring-brand-accent text-sm"
                  required
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Mot de passe
                </label>
                <button
                  type="button"
                  onClick={() => switchMode('forgot_request')}
                  className="text-xs font-semibold text-brand-accent hover:underline"
                >
                  Mot de passe oublié ?
                </button>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-11 pr-11 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-brand-accent focus:ring-1 focus:ring-brand-accent text-sm"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                  aria-label="Afficher ou masquer le mot de passe"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full mt-2 py-3.5 rounded-xl bg-brand-accent hover:bg-brand-goldDark disabled:opacity-60 text-white font-bold text-sm transition-all shadow-lg shadow-amber-900/15"
            >
              {submitting ? 'Connexion en cours...' : 'Se connecter'}
            </button>
          </form>
        )}

        {mode === 'forgot_request' && (
          <form onSubmit={handleRequestReset} className="space-y-4">
            <p className="text-xs text-slate-600 leading-relaxed">
              Saisissez l'adresse e-mail de votre compte. Un code de vérification à 6 chiffres (valable 15 minutes) sera généré.
            </p>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                Adresse e-mail
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  placeholder="admin@exemple.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-brand-accent focus:ring-1 focus:ring-brand-accent text-sm"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-xl bg-brand-accent hover:bg-brand-goldDark disabled:opacity-60 text-white font-bold text-sm transition-all"
            >
              {submitting ? 'Envoi en cours...' : 'Obtenir le code de réinitialisation'}
            </button>

            <button
              type="button"
              onClick={() => switchMode('login')}
              className="w-full py-2.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
            >
              Retour à la connexion
            </button>
          </form>
        )}

        {mode === 'forgot_confirm' && (
          <form onSubmit={handleConfirmReset} className="space-y-4">
            {devResetCode && (
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-3.5 text-xs text-blue-800 flex items-center justify-between gap-3">
                <div>
                  <span className="font-bold block mb-0.5">Code généré (mode local) :</span>
                  <strong className="font-mono text-sm tracking-widest text-blue-950">
                    {devResetCode}
                  </strong>
                </div>
                <button
                  type="button"
                  onClick={() => setResetCode(devResetCode)}
                  className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-[11px] shrink-0"
                >
                  Remplir
                </button>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                Compte concerné
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:bg-white focus:outline-none focus:border-brand-accent text-sm"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                Code de vérification (6 chiffres)
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="123456"
                  value={resetCode}
                  onChange={(e) => setResetCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-brand-accent text-sm font-mono tracking-widest"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                Nouveau mot de passe (8+ caractères)
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type={showNewPassword ? 'text' : 'password'}
                  minLength={8}
                  placeholder="••••••••"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full pl-11 pr-11 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-brand-accent text-sm"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword((v) => !v)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                  aria-label="Afficher ou masquer le mot de passe"
                >
                  {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                Confirmer le nouveau mot de passe
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type={showNewPassword ? 'text' : 'password'}
                  minLength={8}
                  placeholder="••••••••"
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-brand-accent text-sm"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-xl bg-brand-accent hover:bg-brand-goldDark disabled:opacity-60 text-white font-bold text-sm transition-all"
            >
              {submitting ? 'Confirmation en cours...' : 'Confirmer et se connecter'}
            </button>

            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={() => switchMode('forgot_request')}
                className="text-xs font-semibold text-brand-accent hover:underline"
              >
                Renvoyer un code
              </button>
              <button
                type="button"
                onClick={() => switchMode('login')}
                className="text-xs font-semibold text-slate-600 hover:text-slate-900"
              >
                Retour à la connexion
              </button>
            </div>
          </form>
        )}

        <div className="mt-6 pt-5 border-t border-slate-200 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm text-slate-600 hover:text-brand-accent transition-colors font-medium"
          >
            <ArrowLeft className="w-4 h-4" /> Retour au site
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Login;
