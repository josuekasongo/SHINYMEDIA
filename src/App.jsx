import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import PublicLayout from './layouts/PublicLayout';
import AdminLayout from './layouts/AdminLayout';
import Home from './pages/public/Home';
import Services from './pages/public/Services';
import APropos from './pages/public/APropos';
import Contact from './pages/public/Contact';
import Autres from './pages/public/Autres';
import Search from './pages/public/Search';
import ArticleDetail from './pages/public/ArticleDetail';
import Category from './pages/public/Category';
import AdminDashboard from './pages/admin/AdminDashboard';
import ArticleEditor from './pages/admin/ArticleEditor';
import AdminMessages from './pages/admin/AdminMessages';
import AdminSettings from './pages/admin/AdminSettings';
import AdminSiteContent from './pages/admin/AdminSiteContent';
import AdminServices from './pages/admin/AdminServices';
import AdminComments from './pages/admin/AdminComments';
import AdminCategories from './pages/admin/AdminCategories';
import Login from './pages/admin/Login';
import ScrollToTop from './components/ScrollToTop';
import { AuthProvider } from './context/AuthContext';
import { SiteProvider } from './context/SiteContext';
import { ArticleProvider } from './context/ArticleContext';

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
                <Route path="services" element={<Services />} />
                <Route path="apropos" element={<APropos />} />
                <Route path="contact" element={<Contact />} />
                <Route path="autres" element={<Autres />} />
                <Route path="recherche" element={<Search />} />
              </Route>

              {/* Admin Routes */}
              <Route path="/login" element={<Login />} />
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<AdminDashboard />} />
                <Route path="editor" element={<ArticleEditor />} />
                <Route path="editor/:id" element={<ArticleEditor />} />
                <Route path="rubriques" element={<AdminCategories />} />
                <Route path="contenu" element={<AdminSiteContent />} />
                <Route path="services" element={<AdminServices />} />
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
