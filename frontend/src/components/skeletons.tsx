import type { ReactNode } from "react";

type SkeletonProps = {
  className?: string;
};

export function Skeleton({ className = "" }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={`autonex-skeleton rounded-md ${className}`}
    />
  );
}

export function SkeletonRegion({
  label = "Memuat konten...",
  className = "",
  children,
}: {
  label?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className={className}
    >
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}

function SkeletonCard({
  className = "",
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={`rounded-2xl border border-silver bg-white p-5 shadow-card sm:p-6 ${className}`}
    >
      {children}
    </div>
  );
}

function FieldSkeleton({ labelWidth = "w-24" }: { labelWidth?: string }) {
  return (
    <div className="grid gap-1.5">
      <Skeleton className={`h-4 ${labelWidth}`} />
      <Skeleton className="h-11 w-full rounded-lg" />
    </div>
  );
}

export function PageLoadingSkeleton() {
  return (
    <SkeletonRegion
      label="Memuat halaman AUTONEX..."
      className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8"
    >
      <div className="mb-6 space-y-3">
        <Skeleton className="h-8 w-56 sm:h-10 sm:w-72" />
        <Skeleton className="h-4 w-full max-w-md" />
      </div>
      <div className="mb-6 flex flex-wrap gap-3">
        <Skeleton className="h-11 w-full rounded-lg sm:max-w-md" />
        <Skeleton className="h-11 w-32 rounded-lg" />
        <Skeleton className="h-11 w-32 rounded-lg" />
      </div>
      <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="overflow-hidden rounded-2xl border border-silver bg-white shadow-card"
          >
            <Skeleton className="aspect-[16/10] w-full rounded-none" />
            <div className="space-y-2 p-3 sm:p-5">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-5 w-28" />
            </div>
          </div>
        ))}
      </div>
    </SkeletonRegion>
  );
}

export function SellerListingsSkeleton() {
  return (
    <SkeletonRegion label="Memuat daftar iklan...">
      <div className="mb-4 grid grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)_minmax(0,1.27fr)] gap-1.5 sm:flex sm:gap-3">
        <Skeleton className="h-11 rounded-lg sm:flex-1" />
        <Skeleton className="h-11 rounded-lg sm:w-36" />
        <Skeleton className="h-11 rounded-lg sm:w-36" />
      </div>
      <Skeleton className="mb-2 h-3 w-44" />
      <div className="hidden overflow-hidden rounded-2xl border border-silver bg-white md:block">
        <div className="flex items-center gap-4 bg-brand-50 p-4">
          {["w-24", "w-16", "w-16", "w-12", "w-12", "w-16", "w-12"].map(
            (width, index) => (
              <Skeleton key={index} className={`h-3 ${width}`} />
            ),
          )}
        </div>
        <div className="divide-y divide-silver">
          {Array.from({ length: 5 }).map((_, row) => (
            <div key={row} className="flex items-center gap-4 p-4">
              <Skeleton className="h-4 flex-1" />
              <Skeleton className="h-6 w-16 rounded-full" />
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-4 w-8" />
              <Skeleton className="h-4 w-8" />
              <Skeleton className="h-4 w-8" />
              <Skeleton className="h-4 w-16" />
            </div>
          ))}
        </div>
      </div>
      <div className="grid gap-3 md:hidden">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="rounded-2xl border border-silver bg-white p-4 shadow-card"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1 space-y-2">
                <Skeleton className="h-5 w-2/3" />
                <Skeleton className="h-4 w-1/3" />
              </div>
              <Skeleton className="h-6 w-16 rounded-full" />
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2 border-t border-silver pt-3">
              {Array.from({ length: 3 }).map((__, stat) => (
                <div key={stat} className="space-y-1.5">
                  <Skeleton className="h-3 w-16" />
                  <Skeleton className="h-4 w-8" />
                </div>
              ))}
            </div>
            <Skeleton className="mt-3 h-4 w-20" />
          </div>
        ))}
      </div>
    </SkeletonRegion>
  );
}

