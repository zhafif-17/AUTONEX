"use client";

import { useCallback, useEffect, useState } from "react";
import { defaultBanners, type Banner } from "@/lib/banners";
import type { DemoRole } from "@/lib/demo-accounts";

export const BANNERS_STORAGE_KEY = "autonex-demo-banners";

function isBanner(value: unknown): value is Banner {
  if (!value || typeof value !== "object") return false;
  const item = value as Partial<Banner>;
  return (
    typeof item.id === "string" &&
    item.id.length > 0 &&
    typeof item.image === "string" &&
    item.image.length > 0 &&
    typeof item.alt === "string" &&
    (item.href === undefined || typeof item.href === "string")
  );
}

function readStoredBanners(): Banner[] | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(BANNERS_STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed) || !parsed.every(isBanner)) return null;
    return parsed;
  } catch {
    return null;
  }
}

function persistBanners(banners: Banner[]): boolean {
  try {
    window.localStorage.setItem(BANNERS_STORAGE_KEY, JSON.stringify(banners));
    return true;
  } catch {
    // Storage can be full or unavailable in private mode.
    return false;
  }
}

export type BannerMutationResult = "ok" | "forbidden" | "storage";

export function useBanners() {
  const [banners, setBanners] = useState<Banner[]>(defaultBanners);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const stored = readStoredBanners();
    if (stored) {
      setBanners(stored);
    } else {
      persistBanners(defaultBanners);
    }
    setReady(true);
  }, []);

  const createBanner = useCallback(
    (banner: Banner, actorRole: DemoRole | undefined): BannerMutationResult => {
      if (actorRole !== "ADMIN") return "forbidden";
      if (banners.some((item) => item.id === banner.id)) return "ok";
      const next = [...banners, banner];
      if (!persistBanners(next)) return "storage";
      setBanners(next);
      return "ok";
    },
    [banners],
  );

  const deleteBanner = useCallback(
    (id: string, actorRole: DemoRole | undefined): BannerMutationResult => {
      if (actorRole !== "ADMIN") return "forbidden";
      const next = banners.filter((item) => item.id !== id);
      if (!persistBanners(next)) return "storage";
      setBanners(next);
      return "ok";
    },
    [banners],
  );

  const restoreDefaultBanners = useCallback(
    (actorRole: DemoRole | undefined) => {
      if (actorRole !== "ADMIN") return false;
      if (!persistBanners(defaultBanners)) return false;
      setBanners(defaultBanners);
      return true;
    },
    [],
  );

  return {
    banners,
    ready,
    createBanner,
    deleteBanner,
    restoreDefaultBanners,
  };
}
