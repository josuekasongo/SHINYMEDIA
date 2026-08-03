import { useState } from 'react';
import { Outlet, Navigate, Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  FileText, 
  PlusCircle, 
  LogOut, 
  ExternalLink, 
  Menu, 
  X, 
  ShieldCheck,
  Sparkles
} from 'lucide-react';

function AdminLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const location = useLocation();

  // Simulated authentication check
  const isAuthenticated = true;

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const navItems = [
    { label: 'Tableau de bord', path: '/admin', icon: LayoutDashboard },
    { label: 'Nouveau contenu', path: '/admin/editor', icon: PlusCircle },
  ];

  const closeSidebar = () => setIsSidebarOpen(false);

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col md:flex-row font-sans">
      {/* Mobile Top Header Bar */}
      <header className="md:hidden bg-slate-800/90 backdrop-blur-md border-b border-slate-700/60 p-4 sticky top-0 z-40 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-red-600 to-amber-500 flex items-center justify-center text-white font-bold shadow-lg shadow-red-900/30">
            S
          </div>
          <span className="font-serif font-bold text-lg text-slate-50 tracking-tight">SHINY <span className="text-red-500 font-sans text-xs uppercase px-2 py-0.5 rounded bg-red-950/60 border border-red-500/30">Admin</span></span>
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
                <div className="flex items-center gap-1 text-[11px] text-emerald-400 font-semibold tracking-wider uppercase">
                  <ShieldCheck className="w-3.5 h-3.5" /> Administrateur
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
              Menu Principal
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
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom Actions */}
        <div className="pt-6 border-t border-slate-700/60 space-y-3">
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

          <Link
            to="/login"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-rose-400 hover:bg-rose-950/40 hover:text-rose-300 transition-all text-xs font-semibold w-full"
          >
            <LogOut className="w-4 h-4" /> Déconnexion
          </Link>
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