export function SellerEditSkeleton() {
  return (
    <SkeletonRegion
      label="Memuat iklan..."
      className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_280px]"
    >
      <div className="grid gap-6">
        <SkeletonCard>
          <div className="flex items-center justify-between gap-3">
            <Skeleton className="h-6 w-40" />
            <Skeleton className="h-6 w-16 rounded-full" />
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <FieldSkeleton labelWidth="w-20" />
            <FieldSkeleton labelWidth="w-24" />
            <FieldSkeleton labelWidth="w-16" />
            <FieldSkeleton labelWidth="w-28" />
          </div>
          <Skeleton className="mt-5 h-11 w-32 rounded-lg" />
        </SkeletonCard>
        <SkeletonCard>
          <Skeleton className="h-6 w-36" />
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="aspect-[4/3] w-full rounded-lg" />
            ))}
          </div>
          <Skeleton className="mt-4 h-11 w-36 rounded-lg" />
        </SkeletonCard>
        <SkeletonCard>
          <Skeleton className="h-6 w-44" />
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="grid gap-1.5">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-24 w-full rounded-lg" />
              </div>
            ))}
          </div>
          <Skeleton className="mt-5 h-11 w-36 rounded-lg" />
        </SkeletonCard>
      </div>
      <div className="grid content-start gap-6">
        <SkeletonCard>
          <Skeleton className="h-5 w-32" />
          <div className="mt-4 grid gap-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="flex items-center justify-between gap-3">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-5 w-10" />
              </div>
            ))}
          </div>
        </SkeletonCard>
        <SkeletonCard>
          <Skeleton className="h-5 w-28" />
          <div className="mt-4 space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
          </div>
        </SkeletonCard>
      </div>
    </SkeletonRegion>
  );
}

export function LeadsSkeleton() {
  return (
    <SkeletonRegion label="Memuat calon pembeli...">
      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
        {Array.from({ length: 5 }).map((_, index) => (
          <div
            key={index}
            className="rounded-2xl border border-silver bg-white p-3 shadow-card"
          >
            <Skeleton className="h-3 w-20" />
            <Skeleton className="mt-2 h-6 w-10" />
          </div>
        ))}
      </div>
      <div className="grid gap-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <SkeletonCard key={index}>
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
              <div className="min-w-0 flex-1 space-y-2">
                <Skeleton className="h-5 w-40" />
                <Skeleton className="h-4 w-56 max-w-full" />
                <div className="flex gap-1.5">
                  <Skeleton className="h-6 w-16 rounded-full" />
                  <Skeleton className="h-6 w-20 rounded-full" />
                </div>
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </div>
              <Skeleton className="h-4 w-20" />
            </div>
          </SkeletonCard>
        ))}
      </div>
    </SkeletonRegion>
  );
}

export function OffersSkeleton() {
  return (
    <SkeletonRegion label="Memuat penawaran masuk..." className="grid gap-3">
      {Array.from({ length: 3 }).map((_, index) => (
        <SkeletonCard key={index}>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="min-w-0 flex-1 space-y-2">
              <Skeleton className="h-3 w-48 max-w-full" />
              <Skeleton className="h-6 w-32" />
              <Skeleton className="h-3 w-56 max-w-full" />
              <Skeleton className="h-3 w-40" />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Skeleton className="h-6 w-16 rounded-full" />
              <Skeleton className="h-11 w-20 rounded-lg" />
              <Skeleton className="h-11 w-20 rounded-lg" />
            </div>
          </div>
        </SkeletonCard>
      ))}
    </SkeletonRegion>
  );
}

export function ProfileFormSkeleton({
  label = "Memuat profil...",
}: {
  label?: string;
}) {
  return (
    <SkeletonRegion label={label}>
      <SkeletonCard className="max-w-2xl">
        <div className="grid gap-4">
          <FieldSkeleton labelWidth="w-16" />
          <FieldSkeleton labelWidth="w-28" />
          <FieldSkeleton labelWidth="w-32" />
          <Skeleton className="h-11 w-full rounded-lg sm:w-40" />
        </div>
      </SkeletonCard>
    </SkeletonRegion>
  );
}

