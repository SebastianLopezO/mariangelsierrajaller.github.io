/**
 * Smoothly counts integer figures marked with data-count="true" the first time they enter view.
 * Elements already visible at settle time stay static; prefers-reduced-motion disables animation.
 */

const COUNT_MS = 1100;

export interface Figure {
  prefix: string;
  value: number;
  separator: string;
  suffix: string;
}

export const parseFigure = (text: string): Figure | null => {
  const match = /^(\D*)(\d{1,3}(?:[.,\s]\d{3})+|\d+)(\D*)$/.exec(text.trim());
  if (!match) return null;
  const [, prefix, digits, suffix] = match;
  return {
    prefix,
    value: Number(digits.replace(/\D/g, "")),
    separator: /\D/.exec(digits)?.[0] ?? "",
    suffix,
  };
};

export const formatFigure = (value: number, separator: string) =>
  separator ? String(value).replace(/\B(?=(\d{3})+$)/g, separator) : String(value);

function run(element: Element) {
  const node = element.firstChild;
  if (!(node instanceof Text) || element.childNodes.length !== 1) return;
  const text = node.data;
  const figure = parseFigure(text);
  if (!figure || figure.value === 0) return;

  const start = performance.now();
  let shown = text;
  const frame = (now: number) => {
    if (node.data !== shown && node.data !== text) return;
    const progress = Math.min((now - start) / COUNT_MS, 1);
    const eased = 1 - (1 - progress) ** 3;
    shown =
      progress < 1
        ? `${figure.prefix}${formatFigure(Math.round(figure.value * eased), figure.separator)}${figure.suffix}`
        : text;
    node.data = shown;
    if (progress < 1) requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

export function countUpFigures(): () => void {
  if (
    typeof IntersectionObserver === "undefined" ||
    typeof window === "undefined" ||
    (typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches)
  ) {
    return () => undefined;
  }

  const waiting = new WeakSet<Element>();
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) {
        waiting.add(entry.target);
        continue;
      }
      observer.unobserve(entry.target);
      if (waiting.has(entry.target)) run(entry.target);
    }
  });

  for (const element of document.querySelectorAll("[data-count]")) {
    observer.observe(element);
  }

  return () => observer.disconnect();
}
