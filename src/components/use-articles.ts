"use client";

import { useCallback, useEffect, useState } from "react";
import { automotiveArticles, type Article } from "@/lib/articles";
import type { DemoRole } from "@/lib/demo-accounts";

export const ARTICLES_STORAGE_KEY = "autonex-demo-articles";

function isArticle(value: unknown): value is Article {
  if (!value || typeof value !== "object") return false;
  const item = value as Partial<Article>;
  return (
    typeof item.slug === "string" &&
    item.slug.length > 0 &&
    typeof item.title === "string" &&
    typeof item.excerpt === "string" &&
    typeof item.category === "string" &&
    typeof item.date === "string" &&
    typeof item.readTime === "string" &&
    typeof item.image === "string" &&
    typeof item.imageAlt === "string" &&
    typeof item.cta === "string" &&
    typeof item.ctaHref === "string" &&
    Array.isArray(item.sections) &&
    item.sections.every(
      (section) =>
        section &&
        typeof section === "object" &&
        typeof (section as { heading?: unknown }).heading === "string" &&
        Array.isArray((section as { paragraphs?: unknown }).paragraphs) &&
        ((section as { paragraphs: unknown[] }).paragraphs).every(
          (paragraph) => typeof paragraph === "string",
        ),
    )
  );
}

function readStoredArticles(): Article[] | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(ARTICLES_STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed) || !parsed.every(isArticle)) return null;
    return parsed;
  } catch {
    return null;
  }
}

function persistArticles(articles: Article[]) {
  try {
    window.localStorage.setItem(ARTICLES_STORAGE_KEY, JSON.stringify(articles));
  } catch {
    // Storage can be unavailable in private mode; the current tab still works.
  }
}

export function useArticles() {
  const [articles, setArticles] = useState<Article[]>(automotiveArticles);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const stored = readStoredArticles();
    if (stored) {
      setArticles(stored);
    } else {
      persistArticles(automotiveArticles);
    }
    setReady(true);
  }, []);

  const createArticle = useCallback(
    (article: Article, actorRole: DemoRole | undefined) => {
      if (actorRole !== "ADMIN") return false;
      setArticles((current) => {
        if (current.some((item) => item.slug === article.slug)) return current;
        const next = [article, ...current];
        persistArticles(next);
        return next;
      });
      return true;
    },
    [],
  );

  const deleteArticle = useCallback(
    (slug: string, actorRole: DemoRole | undefined) => {
      if (actorRole !== "ADMIN") return false;
      setArticles((current) => {
        const next = current.filter((item) => item.slug !== slug);
        persistArticles(next);
        return next;
      });
      return true;
    },
    [],
  );

  const restoreSeedArticles = useCallback(
    (actorRole: DemoRole | undefined) => {
      if (actorRole !== "ADMIN") return false;
      persistArticles(automotiveArticles);
      setArticles(automotiveArticles);
      return true;
    },
    [],
  );

  return {
    articles,
    ready,
    createArticle,
    deleteArticle,
    restoreSeedArticles,
  };
}
