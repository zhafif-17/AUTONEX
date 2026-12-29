"use client";

import Link from "next/link";
import {
  useEffect,
  useState,
  type FormEvent,
  type MouseEvent as ReactMouseEvent,
} from "react";
import {
  ArrowLeftRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Loader2,
  MoreHorizontal,
  Power,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import {
  formatTanggal,
  formatWaktu,
  type ApiAdminMerk,
  type ApiAdminNewsletter,
  type ApiAdminNewsletterItem,
  type ApiAdminPengguna,
  type ApiPengguna,
  type ApiPeran,
} from "@/lib/api-types";
import { useAuth } from "@/components/auth-provider";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  PageTitle,
} from "@/components/ui";

const roleLabel: Record<ApiPeran, string> = {
  BUYER: "Pembeli",
  SELLER: "Penjual",
  ADMIN: "Admin",
};

const MERK_PER_HALAMAN = 10;

function pageWindow(current: number, total: number): Array<number | "gap"> {
  if (total <= 7) {
    return Array.from({ length: total }, (_, index) => index + 1);
  }
  const pages: Array<number | "gap"> = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  if (start > 2) pages.push("gap");
  for (let page = start; page <= end; page += 1) pages.push(page);
  if (end < total - 1) pages.push("gap");
  pages.push(total);
  return pages;
}

