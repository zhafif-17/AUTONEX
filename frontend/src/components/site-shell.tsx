"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  Suspense,
  useCallback,
  useEffect,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import {
  ChevronDown,
  Globe,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Search,
} from "lucide-react";
import { io } from "socket.io-client";
import { apiFetch, apiSocketOrigin } from "@/lib/api";
import type { ApiKatalog } from "@/lib/api-types";
import {
  fetchUnreadChatCount,
  UNREAD_CHAT_EVENT,
  type UnreadChatDetail,
} from "@/lib/unread-chat";
import { useAuth } from "@/components/auth-provider";
import { MobileSidebar } from "@/components/mobile-sidebar";
import { MotionController } from "@/components/motion-controller";
import { UnreadBadge } from "@/components/ui";

type PublicLink = {
  href: string;
  label: string;
  menu?: ReadonlyArray<{ href: string; label: string }>;
};

const publicLinks: ReadonlyArray<PublicLink> = [
  { href: "/", label: "Beranda" },
  { href: "/mobil", label: "Katalog" },
  {
    href: "/jual-mobil",
    label: "Jual Mobil",
    menu: [
      { href: "/jual-mobil", label: "Jual Mobil" },
      { href: "/tukar-tambah", label: "Tukar Tambah" },
    ],
  },
  { href: "/bandingkan", label: "Bandingkan" },
  { href: "/artikel", label: "Artikel" },
  { href: "/faq", label: "FAQ" },
  { href: "/tentang-kami", label: "Tentang Kami" },
];
const simulatorLink = { href: "/simulasi-cicilan", label: "Simulasi Cicilan" };
const buyerLinks = [
  { href: "/akun/wishlist", label: "Wishlist" },
  { href: "/chat", label: "Chat" },
  { href: "/akun/aktivitas", label: "Riwayat Aktivitas" },
  { href: "/akun/profil", label: "Profil Saya" },
];
const sellerLinks = [
  { href: "/penjual/iklan", label: "Iklan Saya" },
  { href: "/penjual/calon-pembeli", label: "Calon Pembeli" },
  { href: "/penjual/penawaran", label: "Penawaran Masuk" },
  { href: "/chat", label: "Chat" },
  { href: "/penjual/profil", label: "Profil Penjual" },
];
const adminLinks = [
  { href: "/admin/pengguna", label: "Kelola Pengguna" },
  { href: "/admin/merk", label: "Master Merk" },
  { href: "/admin/artikel", label: "Kelola Artikel" },
  { href: "/admin/banner", label: "Kelola Banner" },
  { href: "/admin/newsletter", label: "Kelola Newsletter" },
];
const footerBrandFallback: Array<{ nama: string; slug: string }> = [];

function HeaderSearchSync({
  onSync,
}: {
  onSync: (query: string, city: string) => void;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (pathname !== "/mobil") return;
    onSync(searchParams.get("q") ?? "", searchParams.get("kota") ?? "");
  }, [pathname, searchParams, onSync]);

  return null;
}

