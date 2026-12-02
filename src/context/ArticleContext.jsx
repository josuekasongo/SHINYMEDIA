import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { mockArticles } from '../data/mockArticles';
import { articlesApi } from '../services/api';
import { useAuth } from './AuthContext';

const ArticleContext = createContext();

const STORAGE_KEY = 'shiny_media_articles';

function getInitialFallbackArticles() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch (e) {
      console.error('Error loading saved articles:', e);
    }
  }
  return mockArticles.map((art) => ({
    ...art,
    status: art.status || 'published',
  }));
}

export function ArticleProvider({ children }) {
  const { token } = useAuth();
  const [articles, setArticles] = useState(getInitialFallbackArticles);
  const [isLoading, setIsLoading] = useState(true);
  const [backendConnected, setBackendConnected] = useState(false);

  const refreshArticles = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await articlesApi.list();
      if (Array.isArray(data.articles)) {
        setArticles(data.articles);
        setBackendConnected(true);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data.articles));
      }
    } catch {
      // Fallback hors-ligne (ex. démo statique sans PHP/MySQL)
      setBackendConnected(false);
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  useEffect(() => {
    refreshArticles();
  }, [refreshArticles]);

  useEffect(() => {
    if (!backendConnected) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(articles));
    }
  }, [articles, backendConnected]);

  const addArticle = async (newArticle) => {
    if (backendConnected) {
      const res = await articlesApi.create(newArticle);
      const created = res.article;
      setArticles((prev) => [created, ...prev]);
      return created;
    }

    const articleToAdd = {
      ...newArticle,
      id: Date.now().toString(),
      date: new Date().toISOString(),
      status: newArticle.status || 'published',
      author: newArticle.author || 'Admin SHINY',
      isFeatured: Boolean(newArticle.isFeatured),
    };
    setArticles((prev) => [articleToAdd, ...prev]);
    return articleToAdd;
  };

  const updateArticle = async (id, updatedFields) => {
    if (backendConnected) {
      const res = await articlesApi.update(id, updatedFields);
      const updated = res.article;
      setArticles((prev) => prev.map((art) => (art.id === String(id) ? updated : art)));
      return updated;
    }

    setArticles((prev) =>
      prev.map((art) => (art.id === id ? { ...art, ...updatedFields } : art))
    );
    return null;
  };

  const deleteArticle = async (id) => {
    if (backendConnected) {
      await articlesApi.remove(id);
    }
    setArticles((prev) => prev.filter((art) => art.id !== String(id)));
  };

  const toggleArticleStatus = async (id) => {
    if (backendConnected) {
      const res = await articlesApi.toggleStatus(id);
      const updated = res.article;
      setArticles((prev) => prev.map((art) => (art.id === String(id) ? updated : art)));
      return updated;
    }

    setArticles((prev) =>
      prev.map((art) => {
        if (art.id === id) {
          const nextStatus = art.status === 'published' ? 'draft' : 'published';
          return { ...art, status: nextStatus };
        }
        return art;
      })
    );
    return null;
  };

  const getArticleById = useCallback(
    (id) => articles.find((art) => String(art.id) === String(id)),
    [articles]
  );

  return (
    <ArticleContext.Provider
      value={{
        articles,
        isLoading,
        backendConnected,
        refreshArticles,
        addArticle,
        updateArticle,
        deleteArticle,
        toggleArticleStatus,
        getArticleById,
      }}
    >
      {children}
    </ArticleContext.Provider>
  );
}

export function useArticles() {
  const context = useContext(ArticleContext);
  if (!context) {
    throw new Error('useArticles must be used within an ArticleProvider');
  }
  return context;
}