export function UsersAdminPage() {
  const { account } = useAuth();
  const [users, setUsers] = useState<ApiPengguna[]>([]);
  const [total, setTotal] = useState(0);
  const [loadedAt, setLoadedAt] = useState<number | null>(null);
  const [halaman, setHalaman] = useState(1);
  const [totalHalaman, setTotalHalaman] = useState(1);
  const [perHalaman, setPerHalaman] = useState(20);
  const [cari, setCari] = useState("");
  const [peran, setPeran] = useState("");
  const [tidakAktif, setTidakAktif] = useState("");
  const [refresh, setRefresh] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [noticeTone, setNoticeTone] = useState<"info" | "error">("info");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [openMenu, setOpenMenu] = useState<{
    user: ApiPengguna;
    top?: number;
    bottom?: number;
    right: number;
  } | null>(null);

  useEffect(() => {
    if (!openMenu) return;
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (
        target instanceof Element &&
        target.closest("[data-user-action-menu]")
      ) {
        return;
      }
      setOpenMenu(null);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenMenu(null);
    };
    const handleClose = () => setOpenMenu(null);

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("scroll", handleClose, true);
    window.addEventListener("resize", handleClose);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("scroll", handleClose, true);
      window.removeEventListener("resize", handleClose);
    };
  }, [openMenu]);

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(() => {
      async function loadUsers() {
        setLoading(true);
        setError("");
        try {
          const params = new URLSearchParams({
            halaman: String(halaman),
            perHalaman: "20",
          });
          if (cari.trim()) params.set("cari", cari.trim());
          if (peran) params.set("peran", peran);
          if (tidakAktif) params.set("tidakAktif", tidakAktif);
          const data = await apiFetch<ApiAdminPengguna>(
            `/api/admin/pengguna?${params.toString()}`,
          );
          if (!active) return;
          setUsers(data.pengguna ?? []);
          setTotal(data.total ?? 0);
          setLoadedAt(Date.now());
          setHalaman(data.halaman);
          setTotalHalaman(data.totalHalaman);
          setPerHalaman(data.perHalaman);
        } catch (caught) {
          if (!active) return;
          setError(
            caught instanceof Error
              ? caught.message
              : "Gagal memuat daftar pengguna.",
          );
        } finally {
          if (active) setLoading(false);
        }
      }
      void loadUsers();
    }, 250);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [cari, peran, tidakAktif, halaman, refresh]);

  async function changeRole(user: ApiPengguna, nextRole: "BUYER" | "SELLER") {
    setBusyId(user.id);
    setNotice("");
    try {
      const data = await apiFetch<{ pengguna: ApiPengguna }>(
        `/api/admin/pengguna/${encodeURIComponent(user.id)}/peran`,
        { method: "PATCH", body: JSON.stringify({ peran: nextRole }) },
      );
      setUsers((rows) =>
        rows.map((row) => (row.id === user.id ? data.pengguna : row)),
      );
      setNoticeTone("info");
      setNotice(`Peran ${user.nama} diubah menjadi ${roleLabel[nextRole]}.`);
    } catch (caught) {
      setNoticeTone("error");
      setNotice(
        caught instanceof Error ? caught.message : "Gagal mengubah peran.",
      );
    } finally {
      setBusyId(null);
    }
  }

  async function toggleActive(user: ApiPengguna) {
    setBusyId(user.id);
    setNotice("");
    try {
      const data = await apiFetch<{ pengguna: ApiPengguna }>(
        `/api/admin/pengguna/${encodeURIComponent(user.id)}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({ isActive: !user.isActive }),
        },
      );
      setUsers((rows) =>
        rows.map((row) => (row.id === user.id ? data.pengguna : row)),
      );
      setNoticeTone("info");
      setNotice(
        `Akun ${user.nama} ${data.pengguna.isActive ? "diaktifkan" : "dinonaktifkan"}.`,
      );
    } catch (caught) {
      setNoticeTone("error");
      setNotice(
        caught instanceof Error ? caught.message : "Gagal mengubah status.",
      );
    } finally {
      setBusyId(null);
    }
  }

  async function removeUser(user: ApiPengguna) {
    if (
      !window.confirm(
        `Hapus permanen akun ${user.nama} (${user.email})? Semua iklan, penawaran, dan percakapan terkait akan ikut dihapus.`,
      )
    ) {
      return;
    }
    setBusyId(user.id);
    setNotice("");
    try {
      await apiFetch(`/api/admin/pengguna/${encodeURIComponent(user.id)}`, {
        method: "DELETE",
      });
      setNoticeTone("info");
      setNotice(`Akun ${user.nama} (${user.email}) dihapus.`);
      if (users.length === 1 && halaman > 1) {
        setHalaman((value) => Math.max(1, value - 1));
      } else {
        setRefresh((value) => value + 1);
      }
    } catch (caught) {
      setNoticeTone("error");
      setNotice(
        caught instanceof Error ? caught.message : "Gagal menghapus pengguna.",
      );
    } finally {
      setBusyId(null);
    }
  }

  function getLastActiveParts(value?: string): {
    tanggal: string;
    keterangan: string;
    hari: number;
  } {
    if (!value) return { tanggal: "-", keterangan: "", hari: 0 };
    const tanggal = formatTanggal(value) || "-";
    if (loadedAt === null) return { tanggal, keterangan: "", hari: 0 };
    const time = new Date(value).getTime();
    if (Number.isNaN(time)) return { tanggal, keterangan: "", hari: 0 };
    const hari = Math.max(0, Math.floor((loadedAt - time) / 86_400_000));
    const keterangan = hari === 0 ? "Hari ini" : `${hari} hari lalu`;
    return { tanggal, keterangan, hari };
  }

  function toggleActionMenu(
    user: ApiPengguna,
    event: ReactMouseEvent<HTMLButtonElement>,
  ) {
    if (openMenu?.user.id === user.id) {
      setOpenMenu(null);
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    const menuHeight = 160;
    const openUp = rect.bottom + menuHeight > window.innerHeight;
    setOpenMenu({
      user,
      right: Math.max(12, window.innerWidth - rect.right),
      ...(openUp
        ? { bottom: window.innerHeight - rect.top + 6 }
        : { top: rect.bottom + 6 }),
    });
  }

  function actionMenu(user: ApiPengguna) {
    const self = account?.id === user.id;
    const busy = busyId === user.id;
    if (user.role === "ADMIN" || self) {
      return (
        <span className="text-xs text-brand-400">
          {self ? "Akun Admin saat ini" : "Peran Admin tidak diubah"}
        </span>
      );
    }
    const isOpen = openMenu?.user.id === user.id;
    return (
      <button
        type="button"
        data-user-action-menu
        disabled={busy}
        aria-label={`Tindakan untuk ${user.nama}`}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={(event) => toggleActionMenu(user, event)}
        className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-500 disabled:cursor-not-allowed disabled:opacity-50 ${
          isOpen
            ? "border-brand-600 bg-brand-50 text-brand-600"
            : "border-silver bg-white text-brand-600 hover:border-brand-300 hover:bg-brand-50"
        }`}
      >
        {busy ? (
          <Loader2 size={16} className="animate-spin" aria-hidden="true" />
        ) : (
          <MoreHorizontal size={16} aria-hidden="true" />
        )}
      </button>
    );
  }

  const hasFilter = Boolean(cari.trim() || peran || tidakAktif);

  function resetFilters() {
    setCari("");
    setPeran("");
    setTidakAktif("");
    setHalaman(1);
  }

  return (
    <>
      <PageTitle
        title="Kelola Pengguna"
        description="Perbarui peran, status akun, atau hapus pengguna yang sudah lama tidak aktif."
        className="mb-4"
      />
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="relative min-w-0 flex-1 basis-full sm:basis-0">
          <label className="sr-only" htmlFor="admin-cari-pengguna">
            Cari nama atau email
          </label>
          <input
            id="admin-cari-pengguna"
            type="text"
            value={cari}
            onChange={(event) => {
              setCari(event.target.value);
              setHalaman(1);
            }}
            placeholder="Cari nama atau email…"
            className="min-h-11 w-full rounded-lg border border-silver bg-white px-3 pr-10 text-sm text-brand-900 placeholder:text-brand-300 focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-100"
          />
          <Search
            size={16}
            aria-hidden="true"
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-brand-400"
          />
        </div>
        <div className="relative min-w-0 flex-1 sm:flex-none">
          <select
            value={peran}
            onChange={(event) => {
              setPeran(event.target.value);
              setHalaman(1);
            }}
            aria-label="Filter peran"
            className="min-h-11 w-full appearance-none rounded-lg border border-silver bg-white pl-3 pr-10 text-sm text-brand-600 focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-100"
          >
            <option value="">Semua peran</option>
            <option value="BUYER">Pembeli</option>
            <option value="SELLER">Penjual</option>
            <option value="ADMIN">Admin</option>
          </select>
          <ChevronDown
            size={16}
            aria-hidden="true"
            className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-brand-400"
          />
        </div>
        <div className="relative min-w-0 flex-1 sm:flex-none">
          <select
            value={tidakAktif}
            onChange={(event) => {
              setTidakAktif(event.target.value);
              setHalaman(1);
            }}
            aria-label="Filter tidak aktif"
            className="min-h-11 w-full appearance-none rounded-lg border border-silver bg-white pl-3 pr-10 text-sm text-brand-600 focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-100"
          >
            <option value="">Semua aktivitas</option>
            <option value="30-60">Tidak aktif 30–60 hari</option>
            <option value="30">Tidak aktif ≥ 30 hari</option>
            <option value="60">Tidak aktif ≥ 60 hari</option>
          </select>
          <ChevronDown
            size={16}
            aria-hidden="true"
            className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-brand-400"
          />
        </div>
        {hasFilter ? (
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex min-h-11 items-center gap-1 rounded-lg border border-silver bg-white px-3 text-sm font-semibold text-brand-600 transition-colors hover:bg-brand-50"
          >
            <X size={16} aria-hidden="true" />
            Hapus filter
          </button>
        ) : null}
      </div>
      {loading ? (
        <Card>
          <div className="h-5 w-2/3 animate-pulse rounded bg-brand-100" />
          <div className="mt-3 h-5 w-1/2 animate-pulse rounded bg-brand-100" />
        </Card>
      ) : error ? (
        <Card>
          <p className="text-sm text-amber-800">{error}</p>
          <Button
            variant="secondary"
            className="mt-3"
            onClick={() => setRefresh((value) => value + 1)}
          >
            Muat ulang
          </Button>
        </Card>
      ) : users.length ? (
        <>
          <div className="hidden overflow-x-auto rounded-2xl border border-silver bg-white shadow-card md:block">
            <table className="w-full min-w-[760px] table-fixed text-left text-sm">
              <colgroup>
                <col className="w-[34%]" />
                <col className="w-[14%]" />
                <col className="w-[14%]" />
                <col className="w-[18%]" />
                <col className="w-[20%]" />
              </colgroup>
              <thead className="border-b border-silver bg-brand-50 text-xs font-semibold uppercase tracking-wide text-brand-500">
                <tr>
                  <th className="py-3.5 pl-6 pr-4">Pengguna</th>
                  <th className="px-3 py-3.5 text-center">Peran</th>
                  <th className="px-3 py-3.5 text-center">Status</th>
                  <th className="px-3 py-3.5 text-center">Terakhir Aktif</th>
                  <th className="py-3.5 pl-3 pr-6 text-center">Tindakan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-silver [&>tr>td]:align-middle">
                {users.map((user) => {
                  const lastActive = getLastActiveParts(
                    user.terakhirAktifAt ?? user.createdAt,
                  );
                  return (
                    <tr key={user.id} className="hover:bg-brand-50/40">
                      <td className="py-3.5 pl-6 pr-4">
                        <p
                          title={user.nama}
                          className="truncate font-semibold text-brand-600"
                        >
                          {user.nama}
                        </p>
                        <p
                          title={user.email}
                          className="truncate text-xs text-brand-400"
                        >
                          {user.email}
                        </p>
                      </td>
                      <td className="px-3 py-3.5 text-center">
                        <Badge>{roleLabel[user.role]}</Badge>
                      </td>
                      <td className="px-3 py-3.5 text-center">
                        <Badge tone={user.isActive ? "green" : "red"}>
                          {user.isActive ? "Aktif" : "Nonaktif"}
                        </Badge>
                      </td>
                      <td className="px-3 py-3.5 text-center">
                        <p className="font-medium text-brand-600">
                          {lastActive.tanggal}
                        </p>
                        {lastActive.keterangan ? (
                          <p
                            className={`text-xs ${
                              lastActive.hari >= 30
                                ? "font-medium text-amber-700"
                                : "text-brand-400"
                            }`}
                          >
                            {lastActive.keterangan}
                          </p>
                        ) : null}
                      </td>
                      <td className="py-3.5 pl-3 pr-6 text-center">
                        {actionMenu(user)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="grid gap-3 md:hidden">
            {users.map((user) => {
              const lastActive = getLastActiveParts(
                user.terakhirAktifAt ?? user.createdAt,
              );
              return (
                <Card key={user.id}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="font-semibold text-brand-600">
                        {user.nama}
                      </h2>
                      <p className="break-all text-sm text-brand-400">
                        {user.email}
                      </p>
                      <p className="mt-1 text-xs text-brand-400">
                        Terakhir aktif: {lastActive.tanggal}
                        {lastActive.keterangan
                          ? ` (${lastActive.keterangan})`
                          : ""}
                      </p>
                    </div>
                    <Badge>{roleLabel[user.role]}</Badge>
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-2">
                    <Badge tone={user.isActive ? "green" : "red"}>
                      {user.isActive ? "Aktif" : "Nonaktif"}
                    </Badge>
                    {actionMenu(user)}
                  </div>
                </Card>
              );
            })}
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-brand-400">
              Menampilkan {users.length} dari {total} pengguna · Halaman{" "}
              {halaman} dari {totalHalaman} ({perHalaman} per halaman)
            </p>
            <div className="flex gap-2">
              <Button
                variant="secondary"
                disabled={halaman <= 1 || loading}
                onClick={() => setHalaman((value) => Math.max(1, value - 1))}
              >
                Sebelumnya
              </Button>
              <Button
                variant="secondary"
                disabled={halaman >= totalHalaman || loading}
                onClick={() =>
                  setHalaman((value) => Math.min(totalHalaman, value + 1))
                }
              >
                Berikutnya
              </Button>
            </div>
          </div>
        </>
      ) : (
        <EmptyState
          title={
            hasFilter
              ? "Tidak ada pengguna yang cocok dengan filter."
              : "Belum ada akun pengguna."
          }
          description={
            hasFilter
              ? "Coba ubah kata kunci, filter peran, atau rentang tidak aktif."
              : "Akun yang terdaftar akan tampil di daftar ini."
          }
        />
      )}
      {notice ? (
        <p
          role="status"
          className={`mt-4 rounded-lg p-3 text-sm ${
            noticeTone === "error"
              ? "bg-amber-50 text-amber-800"
              : "bg-accent-50 text-accent-800"
          }`}
        >
          {notice}
        </p>
      ) : null}
      {openMenu ? (
        <div
          role="menu"
          data-user-action-menu
          style={{
            top: openMenu.top,
            bottom: openMenu.bottom,
            right: openMenu.right,
          }}
          className="fixed z-50 w-48 rounded-xl border border-silver bg-white p-1.5 shadow-card"
        >
          {openMenu.user.role === "BUYER" || openMenu.user.role === "SELLER" ? (
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                const target = openMenu.user;
                const nextRole = target.role === "BUYER" ? "SELLER" : "BUYER";
                setOpenMenu(null);
                void changeRole(target, nextRole);
              }}
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-semibold text-brand-600 transition-colors hover:bg-brand-50"
            >
              <ArrowLeftRight size={14} aria-hidden="true" />
              {openMenu.user.role === "BUYER"
                ? "Jadikan Penjual"
                : "Jadikan Pembeli"}
            </button>
          ) : null}
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              const target = openMenu.user;
              setOpenMenu(null);
              void toggleActive(target);
            }}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-semibold text-brand-600 transition-colors hover:bg-brand-50"
          >
            <Power size={14} aria-hidden="true" />
            {openMenu.user.isActive ? "Nonaktifkan" : "Aktifkan"}
          </button>
          <div className="my-1 border-t border-silver/70" />
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              const target = openMenu.user;
              setOpenMenu(null);
              void removeUser(target);
            }}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-semibold text-red-700 transition-colors hover:bg-red-50"
          >
            <Trash2 size={14} aria-hidden="true" />
            Hapus akun
          </button>
        </div>
      ) : null}
    </>
  );
}

