import { useEffect, useState } from 'react';
import { useParams, Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  Copy,
  Eye,
  Facebook,
  Linkedin,
  MapPin,
  MessageSquare,
  Send,
  Share2,
  Twitter,
  X
} from 'lucide-react';
import { useArticles } from '../../context/ArticleContext';
import { articlesApi, commentsApi } from '../../services/api';
import { HighlightText, useSearchAutoScroll } from '../../utils/searchHighlight';

const normalizeCategorySlug = (value = '') =>
  value
    .toString()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

export default function ArticleDetail() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const q = searchParams.get('q') || '';
  const { articles, getArticleById } = useArticles();
  const article = getArticleById(id);

  useSearchAutoScroll(q, article?.id);

  const [views, setViews] = useState(article?.views || 0);
  const [comments, setComments] = useState([]);
  const [commentForm, setCommentForm] = useState({ authorName: '', content: '', website: '' });
  const [submittingComment, setSubmittingComment] = useState(false);
  const [commentFeedback, setCommentFeedback] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setViews(article?.views || 0);
  }, [article?.id, article?.views]);

  useEffect(() => {
    if (!id) return;
    let active = true;

    articlesApi
      .trackView(id)
      .then((res) => {
        if (active && typeof res?.views === 'number') {
          setViews(res.views);
        }
      })
      .catch(() => {});

    commentsApi
      .listByArticle(id)
      .then((res) => {
        if (active && Array.isArray(res?.comments)) {
          setComments(res.comments);
        }
      })
      .catch(() => {
        if (active) setComments([]);
      });

    return () => {
      active = false;
    };
  }, [id]);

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

  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedTitle = encodeURIComponent(article.title);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!commentForm.authorName.trim() || !commentForm.content.trim()) return;

    setSubmittingComment(true);
    setCommentFeedback('');
    try {
      const res = await commentsApi.create({
        articleId: Number(article.id),
        authorName: commentForm.authorName.trim(),
        content: commentForm.content.trim(),
        website: commentForm.website,
      });
      if (res?.comment) {
        setComments((prev) => [res.comment, ...prev]);
      }
      setCommentForm({ authorName: '', content: '', website: '' });
      setCommentFeedback('Votre commentaire a été publié.');
    } catch {
      const localComment = {
        id: Date.now().toString(),
        authorName: commentForm.authorName.trim(),
        content: commentForm.content.trim(),
        createdAt: new Date().toISOString(),
      };
      setComments((prev) => [localComment, ...prev]);
      setCommentForm({ authorName: '', content: '', website: '' });
      setCommentFeedback('Commentaire ajouté localement.');
    } finally {
      setSubmittingComment(false);
    }
  };

  const publishedOthers = articles
    .filter((a) => String(a.id) !== String(id) && (a.status || 'published') === 'published')
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  const sameCategory = publishedOthers.filter(
    (a) => normalizeCategorySlug(a.category) === normalizeCategorySlug(article.category)
  );
  const relatedArticles = [
    ...sameCategory,
    ...publishedOthers.filter((a) => !sameCategory.some((s) => s.id === a.id)),
  ].slice(0, 3);

  return (
    <div className="bg-white min-h-screen">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        {/* Breadcrumb & Category */}
        <div className="mb-8">
          <Link to="/" className="text-sm font-sans text-slate-500 hover:text-brand-accent transition-colors">
            Accueil
          </Link>
          <span className="text-slate-400 mx-2">/</span>
          <Link
            to={`/category/${normalizeCategorySlug(article.category)}`}
            className="text-sm font-sans text-brand-accent font-bold uppercase tracking-widest hover:underline"
          >
            {article.category}
          </Link>
        </div>

        {/* Search jump indicator */}
        {q && (
          <div className="mb-6 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 flex items-center justify-between gap-3 text-xs font-sans text-amber-900">
            <span className="inline-flex items-center gap-2 font-medium">
              <MapPin className="w-4 h-4 text-amber-600 shrink-0" />
              Occurrence recherchée : <strong className="font-bold">« {q} »</strong>
            </span>
            <Link
              to={`/article/${article.id}`}
              className="inline-flex items-center gap-1 font-bold text-amber-800 hover:text-slate-900"
            >
              <X className="w-3.5 h-3.5" /> Effacer
            </Link>
          </div>
        )}

        {/* Title & Meta */}
        <h1 className="text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-5 sm:mb-6 leading-tight font-serif">
          <HighlightText text={article.title} query={q} />
        </h1>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-y border-slate-200 py-4 mb-8 gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 font-bold font-sans">
              {article.author.charAt(0)}
            </div>
            <div className="text-sm font-sans">
              <div className="font-bold text-slate-900">{article.author}</div>
              <div className="text-slate-500 flex items-center gap-3 flex-wrap">
                <span>
                  {new Date(article.date).toLocaleDateString('fr-FR', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
                <span className="inline-flex items-center gap-1 text-xs text-slate-600 font-semibold">
                  <Eye className="w-3.5 h-3.5" /> {views} {views > 1 ? 'vues' : 'vue'}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-xs font-sans text-slate-500 font-bold uppercase tracking-wider flex items-center gap-1.5 mr-1">
              <Share2 className="w-4 h-4" /> Partager
            </span>
            <a
              href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Partager sur Facebook"
              className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 hover:bg-[#1877F2] hover:text-white transition-colors"
            >
              <Facebook className="w-4 h-4" />
            </a>
            <a
              href={`https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Partager sur X"
              className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 hover:bg-[#1DA1F2] hover:text-white transition-colors"
            >
              <Twitter className="w-4 h-4" />
            </a>
            <a
              href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Partager sur LinkedIn"
              className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 hover:bg-[#0A66C2] hover:text-white transition-colors"
            >
              <Linkedin className="w-4 h-4" />
            </a>
            <button
              type="button"
              onClick={handleCopyLink}
              aria-label="Copier le lien"
              className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 hover:bg-slate-900 hover:text-white transition-colors"
              title="Copier le lien"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Featured Image */}
        <div className="aspect-video rounded-xl overflow-hidden mb-12 bg-slate-200">
          <img
            src={article.imageUrl || article.fallbackImage}
            alt={article.title}
            className="w-full h-full object-cover"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src =
                article.fallbackImage ||
                `https://placehold.co/800x500/0f172a/ffffff?text=${encodeURIComponent(article.category)}`;
            }}
          />
        </div>

        {/* Content */}
        <div className="prose prose-base sm:prose-lg prose-slate max-w-none font-sans text-slate-800 leading-relaxed mb-12 sm:mb-16">
          <p className="text-lg sm:text-xl font-medium text-slate-900 mb-6 sm:mb-8 leading-relaxed border-l-4 border-brand-accent pl-4 sm:pl-6">
            <HighlightText text={article.summary} query={q} />
          </p>

          {article.content.split('\n').map((paragraph, idx) => (
            <p key={idx} className="mb-6">
              <HighlightText text={paragraph} query={q} />
            </p>
          ))}
        </div>

        {/* Comments Section */}
        <section className="border-t border-slate-200 pt-12 mb-16 font-sans">
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-2 text-slate-900">
            <MessageSquare className="w-5 h-5 text-brand-accent" />
            Commentaires ({comments.length})
          </h2>

          <form onSubmit={handleCommentSubmit} className="bg-slate-50 border border-slate-200 rounded-2xl p-4 sm:p-6 mb-8 space-y-4">
            <input
              type="text"
              name="website"
              value={commentForm.website}
              onChange={(e) => setCommentForm((p) => ({ ...p, website: e.target.value }))}
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              className="hidden"
            />
            <div className="grid sm:grid-cols-2 gap-4">
              <input
                type="text"
                required
                placeholder="Votre nom"
                value={commentForm.authorName}
                onChange={(e) => setCommentForm((p) => ({ ...p, authorName: e.target.value }))}
                className="px-4 py-3 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:border-brand-accent"
              />
            </div>
            <textarea
              rows={3}
              required
              placeholder="Partagez votre avis sur cet article..."
              value={commentForm.content}
              onChange={(e) => setCommentForm((p) => ({ ...p, content: e.target.value }))}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:border-brand-accent resize-none"
            />
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <span className="text-xs text-emerald-700 font-medium">{commentFeedback}</span>
              <button
                type="submit"
                disabled={submittingComment}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-brand-accent text-white text-xs font-bold uppercase tracking-wider transition-colors w-full sm:w-auto"
              >
                <Send className="w-3.5 h-3.5" />
                {submittingComment ? 'Envoi...' : 'Publier'}
              </button>
            </div>
          </form>

          {comments.length === 0 ? (
            <p className="text-sm text-slate-500">Aucun commentaire pour le moment. Soyez le premier à réagir !</p>
          ) : (
            <div className="space-y-4">
              {comments.map((c) => (
                <div key={c.id} className="bg-white border border-slate-200 rounded-2xl p-5">
                  <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                    <span className="font-bold text-slate-900 text-sm">{c.authorName}</span>
                    <span>{new Date(c.createdAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                  </div>
                  <p className="text-slate-700 text-sm leading-relaxed">{c.content}</p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Related Articles */}
        <div className="border-t-4 border-slate-900 pt-10 sm:pt-12">
          <h2 className="text-xl sm:text-2xl font-bold mb-6 sm:mb-8 font-sans uppercase tracking-widest">Sur le même sujet</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 sm:gap-8">
            {relatedArticles.map((rel) => (
              <Link key={rel.id} to={`/article/${rel.id}`} className="group flex flex-col">
                <div className="aspect-video rounded-lg overflow-hidden mb-4 bg-slate-200">
                  <img
                    src={rel.imageUrl || rel.fallbackImage}
                    alt={rel.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src =
                        rel.fallbackImage ||
                        `https://placehold.co/800x500/0f172a/ffffff?text=${encodeURIComponent(rel.category)}`;
                    }}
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
