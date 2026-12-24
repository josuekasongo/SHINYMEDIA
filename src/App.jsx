import { Suspense, lazy } from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import PublicLayout from './layouts/PublicLayout';
import Home from './pages/public/Home';
import APropos from './pages/public/APropos';
import Contact from './pages/public/Contact';
import Search from './pages/public/Search';
import ArticleDetail from './pages/public/ArticleDetail';
import Category from './pages/public/Category';
import ScrollToTop from './components/ScrollToTop';
import { AuthProvider } from './context/AuthContext';
import { SiteProvider } from './context/SiteContext';
import { ArticleProvider } from './context/ArticleContext';

const AdminLayout = lazy(() => import('./layouts/AdminLayout'));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const ArticleEditor = lazy(() => import('./pages/admin/ArticleEditor'));
const AdminMessages = lazy(() => import('./pages/admin/AdminMessages'));
const AdminSettings = lazy(() => import('./pages/admin/AdminSettings'));
const AdminSiteContent = lazy(() => import('./pages/admin/AdminSiteContent'));
const AdminComments = lazy(() => import('./pages/admin/AdminComments'));
const AdminCategories = lazy(() => import('./pages/admin/AdminCategories'));

function AdminSuspenseFallback() {
  return (
    <div className="min-h-screen bg-white text-slate-600 flex flex-col items-center justify-center gap-3 font-sans">
      <div className="w-8 h-8 border-2 border-brand-accent border-t-transparent rounded-full animate-spin" />
      <p className="text-sm">Chargement de l&apos;administration...</p>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <SiteProvider>
        <ArticleProvider>
          <Router>
            <ScrollToTop />
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<PublicLayout />}>
                <Route index element={<Home />} />
                <Route path="article/:id" element={<ArticleDetail />} />
                <Route path="category/:name" element={<Category />} />
                <Route path="apropos" element={<APropos />} />
                <Route path="contact" element={<Contact />} />
                <Route path="recherche" element={<Search />} />
              </Route>

              {/* Isolated Admin Portal (/Admin / #Admin) */}
              <Route
                path="/Admin"
                element={
                  <Suspense fallback={<AdminSuspenseFallback />}>
                    <AdminLayout />
                  </Suspense>
                }
              >
                <Route index element={<AdminDashboard />} />
                <Route path="editor" element={<ArticleEditor />} />
                <Route path="editor/:id" element={<ArticleEditor />} />
                <Route path="rubriques" element={<AdminCategories />} />
                <Route path="contenu" element={<AdminSiteContent />} />
                <Route path="messages" element={<AdminMessages />} />
                <Route path="commentaires" element={<AdminComments />} />
                <Route path="settings" element={<AdminSettings />} />
              </Route>

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Router>
        </ArticleProvider>
      </SiteProvider>
    </AuthProvider>
  );
}

export default App;
