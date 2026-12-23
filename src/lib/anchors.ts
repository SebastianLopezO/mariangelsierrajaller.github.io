/*
 * In-page anchor travel and post-font hash settling.
 * Sections below the fold may shift slightly as webfonts load or islands hydrate.
 * Intercepting same-page #hash clicks ensures smooth scroll arrival with accurate header offset,
 * locks the target briefly to absorb reflow, and yields immediately to any user scroll/input event.
 */
const HOLD_FRAMES = 14;
const TRIP_LIMIT_MS = 2200;
const USER_INPUT_EVENTS = ["wheel", "touchstart", "keydown", "pointerdown"] as const;

function headerOffset(target: HTMLElement): number {
  const margin = parseFloat(getComputedStyle(target).scrollMarginTop);
  if (Number.isFinite(margin) && margin > 0) return margin;
  const padding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop);
  return Number.isFinite(padding) ? padding : 0;
}

export function resolveHashTarget(hash: string): HTMLElement | null {
  if (!hash || !hash.startsWith("#")) return null;
  let id: string;
  try {
    id = decodeURIComponent(hash.slice(1));
  } catch {
    return null;
  }
  return id ? document.getElementById(id) : null;
}

function offsetOf(target: HTMLElement): number {
  return target.getBoundingClientRect().top - headerOffset(target);
}

export function keepAnchorsInPlace(fonts: Promise<unknown> = Promise.resolve()): () => void {
  if (typeof window === "undefined" || typeof document === "undefined") return () => {};

  let generation = 0;
  let stopCurrentTrip: (() => void) | null = null;
  const root = document.documentElement;

  const cancelActive = () => {
    generation++;
    stopCurrentTrip?.();
  };

  const hold = (target: HTMLElement, onDone?: () => void) => {
    const current = generation;
    let frames = 0;
    const step = () => {
      if (current !== generation || !target.isConnected) {
        onDone?.();
        return;
      }
      const delta = offsetOf(target);
      if (Math.abs(delta) >= 1 && typeof window.scrollBy === "function") {
        window.scrollBy({ top: delta, behavior: "instant" });
      }
      if (++frames < HOLD_FRAMES && typeof requestAnimationFrame === "function") {
        requestAnimationFrame(step);
      } else {
        onDone?.();
      }
    };
    step();
  };

  const travel = (target: HTMLElement) => {
    stopCurrentTrip?.();
    const current = generation;
    root.dataset.traveling = "true";
    root.dataset.traveled = "true";
    let timer = 0;
    let finished = false;

    const cleanup = () => {
      if (finished) return;
      finished = true;
      window.removeEventListener("scrollend", arrive);
      window.clearTimeout(timer);
      if (stopCurrentTrip === cancel) stopCurrentTrip = null;
    };

    const release = () => {
      if (current === generation) delete root.dataset.traveling;
    };

    const cancel = () => {
      cleanup();
      delete root.dataset.traveling;
    };

    const arrive = () => {
      cleanup();
      if (current === generation) hold(target, release);
      else delete root.dataset.traveling;
    };

    stopCurrentTrip = cancel;
    const distance = offsetOf(target);
    if (Math.abs(distance) < 1 || typeof window.scrollBy !== "function") {
      arrive();
      return;
    }

    window.addEventListener("scrollend", arrive);
    timer = window.setTimeout(arrive, TRIP_LIMIT_MS);
    const reduced =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollBy({ top: distance, behavior: reduced ? "instant" : "smooth" });
  };

  const onClick = (event: MouseEvent) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }
    const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
    if (!(link instanceof HTMLAnchorElement) || !link.hash) return;
    if (
      link.origin !== window.location.origin ||
      link.pathname !== window.location.pathname ||
      link.search !== window.location.search
    ) {
      return;
    }
    const target = resolveHashTarget(link.hash);
    if (!target) return;

    event.preventDefault();
    if (window.location.hash !== link.hash) {
      window.history.pushState(window.history.state, "", link.hash);
    }
    target.focus({ preventScroll: true });
    travel(target);
  };

  for (const evt of USER_INPUT_EVENTS) {
    window.addEventListener(evt, cancelActive, { capture: true, passive: true });
  }
  document.addEventListener("click", onClick);

  const initialHash = window.location.hash;
  const initialTarget = resolveHashTarget(initialHash);
  if (initialTarget) {
    root.dataset.traveled = "true";
    const loaded = generation;
    hold(initialTarget);
    void fonts.then(() => {
      if (generation === loaded && window.location.hash === initialHash) {
        hold(resolveHashTarget(initialHash) ?? initialTarget);
      }
    });
  }

  return () => {
    cancelActive();
    for (const evt of USER_INPUT_EVENTS) {
      window.removeEventListener(evt, cancelActive, { capture: true });
    }
    document.removeEventListener("click", onClick);
    delete root.dataset.traveling;
  };
}
