import React, { createContext, useContext, useState, useEffect } from 'react';
import { mockArticles } from '../data/mockArticles';

const ArticleContext = createContext();

const STORAGE_KEY = 'shiny_media_articles';

export function ArticleProvider({ children }) {
  const [articles, setArticles] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Error loading saved articles:', e);
      }
    }
    // Set default status if missing
    return mockArticles.map(art => ({
      ...art,
      status: art.status || 'published'
    }));
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(articles));
  }, [articles]);

  const addArticle = (newArticle) => {
    const articleToAdd = {
      ...newArticle,
      id: Date.now().toString(),
      date: new Date().toISOString(),
      status: newArticle.status || 'published',
      author: newArticle.author || 'Admin SHINY',
      isFeatured: Boolean(newArticle.isFeatured)
    };
    setArticles(prev => [articleToAdd, ...prev]);
    return articleToAdd;
  };

  const updateArticle = (id, updatedFields) => {
    setArticles(prev => prev.map(art => art.id === id ? { ...art, ...updatedFields } : art));
  };

  const deleteArticle = (id) => {
    setArticles(prev => prev.filter(art => art.id !== id));
  };

  const toggleArticleStatus = (id) => {
    setArticles(prev => prev.map(art => {
      if (art.id === id) {
        const nextStatus = art.status === 'published' ? 'draft' : 'published';
        return { ...art, status: nextStatus };
      }
      return art;
    }));
  };

  const getArticleById = (id) => {
    return articles.find(art => art.id === id);
  };

  return (
    <ArticleContext.Provider value={{
      articles,
      addArticle,
      updateArticle,
      deleteArticle,
      toggleArticleStatus,
      getArticleById
    }}>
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
