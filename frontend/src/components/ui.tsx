import {
  useId,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
} from "react";
import Link from "next/link";
import Image from "next/image";
import { CarFront, ChevronDown } from "lucide-react";
import { carHref, formatNumber, formatRupiah, type Car } from "@/lib/data";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "quiet" | "danger";
  loading?: boolean;
};
export function Button({
  className = "",
  variant = "primary",
  loading = false,
  disabled,
  children,
  ...props
}: ButtonProps) {
  const colors = {
    primary:
      "border-accent-500 bg-accent-500 text-white hover:bg-accent-600 active:bg-accent-700",
    secondary:
      "border-brand-600 bg-white text-brand-600 hover:bg-brand-50 active:bg-brand-100",
    quiet:
      "border-transparent bg-transparent text-brand-600 hover:bg-brand-50 active:bg-brand-100",
    danger:
      "border-red-700 bg-red-700 text-white hover:bg-red-800 active:bg-red-900",
  };
  return (
    <button
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-500 disabled:cursor-not-allowed disabled:opacity-50 ${colors[variant]} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? "Memproses..." : children}
    </button>
  );
}

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
  hint?: string;
  prefix?: string;
};
export function Input({
  label,
  id,
  error,
  hint,
  prefix,
  className = "",
  ...props
}: InputProps) {
  const generatedId = useId();
  const inputId = id ?? props.name ?? generatedId;
  const descriptionId = `${inputId}-description`;
  return (
    <label
      className="grid content-start gap-1.5 text-sm font-medium text-brand-600"
      htmlFor={inputId}
    >
      {label}
      <div className="relative">
        {prefix ? (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-normal text-brand-400"
          >
            {prefix}
          </span>
        ) : null}
        <input
          id={inputId}
          aria-invalid={Boolean(error)}
          aria-describedby={error || hint ? descriptionId : undefined}
          className={`min-h-11 w-full rounded-lg border ${error ? "border-red-700" : "border-silver"} bg-white ${prefix ? "pl-9 pr-3" : "px-3"} text-brand-900 placeholder:text-brand-300 focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-100 disabled:cursor-not-allowed disabled:bg-brand-50 ${className}`}
          {...props}
        />
      </div>
      {error ? (
        <span className="text-xs font-normal text-red-700" id={descriptionId}>
          {error}
        </span>
      ) : hint ? (
        <span className="text-xs font-normal text-brand-400" id={descriptionId}>
          {hint}
        </span>
      ) : null}
    </label>
  );
}

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  label: string;
  children: ReactNode;
};
export function Select({
  label,
  id,
  children,
  className = "",
  ...props
}: SelectProps) {
  const generatedId = useId();
  const selectId = id ?? props.name ?? generatedId;
  return (
    <label
      className="grid gap-1.5 text-sm font-medium text-brand-600"
      htmlFor={selectId}
    >
      {label}
      <div className="relative">
        <select
          id={selectId}
          className={`min-h-11 w-full appearance-none truncate rounded-lg border border-silver bg-white pl-3 pr-10 text-brand-900 focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-100 disabled:cursor-not-allowed disabled:bg-brand-50 ${className}`}
          {...props}
        >
          {children}
        </select>
        <ChevronDown
          size={16}
          aria-hidden="true"
          className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-brand-400"
        />
      </div>
    </label>
  );
}