export function WishlistSkeleton() {
  return (
    <SkeletonRegion
      label="Memuat wishlist..."
      className="grid gap-4 lg:grid-cols-2"
    >
      {Array.from({ length: 2 }).map((_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-2xl border border-silver bg-white shadow-card"
        >
          <Skeleton className="aspect-[16/10] w-full rounded-none" />
          <div className="space-y-3 p-5">
            <Skeleton className="h-5 w-2/3" />
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-5 w-32" />
            <div className="flex flex-wrap gap-2 pt-1">
              <Skeleton className="h-11 w-24 rounded-lg" />
              <Skeleton className="h-11 w-36 rounded-lg" />
            </div>
          </div>
        </div>
      ))}
    </SkeletonRegion>
  );
}

export function ActivityRowsSkeleton() {
  return (
    <SkeletonRegion
      label="Memuat riwayat penawaran..."
      className="mt-4 divide-y divide-silver"
    >
      {Array.from({ length: 3 }).map((_, index) => (
        <div
          key={index}
          className="flex flex-col justify-between gap-2 py-3 sm:flex-row sm:items-center"
        >
          <div className="min-w-0 flex-1 space-y-2">
            <Skeleton className="h-4 w-48 max-w-full" />
            <Skeleton className="h-3 w-64 max-w-full" />
            <Skeleton className="h-3 w-52 max-w-full" />
          </div>
          <Skeleton className="h-6 w-20 rounded-full" />
        </div>
      ))}
    </SkeletonRegion>
  );
}

export function ChatListSkeleton() {
  return (
    <SkeletonRegion
      label="Memuat percakapan..."
      className="divide-y divide-silver"
    >
      {Array.from({ length: 4 }).map((_, index) => (
        <div
          key={index}
          className="flex flex-col justify-between gap-1 py-3 sm:flex-row sm:items-center sm:px-3"
        >
          <div className="min-w-0 flex-1 space-y-2">
            <Skeleton className="h-4 w-1/2 max-w-72" />
            <Skeleton className="h-3 w-3/4 max-w-md" />
          </div>
          <Skeleton className="h-3 w-14 shrink-0" />
        </div>
      ))}
    </SkeletonRegion>
  );
}

export function ChatRoomSkeleton() {
  const bubbles = [
    { mine: false, width: "w-2/3" },
    { mine: true, width: "w-1/2" },
    { mine: false, width: "w-3/5" },
    { mine: true, width: "w-2/5" },
    { mine: false, width: "w-1/2" },
  ];
  return (
    <SkeletonRegion label="Memuat percakapan...">
      <div className="mb-5">
        <Skeleton className="h-4 w-36" />
        <div className="mt-3 space-y-2">
          <Skeleton className="h-8 w-72 max-w-[85%]" />
          <Skeleton className="h-4 w-56 max-w-[70%]" />
        </div>
        <Skeleton className="mt-4 h-4 w-28" />
      </div>
      <div className="flex min-h-[520px] flex-col rounded-2xl border border-silver bg-white shadow-card">
        <div className="flex-1 space-y-4 p-4 sm:p-6">
          {bubbles.map((bubble, index) => (
            <div
              key={index}
              className={`flex ${bubble.mine ? "justify-end" : "justify-start"}`}
            >
              <Skeleton
                className={`h-14 ${bubble.width} max-w-sm rounded-2xl`}
              />
            </div>
          ))}
        </div>
        <div className="flex items-end gap-2 border-t border-silver p-4 sm:p-6">
          <Skeleton className="h-11 flex-1 rounded-lg" />
          <Skeleton className="h-11 w-20 rounded-lg" />
        </div>
      </div>
    </SkeletonRegion>
  );
}

