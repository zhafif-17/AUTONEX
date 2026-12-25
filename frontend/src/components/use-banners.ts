"use client";

import { useCallback, useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import type { ApiBanner } from "@/lib/api-types";

export type BannerInput = {
  gambar: string;
  alt: string;
  tautan?: string | null;
  urutan?: number;
  aktif?: boolean;
};

function sortBanners(list: ApiBanner[]): ApiBanner[] {
  return [...list].sort(
    (left, right) =>
      left.urutan - right.urutan || left.id.localeCompare(right.id),
  );
}

export function useBanners() {
  const [banners, setBanners] = useState<ApiBanner[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const reload = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await apiFetch<{ banner: ApiBanner[] }>("/api/admin/banner");
      setBanners(sortBanners(data.banner ?? []));
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Gagal memuat daftar banner.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    apiFetch<{ banner: ApiBanner[] }>("/api/admin/banner")
      .then((data) => {
        if (active) setBanners(sortBanners(data.banner ?? []));
      })
      .catch((caught) => {
        if (!active) return;
        setError(
          caught instanceof Error
            ? caught.message
            : "Gagal memuat daftar banner.",
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const createBanner = useCallback(async (input: BannerInput) => {
    const data = await apiFetch<{ banner: ApiBanner }>("/api/admin/banner", {
      method: "POST",
      body: JSON.stringify(input),
    });
    setBanners((current) => sortBanners([...current, data.banner]));
    return data.banner;
  }, []);

  const updateBanner = useCallback(
    async (id: string, input: Partial<BannerInput>) => {
      const data = await apiFetch<{ banner: ApiBanner }>(
        `/api/admin/banner/${encodeURIComponent(id)}`,
        { method: "PATCH", body: JSON.stringify(input) },
      );
      setBanners((current) =>
        sortBanners(
          current.map((item) => (item.id === id ? data.banner : item)),
        ),
      );
      return data.banner;
    },
    [],
  );

  const deleteBanner = useCallback(async (id: string) => {
    await apiFetch(`/api/admin/banner/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    setBanners((current) => current.filter((item) => item.id !== id));
  }, []);

  return {
    banners,
    loading,
    error,
    reload,
    createBanner,
    updateBanner,
    deleteBanner,
  };
}