export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`motion-card rounded-2xl border border-silver bg-white p-5 shadow-card sm:p-6 ${className}`}
    >
      {children}
    </section>
  );
}
export function Badge({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "neutral" | "blue" | "green" | "amber" | "red";
}) {
  const tones = {
    neutral: "bg-brand-100 text-brand-600",
    blue: "bg-accent-50 text-accent-700",
    green: "bg-green-50 text-green-800",
    amber: "bg-amber-50 text-amber-800",
    red: "bg-red-50 text-red-800",
  };
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${tones[tone]}`}
    >
      {children}
    </span>
  );
}
export function UnreadBadge({
  count,
  className = "",
}: {
  count: number;
  className?: string;
}) {
  if (count <= 0) return null;
  return (
    <span
      aria-label={`${count} pesan belum dibaca`}
      className={`inline-flex min-w-5 shrink-0 items-center justify-center rounded-full bg-red-600 px-1.5 text-[11px] font-bold leading-5 text-white ${className}`}
    >
      {count > 99 ? "99+" : count}
    </span>
  );
}
export function PageTitle({
  title,
  description,
  action,
  className = "mb-7",
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`${className} flex flex-col justify-between gap-4 sm:flex-row sm:items-end`}
    >
      <div>
        <h1 className="text-3xl font-bold leading-tight text-brand-600 sm:text-5xl">
          {title}
        </h1>
        {description ? (
          <p className="mt-2 max-w-2xl text-brand-400">{description}</p>
        ) : null}
      </div>
      {action}
    </div>
  );
}
export function EmptyState({
  title,
  description,
  href,
  action,
}: {
  title: string;
  description: string;
  href?: string;
  action?: string;
}) {
  return (
    <div className="motion-card rounded-2xl border border-dashed border-silver bg-white px-6 py-12 text-center">
      <h2 className="text-lg font-semibold text-brand-600">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-brand-400">
        {description}
      </p>
      {href && action ? (
        <Link
          className="mt-5 inline-flex min-h-11 items-center justify-center rounded-lg bg-accent-500 px-4 text-sm font-semibold text-white hover:bg-accent-600"
          href={href}
        >
          {action}
        </Link>
      ) : null}
    </div>
  );
}
export function CarArtwork({
  name,
  className = "",
  src,
  alt,
  objectPosition,
}: {
  name: string;
  className?: string;
  src?: string;
  alt?: string;
  objectPosition?: string;
}) {
  if (src)
    return (
      <Image
        src={src}
        alt={alt ?? name}
        width={930}
        height={620}
        sizes="(max-width: 768px) 100vw, 50vw"
        style={objectPosition ? { objectPosition } : undefined}
        className={`aspect-[16/10] w-full object-cover ${className}`}
      />
    );
  return (
    <div
      role="img"
      aria-label={`Foto contoh belum tersedia untuk ${name}`}
      className={`flex aspect-[16/10] items-center justify-center overflow-hidden bg-brand-100 text-brand-300 ${className}`}
    >
      <div className="flex flex-col items-center gap-2">
        <CarFront aria-hidden="true" size={42} strokeWidth={1.35} />
        <span className="text-xs font-medium text-brand-400">
          Foto belum tersedia
        </span>
      </div>
    </div>
  );
}
export function CarCard({
  car,
  featured = false,
}: {
  car: Car;
  featured?: boolean;
}) {
  return (
    <article
      className={`motion-card flex h-full flex-col overflow-hidden rounded-2xl border border-silver bg-white shadow-card ${featured ? "md:col-span-2 md:grid md:grid-cols-[1.2fr_0.8fr]" : ""}`}
    >
      <Link
        className="block shrink-0"
        href={carHref(car.slug)}
        aria-label={`Lihat ${car.brand} ${car.model} ${car.year}`}
      >
        <CarArtwork
          name={`${car.brand} ${car.model} ${car.year}`}
          src={car.image}
          alt={`${car.brand} ${car.model} ${car.year} tampak depan`}
          objectPosition={car.imagePosition}
          className={featured ? "md:h-full md:min-h-56" : ""}
        />
      </Link>
      <div className="flex flex-1 flex-col p-3 sm:p-5">
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <Badge>{car.transmission}</Badge>
          <span className="text-xs text-brand-400 sm:text-sm">
            {car.year} · {car.city}
          </span>
        </div>
        <h2 className="mt-2 text-sm font-bold leading-snug text-brand-600 sm:mt-3 sm:text-xl">
          <Link className="hover:text-accent-600" href={carHref(car.slug)}>
            {car.brand} {car.model}
          </Link>
        </h2>
        <p className="mt-1 text-xs text-brand-400 sm:text-sm">
          {formatNumber(car.mileage)} km
        </p>
        <p className="mt-2 text-sm font-bold tracking-tight text-brand-900 sm:mt-4 sm:text-lg sm:tracking-normal">
          {formatRupiah(car.price)}
        </p>
        <Link
          className="mt-auto inline-flex min-h-11 items-center pt-2 text-sm font-semibold text-accent-600 hover:text-accent-700 sm:pt-4"
          href={carHref(car.slug)}
        >
          Lihat detail
        </Link>
      </div>
    </article>
  );
}