function AdminTableSkeleton({
  columns,
  rows = 5,
}: {
  columns: string[];
  rows?: number;
}) {
  return (
    <>
      <div className="hidden overflow-hidden rounded-2xl border border-silver bg-white shadow-card md:block">
        <div className="flex items-center gap-4 bg-brand-50 px-6 py-4">
          {columns.map((width, index) => (
            <Skeleton key={index} className={`h-3 ${width}`} />
          ))}
        </div>
        <div className="divide-y divide-silver">
          {Array.from({ length: rows }).map((_, row) => (
            <div key={row} className="flex items-center gap-4 px-6 py-4">
              {columns.map((width, index) => (
                <Skeleton
                  key={index}
                  className={`h-4 ${width} ${index === 0 ? "flex-1" : ""}`}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className="grid gap-3 md:hidden">
        {Array.from({ length: Math.min(rows, 4) }).map((_, row) => (
          <div
            key={row}
            className="rounded-2xl border border-silver bg-white p-4 shadow-card"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1 space-y-2">
                <Skeleton className="h-5 w-2/3" />
                <Skeleton className="h-4 w-1/2" />
              </div>
              <Skeleton className="h-6 w-20 rounded-full" />
            </div>
            <div className="mt-3 flex gap-2 border-t border-silver pt-3">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-4 w-24" />
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

export function AdminUsersSkeleton() {
  return (
    <SkeletonRegion label="Memuat data pengguna...">
      <AdminTableSkeleton
        columns={["w-2/5", "w-14", "w-14", "w-20", "w-20"]}
      />
    </SkeletonRegion>
  );
}

export function AdminBrandsSkeleton() {
  return (
    <SkeletonRegion label="Memuat master merk..." className="grid gap-3">
      {Array.from({ length: 5 }).map((_, index) => (
        <div
          key={index}
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-silver bg-white p-4 shadow-card"
        >
          <div className="min-w-0 flex-1 space-y-2">
            <Skeleton className="h-5 w-36" />
            <Skeleton className="h-3 w-24" />
          </div>
          <div className="flex gap-2">
            <Skeleton className="h-11 w-20 rounded-lg" />
            <Skeleton className="h-11 w-20 rounded-lg" />
          </div>
        </div>
      ))}
    </SkeletonRegion>
  );
}

export function AdminNewsletterSkeleton() {
  return (
    <SkeletonRegion label="Memuat daftar newsletter...">
      <AdminTableSkeleton columns={["w-1/2", "w-28", "w-24"]} />
    </SkeletonRegion>
  );
}

export function BannersSkeleton() {
  return (
    <SkeletonRegion label="Memuat banner..." className="grid gap-3">
      {Array.from({ length: 3 }).map((_, index) => (
        <div
          key={index}
          className="rounded-2xl border border-silver bg-white p-4 shadow-card"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <Skeleton className="aspect-[2/1] w-full rounded-lg sm:w-48" />
            <div className="min-w-0 flex-1 space-y-2">
              <div className="flex items-center gap-2">
                <Skeleton className="h-6 w-16 rounded-full" />
                <Skeleton className="h-6 w-14 rounded-full" />
              </div>
              <Skeleton className="h-5 w-2/3" />
              <Skeleton className="h-4 w-full" />
              <div className="flex flex-wrap gap-2 pt-1">
                <Skeleton className="h-11 w-24 rounded-lg" />
                <Skeleton className="h-11 w-24 rounded-lg" />
              </div>
            </div>
          </div>
        </div>
      ))}
    </SkeletonRegion>
  );
}

export function ArticlesSkeleton() {
  return (
    <SkeletonRegion label="Memuat artikel..." className="grid gap-3">
      {Array.from({ length: 4 }).map((_, index) => (
        <div
          key={index}
          className="rounded-2xl border border-silver bg-white p-4 shadow-card"
        >
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
            <div className="min-w-0 flex-1 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <Skeleton className="h-6 w-20 rounded-full" />
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-3 w-16" />
              </div>
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
            </div>
            <div className="flex shrink-0 flex-wrap gap-2">
              <Skeleton className="h-11 w-16 rounded-lg" />
              <Skeleton className="h-11 w-20 rounded-lg" />
              <Skeleton className="h-11 w-20 rounded-lg" />
            </div>
          </div>
        </div>
      ))}
    </SkeletonRegion>
  );
}
