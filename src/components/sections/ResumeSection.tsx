import { createEffect, createSignal, For, onMount, Show, type Component } from "solid-js";
import { RESUME_VARIANT_IDS, type ResumeVariantId } from "@/types/content";
import { useLanguage } from "@/context/language";
import { useRole } from "@/context/role";
import { getResumeVariant } from "@/content/shared/resume";
import { withBase } from "@/lib/base";
import { Section } from "@/components/layout/Section";
import {
  ArrowUpRightIcon,
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  DownloadIcon,
} from "@/components/ui/icons";

const SHEET_OFFSETS = [16, 8] as const;

export const ResumeSection: Component = () => {
  const { lang, copy } = useLanguage();
  const { role } = useRole();

  const initialVariant = (): ResumeVariantId =>
    role() === "admin" ? "admin" : role() === "tech" ? "tech" : "ats";

  const [selected, setSelected] = createSignal<ResumeVariantId>(initialVariant());

  createEffect(() => {
    const r = role();
    if (r === "admin" || r === "tech") {
      setSelected(r);
    }
  });

  onMount(() => {
    if (typeof Image === "undefined") return;
    for (const id of RESUME_VARIANT_IDS) {
      const img = new Image();
      img.src = withBase(getResumeVariant(lang(), id).previewPath);
    }
  });

  const resumeCopy = () => copy().resume;
  const activeShared = () => getResumeVariant(lang(), selected());
  const activeCopy = () => resumeCopy().variants[selected()];
  const currentIdx = () => RESUME_VARIANT_IDS.indexOf(selected());

  const stepVariant = (delta: number) => {
    const nextIdx =
      (currentIdx() + delta + RESUME_VARIANT_IDS.length) % RESUME_VARIANT_IDS.length;
    setSelected(RESUME_VARIANT_IDS[nextIdx]);
  };

  const onTabKeyDown = (e: KeyboardEvent, currentVariant: ResumeVariantId) => {
    const idx = RESUME_VARIANT_IDS.indexOf(currentVariant);
    let nextIdx = -1;
    if (e.key === "ArrowRight") nextIdx = (idx + 1) % RESUME_VARIANT_IDS.length;
    else if (e.key === "ArrowLeft")
      nextIdx = (idx - 1 + RESUME_VARIANT_IDS.length) % RESUME_VARIANT_IDS.length;
    else if (e.key === "Home") nextIdx = 0;
    else if (e.key === "End") nextIdx = RESUME_VARIANT_IDS.length - 1;

    if (nextIdx >= 0) {
      e.preventDefault();
      const nextId = RESUME_VARIANT_IDS[nextIdx];
      setSelected(nextId);
      if (typeof document !== "undefined") {
        document.getElementById(`resume-tab-${nextId}`)?.focus();
      }
    }
  };

  let startX = 0;
  let startY = 0;
  let swipedRecently = false;

  const beginGesture = (x: number, y: number) => {
    startX = x;
    startY = y;
    swipedRecently = false;
  };

  const finishGesture = (x: number, y: number) => {
    const dx = x - startX;
    const dy = y - startY;
    if (Math.abs(dx) > 38 && Math.abs(dx) > Math.abs(dy)) {
      swipedRecently = true;
      stepVariant(dx < 0 ? 1 : -1);
      window.setTimeout(() => {
        swipedRecently = false;
      }, 200);
    }
  };

  return (
    <Section
      id="resume"
      eyebrow={resumeCopy().eyebrow}
      title={resumeCopy().title}
      subtitle={resumeCopy().subtitle}
    >
      <div class="enter-each grid gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.95fr)] lg:items-center lg:gap-14">
        {/* Left column: variant switcher, editorial copy, highlights, and actions */}
        <div>
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div
              role="tablist"
              aria-label={resumeCopy().title}
              data-testid="resume-versions"
              class="flex flex-wrap gap-2"
            >
              <For each={RESUME_VARIANT_IDS}>
                {(variantId) => {
                  const active = () => selected() === variantId;
                  const vCopy = () => resumeCopy().variants[variantId];
                  return (
                    <button
                      type="button"
                      role="tab"
                      id={`resume-tab-${variantId}`}
                      aria-selected={active()}
                      tabindex={active() ? 0 : -1}
                      onClick={() => setSelected(variantId)}
                      onKeyDown={(e) => onTabKeyDown(e, variantId)}
                      class={`min-h-11 whitespace-nowrap rounded-full border px-4 text-sm font-semibold transition-colors ${
                        active()
                          ? "border-primary bg-primary text-on-primary"
                          : "border-border text-fg-muted hover:border-primary hover:text-primary"
                      }`}
                    >
                      {vCopy().label}
                    </button>
                  );
                }}
              </For>
            </div>
          </div>

          <div class="mt-6 flex flex-wrap items-center gap-2">
            <span class="rounded-full bg-surface-raised px-3 py-1 font-mono text-xs text-fg-muted">
              {activeCopy().badge}
            </span>
            <Show when={role() === selected()}>
              <span class="rounded-full border border-accent/40 px-3 py-1 font-mono text-xs text-accent">
                {resumeCopy().recommendedLabel}
              </span>
            </Show>
          </div>

          <h3 class="mt-4 font-display text-2xl text-fg">{activeCopy().label}</h3>
          <p class="mt-2 text-base leading-relaxed text-fg-muted sm:text-lg">
            {activeCopy().description}
          </p>

          <ul class="mt-6 space-y-2.5 border-y border-border py-5 text-sm text-fg-muted">
            <For each={activeCopy().highlights}>
              {(point) => (
                <li class="flex items-start gap-3">
                  <CheckIcon size={16} class="mt-0.5 shrink-0 text-primary" />
                  <span>{point}</span>
                </li>
              )}
            </For>
          </ul>

          <div class="mt-7 flex flex-wrap gap-3">
            <a
              href={withBase(activeShared().pdfPath)}
              download={activeShared().fileName}
              data-testid="resume-download"
              class="inline-flex h-12 items-center gap-2 whitespace-nowrap rounded-full bg-primary px-6 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-hover active:translate-y-px"
            >
              <DownloadIcon size={17} />
              <span>{resumeCopy().downloadLocalCta}</span>
            </a>

            <a
              href={activeShared().driveUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="resume-open"
              class="inline-flex h-12 items-center gap-2 whitespace-nowrap rounded-full border border-border-strong px-5 text-sm font-semibold text-fg transition-colors hover:border-primary hover:bg-surface-raised active:translate-y-px"
            >
              <span>{resumeCopy().viewDriveCta}</span>
              <ArrowUpRightIcon size={17} />
            </a>
          </div>

          <noscript>
            <ul class="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-sm text-fg-muted">
              <For each={RESUME_VARIANT_IDS}>
                {(id) => (
                  <li>
                    <a
                      href={withBase(getResumeVariant(lang(), id).pdfPath)}
                      download={getResumeVariant(lang(), id).fileName}
                      class="underline decoration-border-strong underline-offset-4 hover:text-primary"
                    >
                      {resumeCopy().variants[id].label}
                    </a>
                  </li>
                )}
              </For>
            </ul>
          </noscript>
        </div>

        {/* Right column: stacked-sheet swipeable document preview matching MyPortfolio */}
        <div
          class="mx-auto w-full max-w-sm touch-pan-y select-none space-y-5 lg:ml-auto"
          onTouchStart={(e) => {
            const t = e.touches[0];
            if (t) beginGesture(t.clientX, t.clientY);
          }}
          onTouchEnd={(e) => {
            const t = e.changedTouches[0];
            if (t) finishGesture(t.clientX, t.clientY);
          }}
          onPointerDown={(e) => {
            if (e.pointerType !== "touch") beginGesture(e.clientX, e.clientY);
          }}
          onPointerUp={(e) => {
            if (e.pointerType !== "touch") finishGesture(e.clientX, e.clientY);
          }}
        >
          <a
            href={withBase(activeShared().pdfPath)}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="resume-preview"
            onClick={(e) => {
              if (swipedRecently) e.preventDefault();
            }}
            class="group relative block"
            style={{ "padding-right": "16px", "padding-bottom": "16px" }}
          >
            <For each={SHEET_OFFSETS}>
              {(offset, idx) => (
                <span
                  aria-hidden="true"
                  class="absolute rounded-lg border border-border-strong bg-surface-raised shadow-card"
                  style={{
                    opacity: idx() === 0 ? 0.65 : 0.82,
                    top: `${offset}px`,
                    left: `${offset}px`,
                    right: `${16 - offset}px`,
                    bottom: `${16 - offset}px`,
                  }}
                />
              )}
            </For>
            <div class="relative overflow-hidden rounded-lg border border-border bg-surface-raised shadow-card">
              <img
                src={withBase(activeShared().previewPath)}
                alt={activeCopy().previewAlt}
                width={816}
                height={1056}
                loading="eager"
                decoding="async"
                draggable={false}
                class="resume-sheet block h-auto w-full transition-transform duration-300 group-hover:scale-[1.01]"
              />
            </div>
          </a>

          <div class="flex items-center justify-between gap-3">
            <div class="flex items-center gap-2">
              <button
                type="button"
                onClick={() => stepVariant(-1)}
                aria-label={lang() === "es" ? "Currículum anterior" : "Previous resume"}
                class="grid h-11 w-11 place-items-center rounded-full border border-border-strong text-fg transition-colors hover:bg-surface-raised"
              >
                <ChevronLeftIcon size={18} />
              </button>
              <span class="min-w-12 text-center font-mono text-xs text-fg-muted tabular-nums">
                {currentIdx() + 1} / {RESUME_VARIANT_IDS.length}
              </span>
              <button
                type="button"
                onClick={() => stepVariant(1)}
                aria-label={lang() === "es" ? "Siguiente currículum" : "Next resume"}
                class="grid h-11 w-11 place-items-center rounded-full border border-border-strong text-fg transition-colors hover:bg-surface-raised"
              >
                <ChevronRightIcon size={18} />
              </button>
            </div>

            <div class="flex items-center gap-1">
              <For each={RESUME_VARIANT_IDS}>
                {(variantId) => (
                  <button
                    type="button"
                    aria-label={resumeCopy().variants[variantId].label}
                    aria-pressed={selected() === variantId}
                    onClick={() => setSelected(variantId)}
                    class="inline-flex h-11 min-w-7 items-center justify-center px-1"
                  >
                    <span
                      class={`block h-2 rounded-full transition-all ${
                        selected() === variantId
                          ? "w-7 bg-primary"
                          : "w-2 bg-border-strong hover:bg-fg-muted"
                      }`}
                    />
                  </button>
                )}
              </For>
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
};
