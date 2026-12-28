"use client";

import { useEffect } from "react";

const STAGGER_MS = 120;
const MAX_DELAY_MS = 480;
const BUTTON_SELECTOR =
  'button:not(:disabled), [role="button"]:not([aria-disabled="true"]), a.rounded-lg[class*="bg-accent-"], a.rounded-lg[class*="bg-brand-600"], a.rounded-lg[class*="border-white/"]';

export function MotionController() {
  useEffect(() => {
    const root = document.documentElement;
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );

    const clickTimers = new WeakMap<HTMLElement, number>();
    const handleButtonClick = (event: MouseEvent) => {
      if (reducedMotion.matches) return;
      const target = event.target;
      if (!(target instanceof Element)) return;
      const button = target.closest(BUTTON_SELECTOR);
      if (!(button instanceof HTMLElement)) return;
      if (button instanceof HTMLButtonElement && button.disabled) return;

      const prevTimer = clickTimers.get(button);
      if (prevTimer) window.clearTimeout(prevTimer);

      button.classList.remove("is-button-clicked");
      void button.offsetWidth;
      button.classList.add("is-button-clicked");

      const cleanup = () => {
        button.classList.remove("is-button-clicked");
        clickTimers.delete(button);
      };
      button.addEventListener("animationend", cleanup, { once: true });
      clickTimers.set(button, window.setTimeout(cleanup, 320));
    };
    document.addEventListener("click", handleButtonClick);

    if (
      reducedMotion.matches ||
      typeof IntersectionObserver === "undefined"
    ) {
      root.classList.remove("motion-ready");
      return () => {
        document.removeEventListener("click", handleButtonClick);
      };
    }

    root.classList.add("motion-ready");
    root.dataset.motionReady = "true";

    const observed = new WeakSet<Element>();
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (left, right) =>
              left.boundingClientRect.top - right.boundingClientRect.top ||
              left.boundingClientRect.left - right.boundingClientRect.left,
          );

        visible.forEach((entry, index) => {
          const card = entry.target as HTMLElement;
          if (card.dataset.motionRevealed === "true") return;
          card.style.setProperty(
            "--motion-delay",
            `${Math.min(index * STAGGER_MS, MAX_DELAY_MS)}ms`,
          );
          card.dataset.motionRevealed = "true";
          card.classList.add("is-revealed");
          observer.unobserve(card);
        });
      },
      { rootMargin: "0px 0px -4% 0px", threshold: 0.01 },
    );

    function observe(card: Element) {
      if (
        observed.has(card) ||
        (card as HTMLElement).dataset.motionRevealed === "true"
      ) {
        return;
      }
      observed.add(card);
      observer.observe(card);
    }

    function scan(node: ParentNode | Element) {
      if (node instanceof Element && node.matches(".motion-card")) {
        observe(node);
      }
      node
        .querySelectorAll?.(".motion-card:not([data-motion-revealed='true'])")
        .forEach(observe);
    }

    scan(document);

    const mutations = new MutationObserver((records) => {
      for (const record of records) {
        record.addedNodes.forEach((node) => {
          if (node instanceof Element) scan(node);
        });
      }
    });
    mutations.observe(document.body, { childList: true, subtree: true });

    const handleReducedMotion = (event: MediaQueryListEvent) => {
      if (event.matches) {
        root.classList.remove("motion-ready");
        document.querySelectorAll(".motion-card").forEach((card) => {
          (card as HTMLElement).dataset.motionRevealed = "true";
          card.classList.add("is-revealed");
        });
      } else {
        root.classList.add("motion-ready");
      }
    };
    reducedMotion.addEventListener("change", handleReducedMotion);

    return () => {
      document.removeEventListener("click", handleButtonClick);
      observer.disconnect();
      mutations.disconnect();
      reducedMotion.removeEventListener("change", handleReducedMotion);
    };
  }, []);

  return null;
}
