"use client";

import { useEffect, useState, type FormEvent } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { apiFetch } from "@/lib/api";
import type {
  ApiAdminMerk,
  ApiAdminPengguna,
  ApiPengguna,
  ApiPeran,
} from "@/lib/api-types";
import { useAuth } from "@/components/auth-provider";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  PageTitle,
  Select,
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
  const [halaman, setHalaman] = useState(1);
  const [totalHalaman, setTotalHalaman] = useState(1);
  const [perHalaman, setPerHalaman] = useState(20);
  const [cari, setCari] = useState("");
  const [peran, setPeran] = useState("");
  const [refresh, setRefresh] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [noticeTone, setNoticeTone] = useState<"info" | "error">("info");
  const [busyId, setBusyId] = useState<string | null>(null);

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
          const data = await apiFetch<ApiAdminPengguna>(
            `/api/admin/pengguna?${params.toString()}`,
          );
          if (!active) return;
          setUsers(data.pengguna ?? []);
          setTotal(data.total);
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
  }, [cari, peran, halaman, refresh]);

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

  function actionButtons(user: ApiPengguna) {
    const self = account?.id === user.id;
    const busy = busyId === user.id;
    return (
      <div className="flex flex-wrap gap-2">
        {user.role === "BUYER" ? (
          <Button
            variant="secondary"
            loading={busy}
            disabled={busy}
            onClick={() => void changeRole(user, "SELLER")}
          >
            Jadikan Penjual
          </Button>
        ) : null}
        {user.role === "SELLER" ? (
          <Button
            variant="secondary"
            loading={busy}
            disabled={busy}
            onClick={() => void changeRole(user, "BUYER")}
          >
            Jadikan Pembeli
          </Button>
        ) : null}
        {user.role !== "ADMIN" && !self ? (
          <Button
            variant={user.isActive ? "danger" : "secondary"}
            loading={busy}
            disabled={busy}
            onClick={() => void toggleActive(user)}
          >
            {user.isActive ? "Nonaktifkan" : "Aktifkan"}
          </Button>
        ) : (
          <span className="text-xs text-brand-400">
            {self ? "Akun Admin saat ini" : "Peran Admin tidak diubah"}
          </span>
        )}
      </div>
    );
  }

  return (
    <>
      <PageTitle
        title="Kelola Pengguna"
        description="Perbarui peran Seller atau status akun pengguna."
      />
      <p className="mb-4 rounded-lg bg-brand-50 px-4 py-2 text-xs text-brand-400">
        Akun Admin yang sedang digunakan tidak dapat mengubah perannya sendiri.
        Total {total} akun.
      </p>
      <Card className="mb-4">
        <div className="grid gap-3 sm:grid-cols-[1fr_200px]">
          <Input
            label="Cari nama atau email"
            value={cari}
            onChange={(event) => {
              setCari(event.target.value);
              setHalaman(1);
            }}
            placeholder="Kata kunci"
          />
          <Select
            label="Filter peran"
            value={peran}
            onChange={(event) => {
              setPeran(event.target.value);
              setHalaman(1);
            }}
          >
            <option value="">Semua peran</option>
            <option value="BUYER">Pembeli</option>
            <option value="SELLER">Penjual</option>
            <option value="ADMIN">Admin</option>
          </Select>
        </div>
      </Card>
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
          <div className="hidden overflow-x-auto rounded-2xl border border-silver bg-white md:block">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="bg-brand-50 text-brand-600">
                <tr>
                  <th className="p-4">Pengguna</th>
                  <th className="p-4">Email</th>
                  <th className="p-4">Peran</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Tindakan</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id} className="border-t border-silver">
                    <td className="p-4 font-semibold text-brand-600">
                      {user.nama}
                    </td>
                    <td className="p-4 text-brand-400">{user.email}</td>
                    <td className="p-4">
                      <Badge>{roleLabel[user.role]}</Badge>
                    </td>
                    <td className="p-4">
                      <Badge tone={user.isActive ? "green" : "red"}>
                        {user.isActive ? "Aktif" : "Nonaktif"}
                      </Badge>
                    </td>
                    <td className="p-4">{actionButtons(user)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="grid gap-3 md:hidden">
            {users.map((user) => (
              <Card key={user.id}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-semibold text-brand-600">
                      {user.nama}
                    </h2>
                    <p className="break-all text-sm text-brand-400">
                      {user.email}
                    </p>
                  </div>
                  <Badge>{roleLabel[user.role]}</Badge>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <Badge tone={user.isActive ? "green" : "red"}>
                    {user.isActive ? "Aktif" : "Nonaktif"}
                  </Badge>
                  {actionButtons(user)}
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
          title="Belum ada akun pengguna."
          description="Akun yang terdaftar akan tampil di daftar ini."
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

export function BrandsAdminPage() {
  const [items, setItems] = useState<ApiAdminMerk[]>([]);
  const [newName, setNewName] = useState("");
  const [editId, setEditId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [noticeTone, setNoticeTone] = useState<"info" | "error">("info");
  const [busy, setBusy] = useState(false);
  const [halaman, setHalaman] = useState(1);
  const totalHalaman = Math.max(1, Math.ceil(items.length / MERK_PER_HALAMAN));
  const halamanAktif = Math.min(halaman, totalHalaman);
  const mulai = (halamanAktif - 1) * MERK_PER_HALAMAN;
  const itemTampil = items.slice(mulai, mulai + MERK_PER_HALAMAN);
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
      />
      <Card className="mb-5">
        <form
          className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end"
          onSubmit={(e) => void add(e)}
        >
          <Input
            label="Nama merk baru"
            className="!min-h-10 !rounded"
            value={newName}
            onChange={(event) => setNewName(event.target.value)}
            minLength={2}
            maxLength={60}
            required
            placeholder="Masukkan nama merk"
          />
          <Button
            type="submit"
            className="!min-h-10 !py-1.5"
            loading={busy}
            disabled={busy}
          >
            Tambah Merk
          </Button>
        </form>
      </Card>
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
      ) : items.length ? (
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
                {Math.min(items.length, mulai + MERK_PER_HALAMAN)} dari{" "}
                {items.length} merk
              </p>
            </nav>
          ) : null}
        </>
      ) : (
        <EmptyState
          title="Belum ada merk."
          description="Tambahkan merk untuk pilihan pada iklan mobil."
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
