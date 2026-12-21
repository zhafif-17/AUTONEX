"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import {
  ArrowUpDown,
  Calculator,
  CarFront,
  CirclePlus,
  FileText,
  HandCoins,
  Heart,
  HelpCircle,
  History,
  House,
  Images,
  Info,
  LogIn,
  LogOut,
  MessageCircle,
  Newspaper,
  Repeat,
  ShieldCheck,
  Tag,
  User,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import type { AuthAccount } from "@/components/auth-provider";
import { UnreadBadge } from "@/components/ui";

type SidebarLink = {
  href: string;
  label: string;
  icon: LucideIcon;
  activeHref?: string;
};

type MobileSidebarProps = {
  open: boolean;
  onClose: () => void;
  account: AuthAccount | null;
  homePath: string;
  roleLabel: string;
  isActive: (href: string) => boolean;
  onLogout: () => void;
  unreadChat: number;
};

const mainLinks: SidebarLink[] = [
  { href: "/", label: "Beranda", icon: House },
  { href: "/mobil", label: "Katalog", icon: CarFront },
  { href: "/jual-mobil", label: "Jual Mobil", icon: CirclePlus },
  { href: "/tukar-tambah", label: "Tukar Tambah", icon: Repeat },
  { href: "/bandingkan", label: "Bandingkan", icon: ArrowUpDown },
];
const infoLinks: SidebarLink[] = [
  { href: "/artikel", label: "Artikel", icon: FileText },
  { href: "/faq", label: "FAQ", icon: HelpCircle },
  { href: "/tentang-kami", label: "Tentang Kami", icon: Info },
  { href: "/simulasi-cicilan", label: "Simulasi Cicilan", icon: Calculator },
];
const adminLinks: SidebarLink[] = [
  {
    href: "/admin/pengguna",
    label: "Admin AUTONEX",
    icon: ShieldCheck,
    activeHref: "/admin",
  },
  { href: "/admin/pengguna", label: "Kelola Pengguna", icon: Users },
  { href: "/admin/merk", label: "Master Merek", icon: Tag },
  { href: "/admin/artikel", label: "Kelola Artikel", icon: Newspaper },
  { href: "/admin/banner", label: "Kelola Banner", icon: Images },
];
const sellerWorkspaceLinks: SidebarLink[] = [
  { href: "/penjual/iklan", label: "Iklan Saya", icon: CarFront },
  { href: "/penjual/iklan/baru", label: "Pasang Iklan", icon: CirclePlus },
  { href: "/penjual/calon-pembeli", label: "Calon Pembeli", icon: Users },
  { href: "/penjual/penawaran", label: "Penawaran Masuk", icon: HandCoins },
  { href: "/chat", label: "Chat", icon: MessageCircle },
  { href: "/penjual/profil", label: "Profil Penjual", icon: User },
];
const buyerWorkspaceLinks: SidebarLink[] = [
  { href: "/akun/wishlist", label: "Wishlist", icon: Heart },
  { href: "/chat", label: "Chat", icon: MessageCircle },
  { href: "/akun/aktivitas", label: "Riwayat Aktivitas", icon: History },
  { href: "/akun/profil", label: "Profil Saya", icon: User },
];

