import { useEffect, useState } from 'react';
import { Outlet, Navigate, Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  PlusCircle, 
  LogOut, 
  ExternalLink, 
  Menu, 
  X, 
  ShieldCheck,
  Sparkles,
  Inbox,
  Settings,
  Globe,
  Briefcase,
  MessageSquare,
  FolderKanban
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { messagesApi } from '../services/api';

function AdminLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, isLoading, logout } = useAuth();

  useEffect(() => {
    if (!isAuthenticated) return;
    let active = true;

    async function loadUnread() {
      try {
        const res = await messagesApi.list();
        if (active && Array.isArray(res.messages)) {
          setUnreadCount(res.messages.filter((m) => !m.isRead).length);
        }
      } catch {
        // Ignorer si hors-ligne
      }
    }

    loadUnread();
    return () => {
      active = false;
    };
  }, [isAuthenticated, location.pathname]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-900 text-slate-200 flex flex-col items-center justify-center gap-3 font-sans">
        <div className="w-8 h-8 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-sm text-slate-400">Vérification de votre session Rédaction...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const navItems = [
    { label: 'Tableau de bord', path: '/admin', icon: LayoutDashboard },
    { label: 'Nouveau contenu', path: '/admin/editor', icon: PlusCircle },
    { label: 'Rubriques & Menu', path: '/admin/rubriques', icon: FolderKanban },
    { label: 'Contenu des Pages', path: '/admin/contenu', icon: Globe },
    { label: 'Services', path: '/admin/services', icon: Briefcase },
    { label: 'Messages reçus', path: '/admin/messages', icon: Inbox, badge: unreadCount },
    { label: 'Commentaires', path: '/admin/commentaires', icon: MessageSquare },
    { label: 'Paramètres', path: '/admin/settings', icon: Settings },
  ];

  const closeSidebar = () => setIsSidebarOpen(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col md:flex-row font-sans">
      {/* Mobile Top Header Bar */}
      <header className="md:hidden bg-slate-800/90 backdrop-blur-md border-b border-slate-700/60 p-4 sticky top-0 z-40 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-red-600 to-amber-500 flex items-center justify-center text-white font-bold shadow-lg shadow-red-900/30">
            S
          </div>
          <span className="font-serif font-bold text-lg text-slate-50 tracking-tight">SHINY <span className="text-red-500 font-sans text-xs uppercase px-2 py-0.5 rounded bg-red-950/60 border border-red-500/30">Rédaction</span></span>
        </div>
        <button
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="p-2 text-slate-300 hover:text-white rounded-lg hover:bg-slate-700/50 transition-colors focus:outline-none"
          aria-label="Toggle Navigation"
        >
          {isSidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </header>

      {/* Backdrop overlay for mobile drawer */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-40 md:hidden transition-opacity"
          onClick={closeSidebar}
        />
      )}

      {/* Sidebar Navigation */}
      <aside className={`
        fixed md:sticky top-0 left-0 bottom-0 z-50
        w-72 bg-slate-800/95 md:bg-slate-800/60 backdrop-blur-xl border-r border-slate-700/50 p-6 
        flex flex-col justify-between transition-transform duration-300 ease-in-out
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        h-screen overflow-y-auto
      `}>
        <div className="space-y-8">
          {/* Logo & Brand Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-red-600 via-rose-600 to-amber-500 flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-red-900/40">
                <Sparkles className="w-5 h-5 text-white animate-pulse" />
              </div>
              <div>
                <h2 className="font-serif font-bold text-xl text-white tracking-wide">SHINY MEDIA</h2>
                <div className={`flex items-center gap-1 text-[11px] font-semibold tracking-wider uppercase ${
                  user?.role === 'super_admin' ? 'text-yellow-400' : 'text-emerald-400'
                }`}>
                  <ShieldCheck className="w-3.5 h-3.5" />
                  {user?.role === 'super_admin'
                    ? 'Admin Principal'
                    : user?.role === 'admin'
                    ? 'Administrateur'
                    : user?.name || 'Rédaction'}
                </div>
              </div>
            </div>
            {/* Close button inside sidebar for mobile */}
            <button 
              onClick={closeSidebar}
              className="md:hidden text-slate-400 hover:text-white p-1"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1.5">
            <div className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 px-3 mb-2">
              Espace Rédaction
            </div>
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={closeSidebar}
                  className={`
                    flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-all duration-200
                    ${isActive 
                      ? 'bg-gradient-to-r from-red-600 to-rose-700 text-white shadow-lg shadow-red-900/30 font-semibold' 
                      : 'text-slate-300 hover:bg-slate-700/50 hover:text-white'}
                  `}
                >
                  <Icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  <span className="flex-1">{item.label}</span>
                  {item.badge > 0 && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500 text-slate-950">
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom Actions */}
        <div className="pt-6 border-t border-slate-700/60 space-y-3">
          {user?.email && (
            <div className="px-3 py-2 rounded-xl bg-slate-900/50 border border-slate-700/40 text-xs text-slate-400 truncate">
              Connecté : <span className="text-slate-200 font-semibold">{user.email}</span>
            </div>
          )}

          <Link
            to="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-slate-900/60 text-slate-300 hover:text-white hover:bg-slate-900 transition-all text-xs font-semibold border border-slate-700/40"
          >
            <span className="flex items-center gap-2">
              <ExternalLink className="w-4 h-4 text-slate-400" /> Voir le site Web
            </span>
            <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded">Live</span>
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-rose-400 hover:bg-rose-950/40 hover:text-rose-300 transition-all text-xs font-semibold w-full text-left"
          >
            <LogOut className="w-4 h-4" /> Déconnexion
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-10 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
}

export default AdminLayout;
