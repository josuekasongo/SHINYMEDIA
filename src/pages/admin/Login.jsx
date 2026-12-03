import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Lock, Mail, ShieldCheck } from 'lucide-react';
import Logo from '../../components/Logo';
import { useAuth } from '../../context/AuthContext';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const { login, isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/admin', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await login(email.trim(), password);
      navigate('/admin', { replace: true });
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

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-6 py-12 font-sans relative overflow-hidden">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-3xl p-8 shadow-xl relative z-10">
        <div className="flex flex-col items-center text-center mb-8">
          <div className="bg-slate-50 border border-slate-200 p-2.5 rounded-2xl shadow-sm mb-4">
            <Logo className="h-12 w-auto text-slate-900" />
          </div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full mb-3">
            <ShieldCheck className="w-3.5 h-3.5" /> Espace Rédaction
          </span>
          <h1 className="text-2xl font-bold text-slate-900 font-serif">
            Connexion Administrateur
          </h1>
        </div>

        {error && (
          <div className="mb-5 bg-rose-50 border border-rose-200 p-3.5 rounded-xl text-rose-700 flex items-center gap-2.5 text-xs">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Adresse e-mail
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                placeholder="redaction@shinymedia.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-brand-accent focus:ring-1 focus:ring-brand-accent text-sm"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Mot de passe
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-brand-accent focus:ring-1 focus:ring-brand-accent text-sm"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full mt-2 py-3.5 rounded-xl bg-brand-accent hover:bg-red-700 disabled:opacity-60 text-white font-bold text-sm transition-all shadow-lg shadow-red-900/15"
          >
            {submitting ? 'Connexion en cours...' : 'Se connecter'}
          </button>
        </form>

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
