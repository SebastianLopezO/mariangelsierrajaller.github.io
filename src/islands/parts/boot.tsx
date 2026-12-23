import { onCleanup, onMount, type Component } from "solid-js";
import { useLanguage } from "@/context/language";
import { keepAnchorsInPlace } from "@/lib/anchors";
import { countUpFigures } from "@/lib/count-up";

const DIRECTION_PX = 6;

export const BootIsland: Component = () => {
  const { lang } = useLanguage();

  onMount(() => {
    if (typeof window === "undefined" || typeof document === "undefined") return;

    try {
      localStorage.setItem("portfolio.lang", lang());
    } catch {
      // Storage unavailable
    }
    const root = document.documentElement;
    root.dataset.hydrated = "true";

    const stopCountUp = countUpFigures();
    const fontsReady =
      typeof document.fonts !== "undefined" && document.fonts?.ready
        ? document.fonts.ready
        : Promise.resolve();
    const stopAnchors = keepAnchorsInPlace(fontsReady);

    let lastY = window.scrollY;
    const onScroll = () => {
      const now = Math.max(0, window.scrollY);
      if (Math.abs(now - lastY) < DIRECTION_PX) return;
      root.toggleAttribute("data-reading-down", now > lastY);
      lastY = now;
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    const prefetched = new Set<string>();

    const maybePrefetch = (target: EventTarget | null) => {
      if (!(target instanceof Element)) return;
      const anchor = target.closest("a[href]");
      if (!(anchor instanceof HTMLAnchorElement)) return;
      if (anchor.hasAttribute("download") || anchor.target === "_blank") return;

      let url: URL;
      try {
        url = new URL(anchor.href, window.location.origin);
      } catch {
        return;
      }

      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname) return;
      if (url.pathname.endsWith(".pdf")) return;

      const key = `${url.pathname}${url.search}`;
      if (prefetched.has(key)) return;
      prefetched.add(key);

      const link = document.createElement("link");
      link.rel = "prefetch";
      link.as = "document";
      link.href = key;
      document.head.appendChild(link);
    };

    const onPointerOver = (e: Event) => maybePrefetch(e.target);
    const onFocusIn = (e: Event) => maybePrefetch(e.target);

    document.addEventListener("pointerover", onPointerOver, { passive: true });
    document.addEventListener("focusin", onFocusIn, { passive: true });

    const sections = Array.from(document.querySelectorAll<HTMLElement>("main section[id]"));
    let observer: IntersectionObserver | null = null;
    let contactObserver: IntersectionObserver | null = null;

    if (typeof IntersectionObserver !== "undefined") {
      if (sections.length > 0) {
        const visibleRatios = new Map<string, number>();

        observer = new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              const id = (entry.target as HTMLElement).id;
              if (!id) continue;
              if (entry.isIntersecting) {
                visibleRatios.set(id, entry.intersectionRatio);
              } else {
                visibleRatios.delete(id);
              }
            }

            if (visibleRatios.size === 0) return;

            let topId = "";
            let topRatio = -1;
            for (const [id, ratio] of visibleRatios.entries()) {
              if (ratio > topRatio) {
                topRatio = ratio;
                topId = id;
              }
            }

            if (topId && root.dataset.activeSection !== topId) {
              root.dataset.activeSection = topId;
              window.dispatchEvent(new CustomEvent("portfolio:active-section", { detail: topId }));
            }
          },
          {
            rootMargin: "-18% 0px -52% 0px",
            threshold: [0.05, 0.25, 0.5],
          },
        );

        for (const section of sections) {
          observer.observe(section);
        }
      }

      const contactSection = document.getElementById("contact");
      if (contactSection) {
        contactObserver = new IntersectionObserver(([entry]) => {
          root.toggleAttribute("data-contact-visible", entry.isIntersecting);
        });
        contactObserver.observe(contactSection);
      }
    }

    onCleanup(() => {
      stopCountUp();
      stopAnchors();
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("pointerover", onPointerOver);
      document.removeEventListener("focusin", onFocusIn);
      observer?.disconnect();
      contactObserver?.disconnect();
      root.removeAttribute("data-reading-down");
      root.removeAttribute("data-contact-visible");
    });
  });

  return <span hidden aria-hidden="true" data-boot-island="true" />;
};
