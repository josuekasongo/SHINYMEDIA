import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  DEFAULT_CATEGORIES,
  DEFAULT_SERVICES,
  DEFAULT_SITE_CONTENT
} from '../data/defaultSiteContent';
import { categoriesApi, servicesApi, siteContentApi } from '../services/api';
import { useAuth } from './AuthContext';

const SiteContext = createContext();

const CONTENT_CACHE_KEY = 'shiny_media_site_content';
const SERVICES_CACHE_KEY = 'shiny_media_services';
const CATEGORIES_CACHE_KEY = 'shiny_media_categories';

function mergeWithDefaults(sections = {}) {
  const merged = { ...DEFAULT_SITE_CONTENT };
  for (const key of Object.keys(DEFAULT_SITE_CONTENT)) {
    merged[key] = {
      ...DEFAULT_SITE_CONTENT[key],
      ...(sections[key] || {}),
    };
  }
  return merged;
}

export function SiteProvider({ children }) {
  const { token } = useAuth();

  const [siteContent, setSiteContent] = useState(() => {
    try {
      const cached = localStorage.getItem(CONTENT_CACHE_KEY);
      return cached ? mergeWithDefaults(JSON.parse(cached)) : DEFAULT_SITE_CONTENT;
    } catch {
      return DEFAULT_SITE_CONTENT;
    }
  });

  const [services, setServices] = useState(() => {
    try {
      const cached = localStorage.getItem(SERVICES_CACHE_KEY);
      return cached ? JSON.parse(cached) : DEFAULT_SERVICES;
    } catch {
      return DEFAULT_SERVICES;
    }
  });

  const [categories, setCategories] = useState(() => {
    try {
      const cached = localStorage.getItem(CATEGORIES_CACHE_KEY);
      return cached ? JSON.parse(cached) : DEFAULT_CATEGORIES;
    } catch {
      return DEFAULT_CATEGORIES;
    }
  });

  const [siteBackendConnected, setSiteBackendConnected] = useState(false);

  const refreshSiteData = useCallback(async () => {
    try {
      const [contentRes, servicesRes, categoriesRes] = await Promise.all([
        siteContentApi.getAll(),
        servicesApi.list(),
        categoriesApi.list(),
      ]);

      if (contentRes?.sections) {
        const merged = mergeWithDefaults(contentRes.sections);
        setSiteContent(merged);
        localStorage.setItem(CONTENT_CACHE_KEY, JSON.stringify(merged));
      }

      if (Array.isArray(servicesRes?.services)) {
        setServices(servicesRes.services);
        localStorage.setItem(SERVICES_CACHE_KEY, JSON.stringify(servicesRes.services));
      }

      if (Array.isArray(categoriesRes?.categories)) {
        setCategories(categoriesRes.categories);
        localStorage.setItem(CATEGORIES_CACHE_KEY, JSON.stringify(categoriesRes.categories));
      }

      setSiteBackendConnected(true);
    } catch {
      setSiteBackendConnected(false);
    }
  }, [token]);

  useEffect(() => {
    refreshSiteData();
  }, [refreshSiteData]);

  const updateSiteSection = async (sectionKey, updatedFields) => {
    const nextContent = {
      ...(siteContent[sectionKey] || {}),
      ...updatedFields,
    };

    if (siteBackendConnected) {
      await siteContentApi.saveSection(sectionKey, nextContent);
    }

    setSiteContent((prev) => {
      const nextAll = { ...prev, [sectionKey]: nextContent };
      localStorage.setItem(CONTENT_CACHE_KEY, JSON.stringify(nextAll));
      return nextAll;
    });

    return nextContent;
  };

  const addService = async (payload) => {
    if (siteBackendConnected) {
      const res = await servicesApi.create(payload);
      setServices((prev) => [...prev, res.service]);
      return res.service;
    }

    const created = { ...payload, id: Date.now().toString() };
    setServices((prev) => [...prev, created]);
    return created;
  };

  const updateService = async (id, payload) => {
    if (siteBackendConnected) {
      const res = await servicesApi.update(id, payload);
      setServices((prev) => prev.map((s) => (s.id === String(id) ? res.service : s)));
      return res.service;
    }

    setServices((prev) => prev.map((s) => (s.id === String(id) ? { ...s, ...payload } : s)));
    return null;
  };

  const deleteService = async (id) => {
    if (siteBackendConnected) {
      await servicesApi.remove(id);
    }
    setServices((prev) => prev.filter((s) => s.id !== String(id)));
  };

  const addCategory = async (payload) => {
    if (siteBackendConnected) {
      const res = await categoriesApi.create(payload);
      setCategories((prev) => [...prev, res.category]);
      return res.category;
    }

    const created = { ...payload, id: Date.now().toString() };
    setCategories((prev) => [...prev, created]);
    return created;
  };

  const updateCategory = async (id, payload) => {
    if (siteBackendConnected) {
      const res = await categoriesApi.update(id, payload);
      setCategories((prev) => prev.map((c) => (c.id === String(id) ? res.category : c)));
      return res.category;
    }

    setCategories((prev) => prev.map((c) => (c.id === String(id) ? { ...c, ...payload } : c)));
    return null;
  };

  const deleteCategory = async (id) => {
    if (siteBackendConnected) {
      await categoriesApi.remove(id);
    }
    setCategories((prev) => prev.filter((c) => c.id !== String(id)));
  };

  return (
    <SiteContext.Provider
      value={{
        siteContent,
        services,
        categories,
        siteBackendConnected,
        refreshSiteData,
        updateSiteSection,
        addService,
        updateService,
        deleteService,
        addCategory,
        updateCategory,
        deleteCategory,
      }}
    >
      {children}
    </SiteContext.Provider>
  );
}

export function useSite() {
  const ctx = useContext(SiteContext);
  if (!ctx) {
    throw new Error('useSite must be used within a SiteProvider');
  }
  return ctx;
}
