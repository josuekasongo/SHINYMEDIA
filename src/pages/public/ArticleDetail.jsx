import { useParams, Link } from 'react-router-dom';
import { useArticles } from '../../context/ArticleContext';
import { ArrowLeft, Share2, Facebook, Twitter, Linkedin } from 'lucide-react';

const normalizeCategorySlug = (value = '') =>
  value
    .toString()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

export default function ArticleDetail() {
  const { id } = useParams();
  const { articles, getArticleById } = useArticles();
  const article = getArticleById(id);

  const publishedOthers = articles
    .filter((a) => a.id !== id && (a.status || 'published') === 'published')
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  const sameCategory = article
    ? publishedOthers.filter(
        (a) => normalizeCategorySlug(a.category) === normalizeCategorySlug(article.category)
      )
    : [];
  const relatedArticles = [
    ...sameCategory,
    ...publishedOthers.filter((a) => !sameCategory.some((s) => s.id === a.id))
  ].slice(0, 3);

  if (!article) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-4">Article introuvable</h1>
          <Link to="/" className="text-brand-accent hover:underline flex items-center justify-center gap-2">
            <ArrowLeft className="w-4 h-4" /> Retour à l'accueil
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white min-h-screen">
      <div className="max-w-4xl mx-auto px-6 py-12">
        {/* Breadcrumb & Category */}
        <div className="mb-8">
          <Link to="/" className="text-sm font-sans text-slate-500 hover:text-brand-accent transition-colors">Accueil</Link>
          <span className="text-slate-400 mx-2">/</span>
          <Link
            to={normalizeCategorySlug(article.category) === 'autres' ? '/autres' : `/category/${normalizeCategorySlug(article.category)}`}
            className="text-sm font-sans text-brand-accent font-bold uppercase tracking-widest hover:underline"
          >
            {article.category}
          </Link>
        </div>

        {/* Title & Meta */}
        <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 leading-tight font-serif">
          {article.title}
        </h1>
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-y border-slate-200 py-4 mb-8 gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 font-bold font-sans">
              {article.author.charAt(0)}
            </div>
            <div className="text-sm font-sans">
              <div className="font-bold text-slate-900">{article.author}</div>
              <div className="text-slate-500">{new Date(article.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</div>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <span className="text-sm font-sans text-slate-500 font-bold uppercase tracking-wider flex items-center gap-2">
              <Share2 className="w-4 h-4" /> Partager
            </span>
            <button className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 hover:bg-[#1877F2] hover:text-white transition-colors">
              <Facebook className="w-4 h-4" />
            </button>
            <button className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 hover:bg-[#1DA1F2] hover:text-white transition-colors">
              <Twitter className="w-4 h-4" />
            </button>
            <button className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 hover:bg-[#0A66C2] hover:text-white transition-colors">
              <Linkedin className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Featured Image */}
        <div className="aspect-video rounded-xl overflow-hidden mb-12 bg-slate-200">
          <img 
            src={article.imageUrl || article.fallbackImage} 
            alt={article.title} 
            className="w-full h-full object-cover"
            onError={(e) => { e.target.onerror = null; e.target.src = article.fallbackImage || `https://placehold.co/800x500/0f172a/ffffff?text=${encodeURIComponent(article.category)}`; }}
          />
        </div>

        {/* Content */}
        <div className="prose prose-lg prose-slate max-w-none font-sans text-slate-800 leading-relaxed mb-16">
          <p className="text-xl font-medium text-slate-900 mb-8 leading-relaxed border-l-4 border-brand-accent pl-6">
            {article.summary}
          </p>
          
          {article.content.split('\n').map((paragraph, idx) => (
            <p key={idx} className="mb-6">{paragraph}</p>
          ))}
        </div>

        {/* Related Articles */}
        <div className="border-t-4 border-slate-900 pt-12">
          <h2 className="text-2xl font-bold mb-8 font-sans uppercase tracking-widest">Sur le même sujet</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {relatedArticles.map((rel) => (
              <Link key={rel.id} to={`/article/${rel.id}`} className="group flex flex-col">
                <div className="aspect-video rounded-lg overflow-hidden mb-4 bg-slate-200">
                  <img
                    src={rel.imageUrl || rel.fallbackImage}
                    alt={rel.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    onError={(e) => { e.target.onerror = null; e.target.src = rel.fallbackImage || `https://placehold.co/800x500/0f172a/ffffff?text=${encodeURIComponent(rel.category)}`; }}
                  />
                </div>
                <h3 className="text-lg font-bold group-hover:text-brand-accent transition-colors leading-snug font-serif">
                  {rel.title}
                </h3>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
