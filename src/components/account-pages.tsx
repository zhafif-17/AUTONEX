"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { apiFetch, ApiError } from "@/lib/api";
import { cars, carHref, formatRupiah } from "@/lib/data";
import type { DemoRole } from "@/lib/demo-accounts";
import {
  Badge,
  Button,
  CarArtwork,
  Card,
  EmptyState,
  Input,
  PageTitle,
} from "@/components/ui";
import { useAuth } from "@/components/auth-provider";

export function WishlistPage() {
  const [saved, setSaved] = useState([cars[0], cars[1]]);
  return (
    <>
      <PageTitle
        title="Wishlist"
        description="Daftar mobil yang Anda simpan."
      />
      {saved.length ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {saved.map((car) => (
            <Card key={car.slug} className="!p-0">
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
                <div className="mt-4 flex flex-wrap gap-2">
                  <Link
                    className="inline-flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold text-accent-600 hover:bg-accent-50"
                    href={carHref(car.slug)}
                  >
                    Lihat mobil
                  </Link>
                  <Button
                    variant="secondary"
                    onClick={() =>
                      setSaved((list) =>
                        list.filter((item) => item.slug !== car.slug),
                      )
                    }
                  >
                    Hapus dari wishlist
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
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

const sampleOffers = [
  {
    id: "ANX-01",
    title: "Toyota Avanza 1.3 G MT 2019",
    amount: 158000000,
    status: "Pending",
    eligible: false,
  },
  {
    id: "ANX-02",
    title: "Honda HR-V 1.5 E CVT 2021",
    amount: 275000000,
    status: "Diterima",
    eligible: false,
  },
  {
    id: "ANX-13",
    title: "Toyota Avanza 1.3 G MT 2018",
    amount: 153000000,
    status: "Diterima",
    eligible: true,
  },
];

export function ActivityPage() {
  const offers = sampleOffers;
  return (
    <>
      <PageTitle
        title="Riwayat Aktivitas"
        description="Penawaran dan percakapan pada akun Anda."
      />
      <Card className="mb-6">
        <h2 className="text-xl font-bold text-brand-600">Penawaran</h2>
        {offers.length ? (
          <div className="mt-4 divide-y divide-silver">
            {offers.map((offer) => (
              <div
                key={offer.id}
                className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
              >
                <div>
                  <Link
                    className="font-semibold text-brand-600 hover:text-accent-600"
                    href="/mobil"
                  >
                    {offer.title}
                  </Link>
                  <p className="mt-1 text-sm text-brand-400">
                    Nominal {formatRupiah(offer.amount)} · Data contoh
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <Badge
                    tone={
                      offer.status === "Diterima"
                        ? "green"
                        : offer.status === "Pending"
                          ? "amber"
                          : "red"
                    }
                  >
                    {offer.status}
                  </Badge>
                  {offer.eligible ? (
                    <Link
                      className="inline-flex min-h-11 items-center rounded-lg border border-brand-600 px-4 text-sm font-semibold text-brand-600 hover:bg-brand-50"
                      href={`/akun/ulasan/${offer.id}`}
                    >
                      Beri Ulasan
                    </Link>
                  ) : null}
                </div>
              </div>
            ))}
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
      <Card>
        <h2 className="text-xl font-bold text-brand-600">Percakapan</h2>
        <Link
          href="/chat"
          className="mt-4 inline-flex min-h-11 items-center font-semibold text-accent-600 hover:text-accent-700"
        >
          Buka daftar chat
        </Link>
      </Card>
    </>
  );
}

export function ReviewPage({ offerId }: { offerId: string }) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [notice, setNotice] = useState("");
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!rating) {
      setNotice("Pilih rating 1 sampai 5.");
      return;
    }
    if (/[<>]/.test(comment)) {
      setNotice("Teks mengandung karakter yang tidak diizinkan.");
      return;
    }
    setNotice("Pratinjau Fase 1. Ulasan belum disimpan ke server.");
  }
  return (
    <>
      <PageTitle
        title="Beri Ulasan"
        description={`Penawaran ${offerId}. Ulasan tersedia setelah transaksi memenuhi syarat.`}
      />
      <Card className="max-w-2xl">
        <form className="grid gap-5" onSubmit={submit}>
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
              onChange={(event) => setComment(event.target.value)}
              className="w-full rounded-lg border border-silver bg-white p-3 text-brand-900 focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-100"
              placeholder="Tulis pengalaman transaksi Anda"
            />
          </label>
          <p className="-mt-4 text-right text-xs text-brand-400">
            {comment.length}/500 karakter
          </p>
          <Button type="submit">Kirim Ulasan</Button>
        </form>
        {notice ? (
          <p
            role="status"
            className="mt-4 rounded-lg bg-accent-50 p-3 text-sm text-accent-800"
          >
            {notice}
          </p>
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
            "Anda sedang memakai sesi pratinjau lokal. Masuk dengan Google untuk menyimpan profil ke server.",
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
        <form className="grid gap-4" onSubmit={submitProfile}>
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

const buyerConversations = [
  {
    id: "percakapan-01",
    title: "Toyota Avanza G 2019",
    other: "Dimas Motor Bekasi",
    last: "Ya, iklan masih aktif. Silakan ajukan jadwal untuk melihat mobil.",
    time: "10.30",
  },
  {
    id: "percakapan-02",
    title: "Honda HR-V SE 2021",
    other: "Ratna Auto Serpong",
    last: "Silakan ajukan jadwal test drive yang sesuai.",
    time: "Kemarin",
  },
];
const sellerConversations = [
  {
    id: "percakapan-01",
    title: "Toyota Avanza G 2019",
    other: "Bayu Saputra",
    last: "Apakah mobil masih tersedia?",
    time: "10.30",
  },
  {
    id: "percakapan-02",
    title: "Honda HR-V SE 2021",
    other: "Sari Wulandari",
    last: "Bisa test drive akhir pekan ini?",
    time: "Kemarin",
  },
];

export function ChatListPage() {
  const { account } = useAuth();
  const isSeller = account?.role === "SELLER";
  const conversations = isSeller ? sellerConversations : buyerConversations;
  return (
    <>
      <PageTitle
        title="Daftar Chat"
        description={
          isSeller ? "Percakapan dengan pembeli." : "Percakapan dengan penjual."
        }
      />
      <Card>
        {conversations.length ? (
          <div className="divide-y divide-silver">
            {conversations.map((chat) => (
              <Link
                key={chat.id}
                href={`/chat/${chat.id}`}
                className="flex min-h-20 flex-col justify-center gap-1 py-3 hover:bg-brand-50 sm:flex-row sm:items-center sm:justify-between sm:px-3"
              >
                <div>
                  <p className="font-semibold text-brand-600">{chat.title}</p>
                  <p className="text-sm text-brand-400">
                    {chat.other} · {chat.last}
                  </p>
                </div>
                <span className="text-xs text-brand-400">
                  {chat.time} · data contoh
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
  const isSeller = account?.role === "SELLER";
  const conversations = isSeller ? sellerConversations : buyerConversations;
  const selected = conversations.find((item) => item.id === conversationId);
  const initialMessages = getMessagesFor(conversationId, isSeller);
  const [messages, setMessages] = useState(initialMessages);
  const [text, setText] = useState("");
  const [notice, setNotice] = useState("");
  useEffect(() => {
    setMessages(getMessagesFor(conversationId, isSeller));
  }, [conversationId, isSeller]);
  function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = text.trim();
    if (!value || value.length > 1000) return;
    setMessages((list) => [
      ...list,
      { id: Date.now(), mine: true, text: value },
    ]);
    setText("");
    setNotice("Pesan tampil pada pratinjau lokal dan belum dikirim ke server.");
  }
  if (!selected)
    return (
      <>
        <PageTitle
          title="Ruang Chat"
          description="Percakapan tidak ditemukan."
        />
        <EmptyState
          title="Belum ada riwayat pesan."
          description="Pilih percakapan dari daftar chat."
          href="/chat"
          action="Kembali ke Daftar Chat"
        />
      </>
    );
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
          title={selected.title}
          description={`Dengan ${selected.other}. Data percakapan contoh.`}
        />
      </div>
      <Card className="flex min-h-[520px] flex-col !p-0">
        <div className="flex-1 space-y-4 p-4 sm:p-6" aria-live="polite">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.mine ? "justify-end" : "justify-start"}`}
            >
              <p
                className={`max-w-[85%] whitespace-pre-wrap break-words rounded-2xl px-4 py-3 text-sm ${message.mine ? "bg-accent-500 text-white" : "bg-brand-100 text-brand-600"}`}
              >
                {message.text}
              </p>
            </div>
          ))}
        </div>
        <form className="border-t border-silver p-4" onSubmit={send}>
          <label className="sr-only" htmlFor="chat-message">
            Tulis pesan
          </label>
          <textarea
            id="chat-message"
            rows={3}
            maxLength={1000}
            value={text}
            onChange={(event) => setText(event.target.value)}
            className="w-full resize-y rounded-lg border border-silver p-3 text-sm focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-100"
            placeholder={
              isSeller
                ? "Tulis pesan untuk pembeli"
                : "Tulis pesan untuk penjual"
            }
          />
          <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-brand-400">
              {text.length}/1000 karakter
            </span>
            <Button type="submit" disabled={!text.trim() || text.length > 1000}>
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

function getMessagesFor(conversationId: string, isSeller: boolean) {
  const sellerReply =
    conversationId === "percakapan-02"
      ? "Iklan masih aktif. Silakan ajukan jadwal test drive yang sesuai."
      : "Ya, iklan masih aktif. Silakan ajukan jadwal untuk melihat mobil.";
  return [
    { id: 1, mine: !isSeller, text: "Apakah mobil masih tersedia?" },
    { id: 2, mine: isSeller, text: sellerReply },
  ];
}
