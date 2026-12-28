"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { io, type Socket } from "socket.io-client";
import { apiFetch, ApiError, apiSocketOrigin } from "@/lib/api";
import { carHref, formatRupiah } from "@/lib/data";
import { showToast } from "@/lib/notify";
import { markConversationRead } from "@/lib/unread-chat";
import type { DemoRole } from "@/lib/demo-accounts";
import {
  formatTanggal,
  formatWaktu,
  mapWishlistToCar,
  type ApiPercakapan,
  type ApiPercakapanDetail,
  type ApiPesan,
  type ApiPenawaranRiwayat,
  type ApiWishlistItem,
} from "@/lib/api-types";
import {
  Badge,
  Button,
  CarArtwork,
  Card,
  EmptyState,
  Input,
  PageTitle,
  UnreadBadge,
} from "@/components/ui";
import { useAuth } from "@/components/auth-provider";

export function WishlistPage() {
  const [items, setItems] = useState<ApiWishlistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState("");

  async function loadWishlist() {
    setLoading(true);
    setError("");
    try {
      const data = await apiFetch<{ wishlist: ApiWishlistItem[] }>(
        "/api/wishlist",
      );
      setItems(data.wishlist ?? []);
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : "Gagal memuat wishlist.",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    apiFetch<{ wishlist: ApiWishlistItem[] }>("/api/wishlist")
      .then((data) => {
        if (active) setItems(data.wishlist ?? []);
      })
      .catch((caught) => {
        if (!active) return;
        setError(
          caught instanceof Error ? caught.message : "Gagal memuat wishlist.",
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function remove(item: ApiWishlistItem) {
    setBusyId(item.mobilId);
    setNotice("");
    try {
      await apiFetch(`/api/wishlist/${encodeURIComponent(item.mobilId)}`, {
        method: "DELETE",
      });
      setItems((current) => current.filter((row) => row.mobilId !== item.mobilId));
      setNotice("Mobil dihapus dari wishlist.");
    } catch (caught) {
      setNotice(
        caught instanceof Error
          ? caught.message
          : "Gagal menghapus wishlist.",
      );
    } finally {
      setBusyId(null);
    }
  }

  return (
    <>
      <PageTitle
        title="Wishlist"
        description="Daftar mobil yang Anda simpan."
      />
      {loading ? (
        <Card>
          <div className="h-5 w-1/2 animate-pulse rounded bg-brand-100" />
          <div className="mt-3 h-5 w-1/3 animate-pulse rounded bg-brand-100" />
        </Card>
      ) : error ? (
        <Card>
          <p className="text-sm text-amber-800">{error}</p>
          <Button
            variant="secondary"
            className="mt-3"
            onClick={() => void loadWishlist()}
          >
            Muat ulang
          </Button>
        </Card>
      ) : items.length ? (
        <>
          {notice ? (
            <p
              role="status"
              className="mb-4 rounded-lg bg-accent-50 p-3 text-sm text-accent-800"
            >
              {notice}
            </p>
          ) : null}
          <div className="grid gap-4 lg:grid-cols-2">
            {items.map((item) => {
              const car = mapWishlistToCar(item);
              return (
                <Card key={item.id} className="!p-0">
                  <CarArtwork
                    name={`${car.brand} ${car.model} ${car.year}`}
                    src={car.image}
                    objectPosition={car.imagePosition}
                    alt={`${car.brand} ${car.model} ${car.year} tampak depan`}
                    className="rounded-t-2xl"
                  />
                  <div className="p-5">
                    <Link
                      className="text-lg font-bold text-brand-600 hover:text-accent-600"
                      href={carHref(car.slug)}
                    >
                      {car.brand} {car.model} {car.year}
                    </Link>
                    <p className="mt-1 text-sm text-brand-400">
                      {car.city} · {car.transmission}
                    </p>
                    <p className="mt-3 font-bold text-brand-900">
                      {formatRupiah(car.price)}
                    </p>
                    {!item.tersedia ? (
                      <p className="mt-2 text-sm text-amber-800">
                        {item.keterangan ?? "Iklan sudah tidak tersedia."}
                      </p>
                    ) : null}
                    <div className="mt-4 flex flex-wrap gap-2">
                      <Link
                        className="inline-flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold text-accent-600 hover:bg-accent-50"
                        href={carHref(car.slug)}
                      >
                        Lihat mobil
                      </Link>
                      <Button
                        variant="secondary"
                        loading={busyId === item.mobilId}
                        disabled={busyId === item.mobilId}
                        onClick={() => void remove(item)}
                      >
                        Hapus dari wishlist
                      </Button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </>
      ) : (
        <EmptyState
          title="Belum ada mobil di wishlist Anda."
          description="Tekan Tambah ke Wishlist pada mobil yang Anda suka."
          href="/mobil"
          action="Lihat Katalog"
        />
      )}
    </>
  );
}

const statusLabel: Record<
  ApiPenawaranRiwayat["status"],
  { label: string; tone: "green" | "amber" | "red" }
> = {
  PENDING: { label: "Pending", tone: "amber" },
  DITERIMA: { label: "Diterima", tone: "green" },
  DITOLAK: { label: "Ditolak", tone: "red" },
};

export function ActivityPage() {
  const [offers, setOffers] = useState<ApiPenawaranRiwayat[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadOffers() {
    setLoading(true);
    setError("");
    try {
      const data = await apiFetch<{ penawaran: ApiPenawaranRiwayat[] }>(
        "/api/penawaran",
      );
      setOffers(data.penawaran ?? []);
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Gagal memuat riwayat penawaran.",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    apiFetch<{ penawaran: ApiPenawaranRiwayat[] }>("/api/penawaran")
      .then((data) => {
        if (active) setOffers(data.penawaran ?? []);
      })
      .catch((caught) => {
        if (!active) return;
        setError(
          caught instanceof Error
            ? caught.message
            : "Gagal memuat riwayat penawaran.",
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <PageTitle
        title="Riwayat Aktivitas"
        description="Penawaran dan percakapan pada akun Anda."
      />
      <Card className="mb-4 !p-3 sm:!p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-bold text-brand-600">Penawaran</h2>
          <button
            type="button"
            className="-my-2 min-h-9 py-1 text-sm font-semibold text-accent-600 hover:text-accent-700"
            onClick={() => void loadOffers()}
          >
            Muat ulang
          </button>
        </div>
        {loading ? (
          <div className="mt-4 space-y-3">
            <div className="h-5 w-2/3 animate-pulse rounded bg-brand-100" />
            <div className="h-5 w-1/2 animate-pulse rounded bg-brand-100" />
          </div>
        ) : error ? (
          <p className="mt-4 text-sm text-amber-800">{error}</p>
        ) : offers.length ? (
          <div className="divide-y divide-silver">
            {offers.map((offer) => {
              const status = statusLabel[offer.status];
              const eligible =
                offer.status === "DITERIMA" &&
                !offer.sudahDiulas &&
                offer.mobil.status === "TERJUAL";
              return (
                <div
                  key={offer.id}
                  className="flex flex-col justify-between gap-2 py-2 sm:flex-row sm:items-center"
                >
                  <div>
                    <Link
                      className="block leading-tight font-semibold text-brand-600 hover:text-accent-600"
                      href={carHref(offer.mobil.slug)}
                    >
                      {offer.mobil.merk.nama} {offer.mobil.model}{" "}
                      {offer.mobil.tahun}
                    </Link>
                    <p className="mt-0.5 text-sm leading-snug text-brand-400">
                      Nominal {formatRupiah(offer.nominal)} ·{" "}
                      {formatTanggal(offer.createdAt)}
                    </p>
                    <p className="mt-0.5 text-xs leading-snug text-brand-400">
                      Harga iklan {formatRupiah(offer.mobil.harga)} · Status
                      mobil {offer.mobil.status.toLowerCase()}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <Badge tone={status.tone}>{status.label}</Badge>
                    {eligible ? (
                      <Link
                        className="inline-flex min-h-11 items-center rounded-lg border border-brand-600 px-4 text-sm font-semibold text-brand-600 hover:bg-brand-50"
                        href={`/akun/ulasan/${offer.id}`}
                      >
                        Beri Ulasan
                      </Link>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <EmptyState
            title="Belum ada penawaran yang diajukan."
            description="Ajukan penawaran dari halaman detail mobil."
            href="/mobil"
            action="Lihat Katalog"
          />
        )}
      </Card>
      <Card className="!p-3 sm:!p-4">
        <h2 className="text-xl font-bold text-brand-600">Percakapan</h2>
        <Link
          href="/chat"
          className="-mt-1 inline-flex items-center py-2 font-semibold text-accent-600 hover:text-accent-700"
        >
          Buka daftar chat
        </Link>
      </Card>
    </>
  );
}

export function ReviewPage({ offerId }: { offerId: string }) {
  const router = useRouter();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [notice, setNotice] = useState("");
  const [noticeTone, setNoticeTone] = useState<"info" | "error">("info");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!rating) {
      setNoticeTone("error");
      setNotice("Pilih rating 1 sampai 5.");
      return;
    }
    if (/[<>]/.test(comment)) {
      setNoticeTone("error");
      setNotice("Teks mengandung karakter yang tidak diizinkan.");
      return;
    }

    setSubmitting(true);
    setNotice("");
    try {
      await apiFetch<{ pesan: string }>("/api/ulasan", {
        method: "POST",
        body: JSON.stringify({
          penawaranId: offerId,
          rating,
          komentar: comment.trim() || undefined,
        }),
      });
      setDone(true);
      setNoticeTone("info");
      setNotice("Ulasan berhasil disimpan. Terima kasih.");
    } catch (caught) {
      setNoticeTone("error");
      setNotice(
        caught instanceof Error ? caught.message : "Gagal menyimpan ulasan.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <PageTitle
        title="Beri Ulasan"
        description={`Penawaran ${offerId}. Ulasan tersedia setelah transaksi memenuhi syarat.`}
      />
      <Card className="max-w-2xl">
        <form className="grid gap-5" onSubmit={(e) => void submit(e)}>
          <fieldset>
            <legend className="text-sm font-semibold text-brand-600">
              Rating
            </legend>
            <div className="mt-2 flex gap-2">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  type="button"
                  key={value}
                  aria-label={`Beri rating ${value}`}
                  aria-pressed={rating === value}
                  disabled={done}
                  className={`min-h-11 min-w-11 rounded-lg border text-sm font-semibold ${rating >= value ? "border-accent-500 bg-accent-50 text-accent-700" : "border-silver bg-white text-brand-400"}`}
                  onClick={() => setRating(value)}
                >
                  {value}
                </button>
              ))}
            </div>
          </fieldset>
          <label
            className="grid gap-1.5 text-sm font-medium text-brand-600"
            htmlFor="review-comment"
          >
            Komentar singkat
            <textarea
              id="review-comment"
              rows={5}
              maxLength={500}
              value={comment}
              disabled={done}
              onChange={(event) => setComment(event.target.value)}
              className="w-full rounded-lg border border-silver bg-white p-3 text-brand-900 focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-100"
              placeholder="Tulis pengalaman transaksi Anda"
            />
          </label>
          <p className="-mt-4 text-right text-xs text-brand-400">
            {comment.length}/500 karakter
          </p>
          <Button
            type="submit"
            disabled={done || submitting}
            loading={submitting}
          >
            Kirim Ulasan
          </Button>
        </form>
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
        {done ? (
          <Button
            variant="secondary"
            className="mt-4"
            onClick={() => router.push("/akun/aktivitas")}
          >
            Kembali ke Aktivitas
          </Button>
        ) : null}
      </Card>
    </>
  );
}

export function BuyerProfilePage() {
  const { account, ready, signIn } = useAuth();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [noticeTone, setNoticeTone] = useState<"info" | "error">("info");

  useEffect(() => {
    if (!ready) return;
    let active = true;

    async function loadProfile() {
      setLoading(true);
      try {
        const data = await apiFetch<{
          user: {
            id: string;
            email: string;
            nama: string;
            nomorTelepon: string | null;
            role: DemoRole;
          };
        }>("/api/profil");
        if (!active) return;
        setName(data.user.nama);
        setPhone(data.user.nomorTelepon ?? "");
        setEmail(data.user.email);
      } catch (error) {
        if (!active) return;
        if (error instanceof ApiError && error.status === 401 && account) {
          setName(account.name);
          setEmail(account.email);
          setNoticeTone("info");
          setNotice(
            "Sesi pratinjau lokal tidak memiliki akses server. Masuk dengan Google untuk menyimpan profil.",
          );
        } else {
          setNoticeTone("error");
          setNotice(
            error instanceof Error
              ? error.message
              : "Gagal memuat profil akun.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadProfile();
    return () => {
      active = false;
    };
  }, [ready, account]);

  async function submitProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedName = name.trim();
    const phoneDigits = phone.replace(/\D/g, "");

    if (trimmedName.length < 3 || trimmedName.length > 100) {
      setNoticeTone("error");
      setNotice("Nama harus berisi 3 sampai 100 karakter.");
      return;
    }
    if (phoneDigits.length < 10 || phoneDigits.length > 15) {
      setNoticeTone("error");
      setNotice("Nomor telepon harus berisi 10 sampai 15 digit.");
      return;
    }

    setSaving(true);
    setNotice("");
    try {
      const data = await apiFetch<{
        user: {
          id: string;
          email: string;
          nama: string;
          nomorTelepon: string | null;
          role: DemoRole;
        };
      }>("/api/profil", {
        method: "PATCH",
        body: JSON.stringify({
          nama: trimmedName,
          nomorTelepon: phoneDigits,
        }),
      });
      setName(data.user.nama);
      setPhone(data.user.nomorTelepon ?? "");
      setEmail(data.user.email);
      signIn(
        {
          id: data.user.id,
          name: data.user.nama,
          email: data.user.email,
          role: data.user.role,
        },
        "api",
      );
      setNoticeTone("info");
      setNotice("Profil berhasil disimpan.");
    } catch (error) {
      setNoticeTone("error");
      setNotice(
        error instanceof Error ? error.message : "Gagal menyimpan profil.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <PageTitle
        title="Profil Saya"
        description="Perbarui nama dan nomor telepon pada akun Anda."
      />
      <Card className="max-w-2xl">
        <form className="grid gap-4" onSubmit={(e) => void submitProfile(e)}>
          <Input
            label="Nama"
            minLength={3}
            maxLength={100}
            required
            disabled={loading || saving}
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder={loading ? "Memuat..." : "Nama lengkap"}
          />
          <Input
            label="Nomor telepon"
            type="tel"
            disabled={loading || saving}
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            placeholder="0812XXXXXXXX"
            hint="Nomor telepon 10 sampai 15 digit angka."
          />
          <Input
            label="Email akun Google"
            type="email"
            value={email}
            readOnly
            placeholder={loading ? "Memuat..." : ""}
          />
          <Button type="submit" disabled={loading || saving}>
            {saving ? "Menyimpan..." : "Simpan Profil"}
          </Button>
        </form>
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
      </Card>
    </>
  );
}

export function ChatListPage() {
  const { account } = useAuth();
  const isSeller = account?.role === "SELLER";
  const [conversations, setConversations] = useState<ApiPercakapan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadConversations() {
    setLoading(true);
    setError("");
    try {
      const data = await apiFetch<{ percakapan: ApiPercakapan[] }>(
        "/api/percakapan",
      );
      setConversations(data.percakapan ?? []);
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : "Gagal memuat percakapan.",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    apiFetch<{ percakapan: ApiPercakapan[] }>("/api/percakapan")
      .then((data) => {
        if (active) setConversations(data.percakapan ?? []);
      })
      .catch((caught) => {
        if (!active) return;
        setError(
          caught instanceof Error
            ? caught.message
            : "Gagal memuat percakapan.",
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <PageTitle
        title="Daftar Chat"
        description={
          isSeller ? "Percakapan dengan pembeli." : "Percakapan dengan penjual."
        }
      />
      <Card>
        {loading ? (
          <div className="space-y-3">
            <div className="h-5 w-2/3 animate-pulse rounded bg-brand-100" />
            <div className="h-5 w-1/2 animate-pulse rounded bg-brand-100" />
          </div>
        ) : error ? (
          <div>
            <p className="text-sm text-amber-800">{error}</p>
            <Button
              variant="secondary"
              className="mt-3"
              onClick={() => void loadConversations()}
            >
              Muat ulang
            </Button>
          </div>
        ) : conversations.length ? (
          <div className="divide-y divide-silver">
            {conversations.map((chat) => (
              <Link
                key={chat.id}
                href={`/chat/${chat.id}`}
                className="flex min-h-16 flex-col justify-center gap-0.5 py-2 hover:bg-brand-50 sm:flex-row sm:items-center sm:justify-between sm:px-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-brand-600">
                      {chat.mobil.merk.nama} {chat.mobil.model}{" "}
                      {chat.mobil.tahun}
                    </p>
                    <UnreadBadge count={chat.belumDibaca} />
                  </div>
                  <p
                    className={`truncate text-sm ${chat.belumDibaca > 0 ? "font-semibold text-brand-600" : "text-brand-400"}`}
                  >
                    {chat.lawanBicara.namaToko ?? chat.lawanBicara.nama} ·{" "}
                    {chat.pesanTerakhir?.isi ?? "Belum ada pesan"}
                  </p>
                </div>
                <span className="shrink-0 text-xs text-brand-400">
                  {chat.pesanTerakhir
                    ? formatWaktu(chat.pesanTerakhir.createdAt)
                    : formatWaktu(chat.createdAt)}
                </span>
              </Link>
            ))}
          </div>
        ) : (
          <EmptyState
            title="Belum ada percakapan."
            description={
              isSeller
                ? "Percakapan dengan pembeli akan tampil di sini."
                : "Percakapan dengan penjual akan tampil di sini."
            }
            href="/mobil"
            action="Lihat Katalog"
          />
        )}
      </Card>
    </>
  );
}

export function ChatRoomPage({ conversationId }: { conversationId: string }) {
  const { account } = useAuth();
  const [conversation, setConversation] = useState<ApiPercakapanDetail | null>(
    null,
  );
  const [messages, setMessages] = useState<ApiPesan[]>([]);
  const [loadedId, setLoadedId] = useState<string | null>(null);
  const [requestError, setRequestError] = useState<{
    conversationId: string;
    message: string;
  } | null>(null);
  const [connected, setConnected] = useState(false);
  const [text, setText] = useState("");
  const [notice, setNotice] = useState("");
  const [sending, setSending] = useState(false);
  const socketRef = useRef<Socket | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const loading =
    loadedId !== conversationId &&
    requestError?.conversationId !== conversationId;
  const error =
    requestError?.conversationId === conversationId
      ? requestError.message
      : "";

  useEffect(() => {
    const element = textareaRef.current;
    if (!element) return;
    element.style.height = "auto";
    element.style.height = `${Math.min(element.scrollHeight, 160)}px`;
  }, [text]);

  useEffect(() => {
    let active = true;
    apiFetch<{ percakapan: ApiPercakapanDetail }>(
      `/api/percakapan/${encodeURIComponent(conversationId)}`,
    )
      .then((data) => {
        if (!active) return;
        setConversation(data.percakapan);
        setMessages(data.percakapan.pesan ?? []);
        setLoadedId(conversationId);
        void markConversationRead(conversationId).catch(() => null);
      })
      .catch((caught) => {
        if (!active) return;
        setRequestError({
          conversationId,
          message:
            caught instanceof Error
              ? caught.message
              : "Gagal memuat percakapan.",
        });
      });
    return () => {
      active = false;
    };
  }, [conversationId]);

  useEffect(() => {
    if (!conversation || !account || loading) return;
    const socket = io(`${apiSocketOrigin()}/chat`, {
      withCredentials: true,
      transports: ["websocket", "polling"],
    });
    socketRef.current = socket;

    socket.on("connect", () => {
      setConnected(true);
      setNotice("");
      socket.emit("gabung", { percakapanId: conversation.id });
    });
    socket.on("disconnect", () => {
      setConnected(false);
    });
    socket.on("connect_error", (caught: Error) => {
      setConnected(false);
      setNotice(caught.message || "Koneksi chat gagal.");
    });
    socket.on("pesan:baru", (pesan: ApiPesan) => {
      setMessages((current) =>
        current.some((item) => item.id === pesan.id)
          ? current
          : [...current, pesan],
      );
      if (pesan.pengirimId !== account.id) {
        void markConversationRead(conversation.id).catch(() => null);
      }
    });

    return () => {
      socket.emit("tinggalkan", { percakapanId: conversation.id });
      socket.disconnect();
      socketRef.current = null;
    };
  }, [conversation, account, loading]);

  function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = text.trim();
    if (!value || value.length > 1000) return;
    const socket = socketRef.current;
    if (!socket || !connected) {
      const message =
        "Koneksi chat belum siap. Tunggu sebentar lalu coba lagi.";
      setNotice(message);
      void showToast("warning", message);
      return;
    }

    setSending(true);
    socket.emit(
      "pesan:kirim",
      { percakapanId: conversationId, isi: value },
      (hasil: { ok: boolean; pesan?: string | ApiPesan }) => {
        setSending(false);
        if (!hasil?.ok) {
          const message =
            typeof hasil?.pesan === "string"
              ? hasil.pesan
              : "Pesan gagal dikirim.";
          setNotice(message);
          void showToast("error", message);
          return;
        }
        setText("");
        setNotice("");
        void showToast("success", "Pesan terkirim.");
      },
    );
  }

  if (loading) {
    return (
      <>
        <PageTitle title="Ruang Chat" description="Memuat percakapan..." />
        <Card key="chat-room-loading">
          <div className="h-5 w-1/2 animate-pulse rounded bg-brand-100" />
          <div className="mt-3 h-5 w-1/3 animate-pulse rounded bg-brand-100" />
        </Card>
      </>
    );
  }

  if (error || !conversation) {
    return (
      <>
        <PageTitle
          title="Ruang Chat"
          description="Percakapan tidak ditemukan."
        />
        <Card key="chat-room-error">
          <p className="text-sm text-amber-800">
            {error || "Percakapan tidak ditemukan."}
          </p>
          <Link
            href="/chat"
            className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-accent-600"
          >
            Kembali ke Daftar Chat
          </Link>
        </Card>
      </>
    );
  }

  const other = conversation.lawanBicara;

  return (
    <>
      <div className="mb-5">
        <Link
          href="/chat"
          className="inline-flex min-h-11 items-center text-sm font-semibold text-accent-600"
        >
          Kembali ke daftar chat
        </Link>
        <PageTitle
          title={`${conversation.mobil.merk.nama} ${conversation.mobil.model} ${conversation.mobil.tahun}`}
          description={`Dengan ${other.namaToko ?? other.nama}. ${connected ? "Terhubung langsung." : "Menghubungkan..."}`}
        />
        <Link
          href={carHref(conversation.mobil.slug)}
          className="inline-flex min-h-11 items-center text-sm font-semibold text-accent-600"
        >
          Lihat iklan mobil
        </Link>
      </div>
      <Card key="chat-room-body" className="flex min-h-[520px] flex-col !p-0">
        <div className="flex-1 space-y-4 p-4 sm:p-6" aria-live="polite">
          {messages.length ? (
            messages.map((message) => {
              const mine = message.pengirimId === account?.id;
              return (
                <div
                  key={message.id}
                  className={`flex ${mine ? "justify-end" : "justify-start"}`}
                >
                  <p
                    className={`max-w-[85%] whitespace-pre-wrap break-words rounded-2xl px-4 py-3 text-sm ${mine ? "bg-accent-500 text-white" : "bg-brand-100 text-brand-600"}`}
                  >
                    {message.isi}
                  </p>
                </div>
              );
            })
          ) : (
            <p className="text-sm text-brand-400">
              Belum ada pesan. Mulai percakapan dengan menulis pesan di bawah.
            </p>
          )}
        </div>
        <form className="border-t border-silver p-4" onSubmit={send}>
          <label className="sr-only" htmlFor="chat-message">
            Tulis pesan
          </label>
          <textarea
            ref={textareaRef}
            id="chat-message"
            rows={1}
            maxLength={1000}
            value={text}
            onChange={(event) => setText(event.target.value)}
            className="max-h-40 w-full resize-none overflow-y-auto rounded-lg border border-silver px-3 py-2.5 text-sm focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-100"
            placeholder={
              conversation.peran === "PENJUAL"
                ? "Tulis pesan untuk pembeli"
                : "Tulis pesan untuk penjual"
            }
          />
          <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-brand-400">
              {text.length}/1000 karakter
            </span>
            <Button
              type="submit"
              disabled={!text.trim() || text.length > 1000 || sending}
              loading={sending}
            >
              Kirim Pesan
            </Button>
          </div>
          {notice ? (
            <p role="status" className="mt-2 text-xs text-brand-400">
              {notice}
            </p>
          ) : null}
        </form>
      </Card>
    </>
  );
}