export function BrandsAdminPage() {
  const [items, setItems] = useState<ApiAdminMerk[]>([]);
  const [newName, setNewName] = useState("");
  const [cari, setCari] = useState("");
  const [filterPakai, setFilterPakai] = useState<"" | "dipakai" | "belum">("");
  const [editId, setEditId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [noticeTone, setNoticeTone] = useState<"info" | "error">("info");
  const [busy, setBusy] = useState(false);
  const [halaman, setHalaman] = useState(1);

  const query = cari.trim().toLowerCase();
  const filteredItems = items.filter((item) => {
    if (
      query &&
      !item.nama.toLowerCase().includes(query) &&
      !item.slug.toLowerCase().includes(query)
    ) {
      return false;
    }
    if (filterPakai === "dipakai" && item.jumlahMobil <= 0) return false;
    if (filterPakai === "belum" && item.jumlahMobil > 0) return false;
    return true;
  });
  const hasFilter = Boolean(query || filterPakai);

  const totalHalaman = Math.max(
    1,
    Math.ceil(filteredItems.length / MERK_PER_HALAMAN),
  );
  const halamanAktif = Math.min(halaman, totalHalaman);
  const mulai = (halamanAktif - 1) * MERK_PER_HALAMAN;
  const itemTampil = filteredItems.slice(mulai, mulai + MERK_PER_HALAMAN);
  const tombolDasar =
    "inline-flex min-h-11 items-center gap-1 rounded-full px-3 text-sm font-semibold text-brand-600 transition-colors hover:bg-brand-50 disabled:cursor-not-allowed disabled:text-brand-300 disabled:hover:bg-transparent";

  async function loadBrands() {
    setLoading(true);
    setError("");
    try {
      const data = await apiFetch<{ merk: ApiAdminMerk[] }>("/api/admin/merk");
      setItems(data.merk ?? []);
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : "Gagal memuat master merk.",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    apiFetch<{ merk: ApiAdminMerk[] }>("/api/admin/merk")
      .then((data) => {
        if (active) setItems(data.merk ?? []);
      })
      .catch((caught) => {
        if (!active) return;
        setError(
          caught instanceof Error
            ? caught.message
            : "Gagal memuat master merk.",
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalized = newName.trim();
    if (!normalized) return;
    setBusy(true);
    setNotice("");
    try {
      const data = await apiFetch<{ merk: ApiAdminMerk }>("/api/admin/merk", {
        method: "POST",
        body: JSON.stringify({ nama: normalized }),
      });
      setItems((list) =>
        [...list, data.merk].sort((a, b) => a.nama.localeCompare(b.nama, "id")),
      );
      setNewName("");
      setNoticeTone("info");
      setNotice("Merk baru ditambahkan.");
    } catch (caught) {
      setNoticeTone("error");
      setNotice(
        caught instanceof Error ? caught.message : "Gagal menambah merk.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function save(event: FormEvent<HTMLFormElement>, id: number) {
    event.preventDefault();
    const normalized = editName.trim();
    if (!normalized) return;
    setBusy(true);
    setNotice("");
    try {
      const data = await apiFetch<{ merk: ApiAdminMerk }>(
        `/api/admin/merk/${id}`,
        { method: "PATCH", body: JSON.stringify({ nama: normalized }) },
      );
      setItems((list) =>
        list
          .map((item) => (item.id === id ? data.merk : item))
          .sort((a, b) => a.nama.localeCompare(b.nama, "id")),
      );
      setEditId(null);
      setEditName("");
      setNoticeTone("info");
      setNotice("Nama merk diperbarui.");
    } catch (caught) {
      setNoticeTone("error");
      setNotice(
        caught instanceof Error ? caught.message : "Gagal mengubah merk.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function remove(item: ApiAdminMerk) {
    if (
      !window.confirm(
        `Hapus merk ${item.nama}? Merk yang sudah dipakai iklan tidak dapat dihapus.`,
      )
    ) {
      return;
    }
    setBusy(true);
    setNotice("");
    try {
      await apiFetch(`/api/admin/merk/${item.id}`, { method: "DELETE" });
      setItems((list) => list.filter((row) => row.id !== item.id));
      setNoticeTone("info");
      setNotice(`Merk ${item.nama} dihapus.`);
    } catch (caught) {
      setNoticeTone("error");
      setNotice(
        caught instanceof Error ? caught.message : "Gagal menghapus merk.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageTitle
        title="Master Merk"
        description="Tambah merk baru, ubah nama, atau hapus merk yang belum dipakai."
        className="mb-4"
      />
      <form
        className="mb-3 flex flex-wrap items-center gap-3"
        onSubmit={(e) => void add(e)}
      >
        <div className="min-w-0 flex-1 basis-full sm:basis-0">
          <label className="sr-only" htmlFor="admin-tambah-merk">
            Nama merk baru
          </label>
          <input
            id="admin-tambah-merk"
            type="text"
            value={newName}
            onChange={(event) => setNewName(event.target.value)}
            minLength={2}
            maxLength={60}
            required
            placeholder="Tambah nama merk baru…"
            className="min-h-11 w-full rounded-lg border border-silver bg-white px-3 text-sm text-brand-900 placeholder:text-brand-300 focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-100"
          />
        </div>
        <Button type="submit" loading={busy} disabled={busy}>
          Tambah Merk
        </Button>
      </form>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="relative min-w-0 flex-1 basis-full sm:basis-0">
          <label className="sr-only" htmlFor="admin-cari-merk">
            Cari nama merk
          </label>
          <input
            id="admin-cari-merk"
            type="text"
            value={cari}
            onChange={(event) => {
              setCari(event.target.value);
              setHalaman(1);
            }}
            placeholder="Cari nama merk…"
            className="min-h-11 w-full rounded-lg border border-silver bg-white px-3 pr-10 text-sm text-brand-900 placeholder:text-brand-300 focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-100"
          />
          <Search
            size={16}
            aria-hidden="true"
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-brand-400"
          />
        </div>
        <div className="relative min-w-0 flex-1 sm:flex-none">
          <select
            value={filterPakai}
            onChange={(event) => {
              setFilterPakai(
                event.target.value as "" | "dipakai" | "belum",
              );
              setHalaman(1);
            }}
            aria-label="Filter penggunaan merk"
            className="min-h-11 w-full appearance-none rounded-lg border border-silver bg-white pl-3 pr-10 text-sm text-brand-600 focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-100"
          >
            <option value="">Semua merk</option>
            <option value="dipakai">Dipakai iklan</option>
            <option value="belum">Belum dipakai</option>
          </select>
          <ChevronDown
            size={16}
            aria-hidden="true"
            className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-brand-400"
          />
        </div>
        {hasFilter ? (
          <button
            type="button"
            onClick={() => {
              setCari("");
              setFilterPakai("");
              setHalaman(1);
            }}
            className="inline-flex min-h-11 items-center gap-1 rounded-lg border border-silver bg-white px-3 text-sm font-semibold text-brand-600 transition-colors hover:bg-brand-50"
          >
            <X size={16} aria-hidden="true" />
            Hapus filter
          </button>
        ) : null}
      </div>
      {loading ? (
        <Card>
          <div className="h-5 w-2/3 animate-pulse rounded bg-brand-100" />
          <div className="mt-3 h-5 w-1/2 animate-pulse rounded bg-brand-100" />
        </Card>
      ) : error ? (
        <Card>
          <p className="text-sm text-amber-800">{error}</p>
          <Button
            variant="secondary"
            className="mt-3"
            onClick={() => void loadBrands()}
          >
            Muat ulang
          </Button>
        </Card>
      ) : filteredItems.length ? (
        <>
          <div className="grid gap-3">
            {itemTampil.map((item) => (
              <Card key={item.id} className="!p-4">
                {editId === item.id ? (
                  <form
                    className="grid gap-3 sm:grid-cols-[1fr_auto_auto] sm:items-end"
                    onSubmit={(event) => void save(event, item.id)}
                  >
                    <Input
                      label="Ubah nama merk"
                      value={editName}
                      onChange={(event) => setEditName(event.target.value)}
                      required
                      maxLength={60}
                    />
                    <Button type="submit" loading={busy} disabled={busy}>
                      Simpan
                    </Button>
                    <Button
                      type="button"
                      variant="quiet"
                      onClick={() => {
                        setEditId(null);
                        setEditName("");
                      }}
                    >
                      Batal
                    </Button>
                  </form>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-brand-600">
                        {item.nama}
                      </p>
                      <p className="text-xs text-brand-400">
                        {item.jumlahMobil} mobil · slug {item.slug}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Button
                        variant="secondary"
                        disabled={busy}
                        onClick={() => {
                          setEditId(item.id);
                          setEditName(item.nama);
                        }}
                      >
                        Ubah Nama
                      </Button>
                      <Button
                        variant="danger"
                        disabled={busy || item.jumlahMobil > 0}
                        onClick={() => void remove(item)}
                      >
                        Hapus
                      </Button>
                    </div>
                  </div>
                )}
              </Card>
            ))}
          </div>
          {totalHalaman > 1 ? (
            <nav
              aria-label="Navigasi halaman master merk"
              className="mt-6 flex flex-col items-center justify-between gap-3 rounded-2xl border border-silver bg-white px-4 py-3 sm:flex-row"
            >
              <div className="flex flex-wrap items-center justify-center gap-1">
                <button
                  type="button"
                  onClick={() => setHalaman(Math.max(1, halamanAktif - 1))}
                  disabled={halamanAktif === 1}
                  className={tombolDasar}
                >
                  <ChevronLeft size={16} aria-hidden="true" />
                  Sebelumnya
                </button>
                <ul className="flex flex-wrap items-center justify-center gap-1">
                  {pageWindow(halamanAktif, totalHalaman).map((item, index) =>
                    item === "gap" ? (
                      <li
                        key={`gap-${index}`}
                        aria-hidden="true"
                        className="px-1 text-sm text-brand-400"
                      >
                        …
                      </li>
                    ) : (
                      <li key={item}>
                        <button
                          type="button"
                          onClick={() => setHalaman(item)}
                          aria-label={`Halaman ${item}`}
                          aria-current={
                            item === halamanAktif ? "page" : undefined
                          }
                          className={`inline-flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold transition-colors ${
                            item === halamanAktif
                              ? "bg-accent-500 text-white"
                              : "text-brand-600 hover:bg-brand-50"
                          }`}
                        >
                          {item}
                        </button>
                      </li>
                    ),
                  )}
                </ul>
                <button
                  type="button"
                  onClick={() =>
                    setHalaman(Math.min(totalHalaman, halamanAktif + 1))
                  }
                  disabled={halamanAktif === totalHalaman}
                  className={tombolDasar}
                >
                  Berikutnya
                  <ChevronRight size={16} aria-hidden="true" />
                </button>
              </div>
              <p className="text-xs text-brand-400 sm:text-sm">
                Menampilkan {mulai + 1}–
                {Math.min(filteredItems.length, mulai + MERK_PER_HALAMAN)} dari{" "}
                {filteredItems.length} merk
              </p>
            </nav>
          ) : null}
        </>
      ) : (
        <EmptyState
          title={
            hasFilter
              ? "Tidak ada merk yang cocok dengan filter."
              : "Belum ada merk."
          }
          description={
            hasFilter
              ? "Coba ubah kata kunci atau filter penggunaan merk."
              : "Tambahkan merk untuk pilihan pada iklan mobil."
          }
        />
      )}
      {notice ? (
        <p
          role="status"
          className={`mt-4 rounded-lg p-3 text-sm ${
            noticeTone === "error"
              ? "bg-amber-50 text-amber-800"
              : "bg-accent-50 text-accent-800"
          }`}
        >
          {notice}
        </p>
      ) : null}
    </>
  );
}

function escapeCsvCell(value: string): string {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replaceAll('"', '""')}"`;
}

export function NewsletterAdminPage() {
  const { account, ready, homePath } = useAuth();
  const [items, setItems] = useState<ApiAdminNewsletterItem[]>([]);
  const [total, setTotal] = useState(0);
  const [halaman, setHalaman] = useState(1);
  const [totalHalaman, setTotalHalaman] = useState(1);
  const [perHalaman, setPerHalaman] = useState(20);
  const [cari, setCari] = useState("");
  const [refresh, setRefresh] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [noticeTone, setNoticeTone] = useState<"info" | "error">("info");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    if (!ready || account?.role !== "ADMIN") return;
    let active = true;
    const timer = window.setTimeout(() => {
      async function loadSubscribers() {
        setLoading(true);
        setError("");
        try {
          const params = new URLSearchParams({
            halaman: String(halaman),
            perHalaman: "20",
          });
          if (cari.trim()) params.set("cari", cari.trim());
          const data = await apiFetch<ApiAdminNewsletter>(
            `/api/admin/newsletter?${params.toString()}`,
          );
          if (!active) return;
          setItems(data.newsletter ?? []);
          setTotal(data.total);
          setHalaman(data.halaman);
          setTotalHalaman(data.totalHalaman);
          setPerHalaman(data.perHalaman);
        } catch (caught) {
          if (!active) return;
          setError(
            caught instanceof Error
              ? caught.message
              : "Gagal memuat daftar newsletter.",
          );
        } finally {
          if (active) setLoading(false);
        }
      }
      void loadSubscribers();
    }, 250);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [ready, account?.role, cari, halaman, refresh]);

  async function remove(item: ApiAdminNewsletterItem) {
    if (!window.confirm(`Hapus ${item.email} dari daftar newsletter?`)) {
      return;
    }
    setBusyId(item.id);
    setNotice("");
    try {
      await apiFetch(`/api/admin/newsletter/${encodeURIComponent(item.id)}`, {
        method: "DELETE",
      });
      setNoticeTone("info");
      setNotice(`${item.email} dihapus dari daftar newsletter.`);
      if (items.length === 1 && halaman > 1) {
        setHalaman((value) => Math.max(1, value - 1));
      } else {
        setRefresh((value) => value + 1);
      }
    } catch (caught) {
      setNoticeTone("error");
      setNotice(
        caught instanceof Error
          ? caught.message
          : "Gagal menghapus pelanggan newsletter.",
      );
    } finally {
      setBusyId(null);
    }
  }

  async function exportCsv() {
    if (exporting) return;
    setExporting(true);
    setNotice("");
    try {
      const allRows: ApiAdminNewsletterItem[] = [];
      let page = 1;
      let pages = 1;
      do {
        const params = new URLSearchParams({
          halaman: String(page),
          perHalaman: "100",
        });
        if (cari.trim()) params.set("cari", cari.trim());
        const data = await apiFetch<ApiAdminNewsletter>(
          `/api/admin/newsletter?${params.toString()}`,
        );
        allRows.push(...(data.newsletter ?? []));
        pages = data.totalHalaman;
        page += 1;
      } while (page <= pages);

      const lines = [
        "email,tanggal_daftar",
        ...allRows.map(
          (row) =>
            `${escapeCsvCell(row.email)},${escapeCsvCell(row.createdAt)}`,
        ),
      ];
      const blob = new Blob([lines.join("\n")], {
        type: "text/csv;charset=utf-8",
      });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `newsletter-autonex-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
      setNoticeTone("info");
      setNotice(`${allRows.length} email newsletter berhasil diunduh.`);
    } catch (caught) {
      setNoticeTone("error");
      setNotice(
        caught instanceof Error
          ? caught.message
          : "Gagal mengunduh daftar newsletter.",
      );
    } finally {
      setExporting(false);
    }
  }

  if (!ready) {
    return (
      <>
        <PageTitle
          title="Kelola Newsletter"
          description="Pantau dan unduh daftar email pelanggan newsletter AUTONEX."
          className="mb-4"
        />
        <Card>
          <div className="h-5 w-2/3 animate-pulse rounded bg-brand-100" />
          <div className="mt-3 h-5 w-1/2 animate-pulse rounded bg-brand-100" />
        </Card>
      </>
    );
  }

  if (!account) {
    return (
      <>
        <PageTitle
          title="Kelola Newsletter"
          description="Pantau dan unduh daftar email pelanggan newsletter AUTONEX."
          className="mb-4"
        />
        <Card>
          <h2 className="text-lg font-bold text-brand-600">
            Masuk sebagai admin
          </h2>
          <p className="mt-2 text-sm text-brand-400">
            Halaman ini hanya dapat diakses oleh akun dengan peran Admin.
          </p>
          <Link
            href="/masuk"
            className="mt-4 inline-flex min-h-11 items-center justify-center rounded-lg bg-accent-500 px-4 text-sm font-semibold text-white hover:bg-accent-600"
          >
            Login/daftar
          </Link>
        </Card>
      </>
    );
  }

  if (account.role !== "ADMIN") {
    return (
      <>
        <PageTitle
          title="Kelola Newsletter"
          description="Pantau dan unduh daftar email pelanggan newsletter AUTONEX."
          className="mb-4"
        />
        <Card>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-bold text-brand-600">Akses terbatas</h2>
            <Badge tone="amber">{roleLabel[account.role]}</Badge>
          </div>
          <p className="mt-2 text-sm text-brand-400">
            Daftar pelanggan newsletter hanya dapat dibuka oleh akun Admin.
          </p>
          <Link
            href={homePath}
            className="mt-4 inline-flex min-h-11 items-center justify-center rounded-lg border border-silver px-4 text-sm font-semibold text-brand-600 hover:bg-brand-50"
          >
            Kembali ke beranda akun
          </Link>
        </Card>
      </>
    );
  }

  return (
    <>
      <PageTitle
        title="Kelola Newsletter"
        description="Pantau, cari, unduh, atau hapus daftar email pelanggan newsletter dari footer situs."
        className="mb-4"
      />
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="relative min-w-0 flex-1 basis-full sm:basis-0">
          <label className="sr-only" htmlFor="admin-cari-newsletter">
            Cari email pelanggan
          </label>
          <input
            id="admin-cari-newsletter"
            type="text"
            value={cari}
            onChange={(event) => {
              setCari(event.target.value);
              setHalaman(1);
            }}
            placeholder="Cari email pelanggan…"
            className="min-h-11 w-full rounded-lg border border-silver bg-white px-3 pr-10 text-sm text-brand-900 placeholder:text-brand-300 focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-100"
          />
          <Search
            size={16}
            aria-hidden="true"
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-brand-400"
          />
        </div>
        {cari.trim() ? (
          <button
            type="button"
            onClick={() => {
              setCari("");
              setHalaman(1);
            }}
            className="inline-flex min-h-11 items-center gap-1 rounded-lg border border-silver bg-white px-3 text-sm font-semibold text-brand-600 transition-colors hover:bg-brand-50"
          >
            <X size={16} aria-hidden="true" />
            Hapus filter
          </button>
        ) : null}
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="blue">{total} pelanggan</Badge>
          <Button
            variant="secondary"
            loading={exporting}
            disabled={exporting || total === 0}
            onClick={() => void exportCsv()}
          >
            <Download size={16} aria-hidden="true" />
            Unduh CSV
          </Button>
        </div>
      </div>
      {loading ? (
        <Card>
          <div className="h-5 w-2/3 animate-pulse rounded bg-brand-100" />
          <div className="mt-3 h-5 w-1/2 animate-pulse rounded bg-brand-100" />
        </Card>
      ) : error ? (
        <Card>
          <p className="text-sm text-amber-800">{error}</p>
          <Button
            variant="secondary"
            className="mt-3"
            onClick={() => setRefresh((value) => value + 1)}
          >
            Muat ulang
          </Button>
        </Card>
      ) : items.length ? (
        <>
          <div className="hidden overflow-x-auto rounded-2xl border border-silver bg-white md:block">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="bg-brand-50 text-brand-600">
                <tr>
                  <th className="p-4">Email</th>
                  <th className="p-4">Tanggal Daftar</th>
                  <th className="p-4 text-right">Tindakan</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id} className="border-t border-silver">
                    <td className="p-4 font-semibold text-brand-600">
                      {item.email}
                    </td>
                    <td className="p-4 text-brand-400">
                      {formatWaktu(item.createdAt)}
                    </td>
                    <td className="p-4 text-right">
                      <Button
                        variant="danger"
                        loading={busyId === item.id}
                        disabled={busyId === item.id}
                        onClick={() => void remove(item)}
                      >
                        <Trash2 size={15} aria-hidden="true" />
                        Hapus
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="grid gap-3 md:hidden">
            {items.map((item) => (
              <Card key={item.id}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="break-all font-semibold text-brand-600">
                      {item.email}
                    </p>
                    <p className="mt-1 text-xs text-brand-400">
                      Terdaftar {formatWaktu(item.createdAt)}
                    </p>
                  </div>
                  <Button
                    variant="danger"
                    loading={busyId === item.id}
                    disabled={busyId === item.id}
                    onClick={() => void remove(item)}
                  >
                    <Trash2 size={15} aria-hidden="true" />
                    Hapus
                  </Button>
                </div>
              </Card>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-brand-400">
              Halaman {halaman} dari {totalHalaman} · {perHalaman} per halaman
            </p>
            <div className="flex gap-2">
              <Button
                variant="secondary"
                disabled={halaman <= 1 || loading}
                onClick={() => setHalaman((value) => Math.max(1, value - 1))}
              >
                Sebelumnya
              </Button>
              <Button
                variant="secondary"
                disabled={halaman >= totalHalaman || loading}
                onClick={() =>
                  setHalaman((value) => Math.min(totalHalaman, value + 1))
                }
              >
                Berikutnya
              </Button>
            </div>
          </div>
        </>
      ) : (
        <EmptyState
          title={
            cari.trim()
              ? "Tidak ada email yang cocok dengan pencarian."
              : "Belum ada pelanggan newsletter."
          }
          description={
            cari.trim()
              ? "Coba ubah kata kunci pencarian email."
              : "Email yang dikirim melalui formulir berlangganan newsletter di footer akan tampil di sini."
          }
        />
      )}
      {notice ? (
        <p
          role="status"
          className={`mt-4 rounded-lg p-3 text-sm ${
            noticeTone === "error"
              ? "bg-amber-50 text-amber-800"
              : "bg-accent-50 text-accent-800"
          }`}
        >
          {notice}
        </p>
      ) : null}
    </>
  );
}