export function SiteShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { account, signOut, homePath } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchCity, setSearchCity] = useState("");
  const [cities, setCities] = useState<string[]>([]);
  const [footerBrands, setFooterBrands] = useState(footerBrandFallback);
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterStatus, setNewsletterStatus] = useState("");
  const [newsletterBusy, setNewsletterBusy] = useState(false);
  const [unreadChat, setUnreadChat] = useState(0);
  const sellerWorkspace =
    pathname.startsWith("/penjual/iklan") ||
    pathname === "/penjual/calon-pembeli" ||
    pathname === "/penjual/penawaran" ||
    pathname === "/penjual/profil";
  const chatArea =
    account?.role === "SELLER"
      ? "seller"
      : account?.role === "ADMIN"
        ? "admin"
        : "buyer";
  const area = pathname.startsWith("/admin")
    ? "admin"
    : sellerWorkspace
      ? "seller"
      : pathname.startsWith("/akun")
        ? "buyer"
        : pathname.startsWith("/chat")
          ? chatArea
          : "public";
  const workspaceLinks =
    area === "admin"
      ? adminLinks
      : area === "seller"
        ? sellerLinks
        : buyerLinks;
  useEffect(() => {
    let active = true;
    apiFetch<ApiKatalog>("/api/mobil")
      .then((data) => {
        if (!active) return;
        const cityList = Array.from(
          new Set((data.mobil ?? []).map((item) => item.kota).filter(Boolean)),
        ).sort((left, right) => left.localeCompare(right, "id"));
        setCities(cityList);
        const seen = new Set<string>();
        const brands = (data.merk ?? []).filter((item) => {
          if (seen.has(item.slug)) return false;
          seen.add(item.slug);
          return true;
        });
        setFooterBrands(
          brands.slice(0, 4).map((item) => ({
            nama: item.nama,
            slug: item.slug,
          })),
        );
      })
      .catch(() => null);
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!account || account.role === "ADMIN") return;
    let active = true;
    const refresh = () => {
      fetchUnreadChatCount()
        .then((jumlah) => {
          if (active) setUnreadChat(jumlah);
        })
        .catch(() => null);
    };
    refresh();
    const timer = window.setInterval(refresh, 30000);
    const socket = io(`${apiSocketOrigin()}/chat`, {
      withCredentials: true,
      transports: ["websocket", "polling"],
    });
    socket.on("pesan:baru", refresh);
    const onUnread = (event: Event) => {
      const jumlah = (event as CustomEvent<UnreadChatDetail>).detail?.jumlah;
      if (typeof jumlah === "number") setUnreadChat(jumlah);
    };
    const onVisibility = () => {
      if (document.visibilityState === "visible") refresh();
    };
    window.addEventListener(UNREAD_CHAT_EVENT, onUnread);
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      active = false;
      window.clearInterval(timer);
      socket.disconnect();
      window.removeEventListener(UNREAD_CHAT_EVENT, onUnread);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [account]);

  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const syncHeaderSearch = useCallback((query: string, city: string) => {
    setSearchQuery(query);
    setSearchCity(city);
  }, []);
  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set("q", searchQuery.trim());
    if (searchCity) params.set("kota", searchCity);
    router.push(`/mobil${params.size ? `?${params.toString()}` : ""}`);
  }
  const roleLabel =
    account?.role === "ADMIN"
      ? "Admin"
      : account?.role === "SELLER"
        ? "Penjual"
        : account?.role === "BUYER"
          ? "Pembeli"
          : "";
  const profilePath =
    account?.role === "SELLER"
      ? "/penjual/profil"
      : account?.role === "BUYER"
        ? "/akun/profil"
        : homePath;
  function isLinkActive(href: string) {
    return (
      pathname === href ||
      (href === "/artikel" && pathname.startsWith("/artikel/")) ||
      (href === "/chat" && pathname.startsWith("/chat/"))
    );
  }
  function renderPublicLink(item: PublicLink, activeClass: string) {
    const active =
      isLinkActive(item.href) ||
      (item.menu?.some((sub) => isLinkActive(sub.href)) ?? false);
    const tone = active ? activeClass : "text-brand-100";

    if (!item.menu) {
      return (
        <Link
          key={item.href}
          className={`min-h-11 content-center text-sm font-medium transition-colors hover:text-accent-200 ${tone}`}
          href={item.href}
        >
          {item.label}
        </Link>
      );
    }

    return (
      <div key={item.href} className="group relative">
        <Link
          href={item.href}
          aria-haspopup="menu"
          className={`inline-flex min-h-11 items-center gap-2 text-sm font-medium transition-colors hover:text-accent-200 ${tone}`}
        >
          {item.label}
          <ChevronDown
            aria-hidden="true"
            size={14}
            className="transition-transform group-hover:rotate-180"
          />
        </Link>
        <div className="invisible absolute left-0 top-full z-20 pt-2 opacity-0 transition-opacity group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
          <div className="w-52 rounded-xl border border-silver bg-white p-2 shadow-lg">
            {item.menu.map((sub) => (
              <Link
                key={sub.href}
                href={sub.href}
                className={`block rounded-lg px-3.5 py-2.5 text-sm transition-colors ${
                  isLinkActive(sub.href)
                    ? "bg-brand-50 font-semibold text-brand-600"
                    : "font-medium text-brand-500 hover:bg-brand-50 hover:text-brand-600"
                }`}
              >
                {sub.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    );
  }
  async function submitNewsletter(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = newsletterEmail.trim();
    if (!email || newsletterBusy) return;
    setNewsletterBusy(true);
    setNewsletterStatus("");
    try {
      await apiFetch("/api/newsletter", {
        method: "POST",
        body: JSON.stringify({ email }),
      });
      setNewsletterStatus(
        `Terima kasih! ${email} berhasil terdaftar untuk menerima newsletter AUTONEX.`,
      );
      setNewsletterEmail("");
    } catch (caught) {
      setNewsletterStatus(
        caught instanceof Error
          ? caught.message
          : "Gagal mendaftarkan email. Coba lagi.",
      );
    } finally {
      setNewsletterBusy(false);
    }
  }
  function logout() {
    signOut();
    setUnreadChat(0);
    setMenuOpen(false);
    router.push("/");
  }
  const unreadChatDisplay =
    account && account.role !== "ADMIN" ? unreadChat : 0;

  return (
    <>
      <Suspense fallback={null}>
        <HeaderSearchSync onSync={syncHeaderSearch} />
      </Suspense>
      <MotionController />
      {area === "public" ? (
        <div className="short-viewport-static sticky top-0 z-40">
          <div className="bg-white text-brand-900">
            <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3 sm:px-6 lg:flex-nowrap lg:px-8">
              <Link
                href="/"
                className="order-1 rounded-sm text-xl font-bold tracking-[0.08em]"
                aria-label="AUTONEX, beranda"
              >
                AUTONEX
              </Link>
              <form
                className="order-3 flex w-full min-w-0 flex-nowrap items-center gap-1.5 sm:gap-2 lg:order-1 lg:w-auto lg:flex-1"
                onSubmit={submitSearch}
              >
                <div className="order-1 flex min-w-0 flex-1 rounded-lg shadow-sm lg:order-2 lg:w-auto lg:rounded-none lg:shadow-none">
                  <label className="sr-only" htmlFor="header-car-search">
                    Cari merek atau model mobil
                  </label>
                  <input
                    id="header-car-search"
                    type="search"
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    placeholder="Cari merek, model, atau tipe mobil..."
                    className="min-h-11 min-w-0 flex-1 rounded-l-lg border border-silver bg-white px-2.5 text-xs text-brand-900 placeholder:text-brand-300 focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-100 sm:px-3 sm:text-sm"
                  />
                  <button
                    type="submit"
                    aria-label="Cari mobil"
                    className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-r-lg bg-accent-500 text-white hover:bg-accent-600 sm:min-w-12"
                  >
                    <Search aria-hidden="true" size={19} />
                  </button>
                </div>
                <label className="sr-only" htmlFor="header-city">
                  Pilih kota
                </label>
                <div className="relative order-2 w-[126px] shrink-0 sm:w-44 lg:order-1 lg:w-48">
                  <MapPin
                    aria-hidden="true"
                    size={15}
                    className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-brand-400 sm:left-3"
                  />
                  <select
                    id="header-city"
                    aria-label="Pilih kota"
                    value={searchCity}
                    onChange={(event) => setSearchCity(event.target.value)}
                    className="min-h-11 w-full appearance-none truncate rounded-lg border border-silver bg-white pl-7 pr-7 text-xs text-brand-900 shadow-sm focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-100 sm:pl-9 sm:pr-10 sm:text-sm"
                  >
                    <option value="">Semua kota</option>
                    {cities.map((city) => (
                      <option key={city} value={city}>
                        {city}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    aria-hidden="true"
                    size={15}
                    className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-brand-400 sm:right-3.5"
                  />
                </div>
              </form>
              <div className="order-2 ml-auto flex shrink-0 items-center gap-0 sm:gap-2 lg:order-2">
                <Link
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-2 text-sm font-semibold text-brand-600 transition-colors hover:bg-brand-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500"
                  href={account ? profilePath : "/masuk"}
                  title={
                    account
                      ? `${account.name} (${roleLabel})`
                      : "Masuk atau daftar"
                  }
                  aria-label={account ? "Profil" : "Masuk atau daftar"}
                >
                  <svg
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                    className="h-8 w-8 shrink-0 fill-current"
                  >
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z" />
                  </svg>
                  {!account ? (
                    <span className="hidden whitespace-nowrap sm:inline">
                      Masuk/Daftar
                    </span>
                  ) : null}
                </Link>
                {account ? (
                  <button
                    type="button"
                    onClick={logout}
                    className="hidden min-h-11 items-center px-2 text-sm font-medium text-brand-400 hover:text-accent-600 sm:inline-flex"
                  >
                    Keluar
                  </button>
                ) : null}
                <button
                  type="button"
                  aria-label="Buka menu"
                  aria-expanded={menuOpen}
                  aria-controls="mobile-sidebar"
                  className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-brand-600 hover:bg-brand-50 lg:hidden"
                  onClick={() => setMenuOpen(true)}
                >
                  <Menu size={20} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
          <header className="relative z-10 bg-brand-600 text-white">
            <div className="mx-auto hidden min-h-12 max-w-7xl items-center justify-between px-4 sm:px-6 lg:flex lg:px-8">
              <nav
                className="hidden items-center gap-6 lg:flex"
                aria-label="Navigasi utama"
              >
                {publicLinks.map((item) =>
                  renderPublicLink(item, "font-semibold text-white"),
                )}
                <Link
                  className={`min-h-11 content-center text-sm font-medium transition-colors hover:text-accent-200 ${pathname === simulatorLink.href ? "font-semibold text-white" : "text-brand-100"}`}
                  href={simulatorLink.href}
                >
                  {simulatorLink.label}
                </Link>
              </nav>
            </div>
          </header>
        </div>
      ) : (
        <header className="sticky top-0 z-40 bg-brand-600 text-white">
          <div className="mx-auto flex min-h-[72px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:px-8">
            <Link
              href="/"
              className="justify-self-start rounded-sm text-xl font-bold tracking-[0.08em]"
              aria-label="AUTONEX, beranda"
            >
              AUTONEX
            </Link>
            <nav
              className="hidden items-center justify-center gap-4 whitespace-nowrap lg:flex xl:gap-5"
              aria-label="Navigasi utama"
            >
              {publicLinks.map((item) => renderPublicLink(item, "text-white"))}
              <Link
                className={`min-h-11 content-center text-sm font-medium transition-colors hover:text-accent-200 ${pathname === simulatorLink.href ? "text-white" : "text-brand-100"}`}
                href={simulatorLink.href}
              >
                {simulatorLink.label}
              </Link>
            </nav>
            <div className="hidden items-center justify-self-end lg:flex">
              {!account ? (
                <Link
                  className="inline-flex min-h-11 items-center rounded-lg border border-white/30 px-4 text-sm font-semibold hover:bg-white/10"
                  href="/masuk"
                >
                  Masuk
                </Link>
              ) : null}
            </div>
            <button
              type="button"
              aria-label="Buka menu"
              aria-expanded={menuOpen}
              aria-controls="mobile-sidebar"
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg hover:bg-white/10 lg:hidden"
              onClick={() => setMenuOpen(true)}
            >
              <Menu size={20} aria-hidden="true" />
            </button>
          </div>
        </header>
      )}
      <MobileSidebar
        open={menuOpen}
        onClose={closeMenu}
        account={account}
        homePath={homePath}
        roleLabel={roleLabel}
        isActive={isLinkActive}
        onLogout={logout}
        unreadChat={unreadChatDisplay}
      />
      {area === "public" ? (
        <main className="w-full min-w-0 flex-1">{children}</main>
      ) : (
        <div className="mx-auto w-full min-w-0 max-w-7xl flex-1 px-4 py-5 sm:px-6 lg:px-8">
          <div className="grid min-w-0 gap-6 lg:grid-cols-[230px_minmax(0,1fr)]">
            <aside
              className={`hidden min-w-0 rounded-2xl lg:block ${area === "buyer" ? "border border-silver bg-white" : "bg-brand-900 text-white"} p-3 md:p-4`}
            >
              <p
                className={`px-3 pb-2 pt-1 text-xs font-semibold uppercase tracking-wide ${area === "buyer" ? "text-brand-400" : "text-brand-200"}`}
              >
                {area === "buyer"
                  ? "Akun Pembeli"
                  : area === "seller"
                    ? "Area Penjual"
                    : "Area Admin"}
              </p>
              <nav
                aria-label={`Navigasi ${area}`}
                className="flex min-w-0 gap-1 overflow-x-auto lg:grid"
              >
                {workspaceLinks.map((item) => (
                  <Link
                    key={item.href}
                    className={`flex min-h-11 shrink-0 items-center gap-2 rounded-lg px-3 text-sm font-medium transition-colors ${isLinkActive(item.href) ? (area === "buyer" ? "bg-brand-100 text-brand-600" : "bg-brand-700 text-white") : area === "buyer" ? "text-brand-400 hover:bg-brand-50 hover:text-brand-600" : "text-brand-200 hover:bg-brand-800 hover:text-white"}`}
                    href={item.href}
                  >
                    {item.label}
                    {item.href === "/chat" ? (
                      <UnreadBadge
                        count={unreadChatDisplay}
                        className="ml-auto"
                      />
                    ) : null}
                  </Link>
                ))}
                {account ? (
                  <button
                    type="button"
                    onClick={logout}
                    className={`mt-2 flex min-h-11 w-full shrink-0 items-center rounded-lg px-3 text-left text-sm font-medium transition-colors ${area === "buyer" ? "text-red-600 hover:bg-red-50 hover:text-red-700" : "text-red-400 hover:bg-red-500/10 hover:text-red-300"}`}
                  >
                    Keluar
                  </button>
                ) : null}
              </nav>
            </aside>
            <main className="min-w-0">{children}</main>
          </div>
        </div>
      )}
      <footer className="mt-12 bg-brand-600 text-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
            <div className="min-w-0 lg:col-span-3">
              <Link
                href="/"
                className="inline-block font-heading text-xl font-bold tracking-[0.08em]"
              >
                AUTONEX
              </Link>
              <p className="mt-5 max-w-sm text-sm leading-relaxed text-brand-200">
                AUTONEX merupakan katalog jual beli mobil bekas yang membantu
                pembeli dan penjual menemukan informasi harga, spesifikasi, dan
                simulasi cicilan yang lebih jelas.
              </p>
              <div
                aria-hidden="true"
                className="mt-6 flex items-center gap-4 text-brand-300"
              >
                <Globe size={18} />
                <Mail size={18} />
                <MessageCircle size={18} />
              </div>
            </div>
            <div className="min-w-0 lg:col-span-9">
              <div className="mb-10">
                <h2 className="font-heading text-[1.25rem] font-bold text-white">
                  Berlangganan Newsletter Kami
                </h2>
                <p className="mt-2 text-sm text-brand-200">
                  Dapatkan info stok terbaru, promo, dan tips membeli mobil
                  bekas langsung ke email Anda.
                </p>
                <form
                  className="mt-5 flex w-full max-w-md"
                  onSubmit={submitNewsletter}
                >
                  <label className="sr-only" htmlFor="newsletter-email">
                    Alamat email
                  </label>
                  <input
                    id="newsletter-email"
                    type="email"
                    required
                    value={newsletterEmail}
                    onChange={(event) => setNewsletterEmail(event.target.value)}
                    placeholder="Alamat email"
                    className="min-h-12 min-w-0 flex-1 rounded-l-lg border border-transparent bg-white px-4 text-sm text-brand-900 placeholder:text-brand-400 focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-300"
                  />
                  <button
                    type="submit"
                    disabled={newsletterBusy}
                    className="min-h-12 shrink-0 rounded-r-lg bg-accent-500 px-6 text-sm font-semibold text-white transition-colors hover:bg-accent-600 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {newsletterBusy ? "Mengirim..." : "Kirim"}
                  </button>
                </form>
                {newsletterStatus ? (
                  <p
                    role="status"
                    className="mt-3 max-w-md text-xs leading-relaxed text-brand-200"
                  >
                    {newsletterStatus}
                  </p>
                ) : null}
              </div>
              <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
                <nav aria-label="Layanan AUTONEX">
                  <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-300">
                    Layanan
                  </h2>
                  <ul className="mt-3 flex flex-col text-sm text-brand-100">
                    <li>
                      <Link
                        className="inline-flex min-h-11 items-center transition-colors hover:text-accent-300"
                        href="/mobil"
                      >
                        Katalog mobil
                      </Link>
                    </li>
                    <li>
                      <Link
                        className="inline-flex min-h-11 items-center transition-colors hover:text-accent-300"
                        href="/jual-mobil"
                      >
                        Jual mobil
                      </Link>
                    </li>
                    <li>
                      <Link
                        className="inline-flex min-h-11 items-center transition-colors hover:text-accent-300"
                        href="/tukar-tambah"
                      >
                        Tukar tambah
                      </Link>
                    </li>
                    <li>
                      <Link
                        className="inline-flex min-h-11 items-center transition-colors hover:text-accent-300"
                        href="/simulasi-cicilan"
                      >
                        Simulasi cicilan
                      </Link>
                    </li>
                  </ul>
                </nav>
                <nav aria-label="Bantuan AUTONEX">
                  <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-300">
                    Bantuan
                  </h2>
                  <ul className="mt-3 flex flex-col text-sm text-brand-100">
                    <li>
                      <Link
                        className="inline-flex min-h-11 items-center transition-colors hover:text-accent-300"
                        href="/faq"
                      >
                        FAQ
                      </Link>
                    </li>
                    <li>
                      <Link
                        className="inline-flex min-h-11 items-center transition-colors hover:text-accent-300"
                        href="/artikel"
                      >
                        Artikel &amp; panduan
                      </Link>
                    </li>
                    <li>
                      <Link
                        className="inline-flex min-h-11 items-center transition-colors hover:text-accent-300"
                        href="/bandingkan"
                      >
                        Bandingkan mobil
                      </Link>
                    </li>
                    <li>
                      <Link
                        className="inline-flex min-h-11 items-center transition-colors hover:text-accent-300"
                        href="/tentang-kami"
                      >
                        Tentang kami
                      </Link>
                    </li>
                  </ul>
                </nav>
                <nav aria-label="Merek populer AUTONEX">
                  <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-300">
                    Merek populer
                  </h2>
                  <ul className="mt-3 flex flex-col text-sm text-brand-100">
                    {footerBrands.map((brand) => (
                      <li key={brand.slug}>
                        <Link
                          className="inline-flex min-h-11 items-center transition-colors hover:text-accent-300"
                          href={`/mobil?merk=${encodeURIComponent(brand.slug)}`}
                        >
                          {brand.nama}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </nav>
                <nav aria-label="Kota populer AUTONEX">
                  <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-300">
                    Kota populer
                  </h2>
                  <ul className="mt-3 flex flex-col text-sm text-brand-100">
                    {cities.slice(0, 4).map((city) => (
                      <li key={city}>
                        <Link
                          className="inline-flex min-h-11 items-center transition-colors hover:text-accent-300"
                          href={`/mobil?kota=${encodeURIComponent(city)}`}
                        >
                          {city}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </nav>
              </div>
            </div>
          </div>
        </div>
        <div className="border-t border-white/10 py-6 text-center">
          <p className="text-xs text-brand-300">© 2026 AUTONEX.</p>
        </div>
      </footer>
    </>
  );
}