export function MobileSidebar({
  open,
  onClose,
  account,
  homePath,
  roleLabel,
  isActive,
  onLogout,
  unreadChat,
}: MobileSidebarProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab") return;
      const panel = panelRef.current;
      if (!panel) return;
      const focusable = Array.from(
        panel.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = originalOverflow;
      if (previous && previous !== document.body) {
        previous.focus();
      } else {
        document
          .querySelector<HTMLButtonElement>(
            'button[aria-controls="mobile-sidebar"]',
          )
          ?.focus();
      }
    };
  }, [open, onClose]);

  const groups: { title: string; links: SidebarLink[] }[] = [
    { title: "Menu Utama", links: mainLinks },
    { title: "Informasi", links: infoLinks },
  ];
  if (account?.role === "ADMIN") {
    groups.push({ title: "Area Admin", links: adminLinks });
  } else if (account?.role === "SELLER") {
    groups.push({ title: "Area Penjual", links: sellerWorkspaceLinks });
  } else if (account?.role === "BUYER") {
    groups.push({ title: "Akun Pembeli", links: buyerWorkspaceLinks });
  }

  function linkClass(active: boolean) {
    return `flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors ${
      active
        ? "bg-accent-500/20 text-accent-200"
        : "text-brand-100 hover:bg-white/10 hover:text-white"
    }`;
  }

  return (
    <div
      className={`fixed inset-0 z-50 lg:hidden ${open ? "" : "pointer-events-none"}`}
      aria-hidden={!open}
    >
      <div
        onClick={onClose}
        aria-hidden="true"
        className={`absolute inset-0 bg-brand-900/60 transition-opacity duration-300 ${
          open ? "opacity-100" : "opacity-0"
        }`}
      />
      <div
        ref={panelRef}
        id="mobile-sidebar"
        role="dialog"
        aria-modal="true"
        aria-label="Menu navigasi"
        inert={!open}
        className={`absolute inset-y-0 left-0 flex h-[100dvh] w-[85%] max-w-[360px] flex-col bg-brand-600 text-white shadow-2xl transition-transform duration-300 ease-out ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3">
          <Link
            href="/"
            onClick={onClose}
            className="rounded-sm font-heading text-xl font-bold tracking-[0.08em]"
            aria-label="AUTONEX, beranda"
          >
            AUTONEX
          </Link>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Tutup menu"
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-brand-100 hover:bg-white/10 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-300"
          >
            <X aria-hidden="true" size={20} />
          </button>
        </div>
        <nav
          aria-label="Navigasi seluler"
          className="flex-1 overflow-y-auto overscroll-contain px-3 py-4"
        >
          {groups.map((group) => (
            <div key={group.title} className="mb-5 last:mb-0">
              <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-brand-300">
                {group.title}
              </p>
              <ul className="grid gap-1">
                {group.links.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item.activeHref ?? item.href);
                  return (
                    <li key={`${group.title}-${item.label}`}>
                      <Link
                        href={item.href}
                        onClick={onClose}
                        aria-current={active ? "page" : undefined}
                        className={linkClass(active)}
                      >
                        <Icon
                          aria-hidden="true"
                          size={18}
                          className={
                            active ? "text-accent-300" : "text-brand-300"
                          }
                        />
                        {item.label}
                        {item.href === "/chat" ? (
                          <UnreadBadge count={unreadChat} className="ml-auto" />
                        ) : null}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
          <div>
            <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-brand-300">
              Akun
            </p>
            {account ? (
              <ul className="grid gap-1">
                <li>
                  <Link
                    href={homePath}
                    onClick={onClose}
                    className={linkClass(false)}
                  >
                    <User
                      aria-hidden="true"
                      size={18}
                      className="text-brand-300"
                    />
                    <span className="min-w-0">
                      <span className="block truncate">Akun saya</span>
                      <span className="block truncate text-xs font-normal text-brand-300">
                        {account.name} · {roleLabel}
                      </span>
                    </span>
                  </Link>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onLogout}
                    className="flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-left text-sm font-medium text-brand-100 transition-colors hover:bg-white/10 hover:text-white"
                  >
                    <LogOut
                      aria-hidden="true"
                      size={18}
                      className="text-brand-300"
                    />
                    Keluar
                  </button>
                </li>
              </ul>
            ) : (
              <Link
                href="/masuk"
                onClick={onClose}
                className="flex min-h-11 items-center gap-3 rounded-lg bg-accent-500 px-3 text-sm font-semibold text-white transition-colors hover:bg-accent-600"
              >
                <LogIn aria-hidden="true" size={18} />
                Login/daftar
              </Link>
            )}
          </div>
        </nav>
      </div>
    </div>
  );
}
