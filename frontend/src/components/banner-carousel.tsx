"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type TouchEvent } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Banner } from "@/lib/banners";

const SWIPE_THRESHOLD = 40;
const AUTOPLAY_MS = 5000;

export function BannerCarousel({ banners }: { banners: Banner[] }) {
  const [index, setIndex] = useState(0);
  const [drag, setDrag] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [documentVisible, setDocumentVisible] = useState(
    () => typeof document === "undefined" || !document.hidden,
  );
  const startX = useRef(0);
  const startY = useRef(0);
  const dragging = useRef(false);
  const total = banners.length;

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handleChange = (event: MediaQueryListEvent) =>
      setReducedMotion(event.matches);
    query.addEventListener("change", handleChange);
    return () => query.removeEventListener("change", handleChange);
  }, []);

  useEffect(() => {
    const handleVisibility = () => setDocumentVisible(!document.hidden);
    document.addEventListener("visibilitychange", handleVisibility);
    return () =>
      document.removeEventListener("visibilitychange", handleVisibility);
  }, []);

  useEffect(() => {
    if (total < 2 || paused || reducedMotion || !documentVisible || drag !== 0)
      return;
    const timer = window.setTimeout(() => {
      setIndex((current) => (current + 1) % total);
    }, AUTOPLAY_MS);
    return () => window.clearTimeout(timer);
  }, [total, paused, reducedMotion, documentVisible, drag, index]);

  if (!total) return null;

  const active = Math.min(index, total - 1);

  function goTo(next: number) {
    if (total < 2) return;
    setIndex((next + total) % total);
  }

  function handleTouchStart(event: TouchEvent<HTMLDivElement>) {
    if (total < 2) return;
    const touch = event.touches[0];
    startX.current = touch.clientX;
    startY.current = touch.clientY;
    dragging.current = true;
  }

  function handleTouchMove(event: TouchEvent<HTMLDivElement>) {
    if (!dragging.current) return;
    const touch = event.touches[0];
    const deltaX = touch.clientX - startX.current;
    const deltaY = touch.clientY - startY.current;
    if (Math.abs(deltaY) > Math.abs(deltaX)) {
      dragging.current = false;
      setDrag(0);
      return;
    }
    setDrag(deltaX);
  }

  function handleTouchEnd() {
    if (!dragging.current) return;
    dragging.current = false;
    if (drag <= -SWIPE_THRESHOLD) goTo(active + 1);
    else if (drag >= SWIPE_THRESHOLD) goTo(active - 1);
    setDrag(0);
  }

  if (total === 0) return null;

  return (
    <section
      aria-label="Banner AUTONEX"
      aria-roledescription="carousel"
      className="relative w-full overflow-hidden bg-brand-50"
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") setPaused(true);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse") setPaused(false);
      }}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      onKeyDown={(event) => {
        if (event.key === "ArrowRight") {
          event.preventDefault();
          goTo(active + 1);
        } else if (event.key === "ArrowLeft") {
          event.preventDefault();
          goTo(active - 1);
        }
      }}
      tabIndex={total > 1 ? 0 : -1}
    >
      <div
        className="flex touch-pan-y"
        style={{
          transform: `translate3d(calc(${-active * 100}% + ${drag}px), 0, 0)`,
          transition: drag === 0 ? "transform 350ms ease-out" : "none",
        }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchEnd}
      >
        {banners.map((banner, position) => {
          const isActive = position === active;
          return (
            <div
              key={banner.id}
              role="group"
              aria-roledescription="slide"
              aria-label={`Banner ${position + 1} dari ${total}`}
              aria-hidden={!isActive}
              inert={!isActive}
              className="relative aspect-[2/1] w-full shrink-0 overflow-hidden"
            >
              {banner.href ? (
                <Link href={banner.href} className="relative block h-full w-full">
                  <Image
                    src={banner.image}
                    alt={banner.alt}
                    fill
                    sizes="100vw"
                    preload={position === 0}
                    className="object-cover"
                  />
                </Link>
              ) : (
                <Image
                  src={banner.image}
                  alt={banner.alt}
                  fill
                  sizes="100vw"
                  preload={position === 0}
                  className="object-cover"
                />
              )}
            </div>
          );
        })}
      </div>

      {total > 1 ? (
        <>
          <button
            type="button"
            aria-label="Banner sebelumnya"
            onClick={() => goTo(active - 1)}
            className="absolute left-3 top-1/2 hidden min-h-11 min-w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/80 text-brand-600 shadow-sm transition-colors hover:bg-white sm:inline-flex"
          >
            <ChevronLeft aria-hidden="true" size={20} />
          </button>
          <button
            type="button"
            aria-label="Banner berikutnya"
            onClick={() => goTo(active + 1)}
            className="absolute right-3 top-1/2 hidden min-h-11 min-w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/80 text-brand-600 shadow-sm transition-colors hover:bg-white sm:inline-flex"
          >
            <ChevronRight aria-hidden="true" size={20} />
          </button>
          <div className="absolute inset-x-0 bottom-3 flex items-center justify-center gap-2">
            {banners.map((banner, position) => (
              <button
                key={banner.id}
                type="button"
                aria-label={`Tampilkan banner ${position + 1}`}
                aria-current={position === active ? "true" : undefined}
                onClick={() => goTo(position)}
                className={`h-2.5 rounded-full transition-all ${
                  position === active
                    ? "w-6 bg-white"
                    : "w-2.5 bg-white/60 hover:bg-white/80"
                }`}
              />
            ))}
          </div>
          <p aria-live="polite" className="sr-only">
            Banner {active + 1} dari {total}
          </p>
        </>
      ) : null}
    </section>
  );
}
