import {
  createEffect,
  createMemo,
  createSignal,
  For,
  onCleanup,
  onMount,
  Show,
  type Component,
} from "solid-js";
import type { SkillGroupId, SpokenLanguageFact } from "@/types/content";
import { useLanguage } from "@/context/language";
import { useRole } from "@/context/role";
import { PROFILE } from "@/content/shared/profile";
import { SKILL_ART } from "@/content/shared/art";
import { withBase } from "@/lib/base";
import { orderedSkillGroupsForRole } from "@/lib/role-view";
import { Section } from "@/components/layout/Section";
import {
  ArrowRightIcon,
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  PauseIcon,
  PlayIcon,
} from "@/components/ui/icons";

const LANGUAGE_PROFICIENCY: Record<SpokenLanguageFact["id"], number> = {
  es: 100,
  en: 75,
  fr: 35,
  ko: 25,
};

/** How long each card faces the reader, its turn included (globals.css, .skill-ring turns in 1.1s). */
const STEP_MS = 3800;

/** Horizontal swipe threshold in pixels. */
const SWIPE_PX = 40;

const CONTROL_BUTTON =
  "grid size-11 place-items-center rounded-full border border-border-strong text-fg transition-colors hover:bg-surface-raised active:translate-y-px";

const ordinal = (index: number) => String(index + 1).padStart(2, "0");

export const SkillsSection: Component = () => {
  const { lang, copy } = useLanguage();
  const { role } = useRole();
  const [selectedGroup, setSelectedGroup] = createSignal<SkillGroupId | "all">("all");

  const skillsCopy = () => copy().skills;
  const groupOrder = createMemo(() => orderedSkillGroupsForRole(role()));
  const count = () => groupOrder().length;

  // Unbounded turn counter so the 3D ring always takes the shortest angular path.
  const [turn, setTurn] = createSignal(0);
  const [paused, setPaused] = createSignal(false);
  const [hovered, setHovered] = createSignal(false);
  const [focused, setFocused] = createSignal(false);
  const [inView, setInView] = createSignal(false);
  const [shown, setShown] = createSignal(true);
  const [status, setStatus] = createSignal("");

  const active = () => ((turn() % count()) + count()) % count();
  const activeGroupId = () => groupOrder()[active()];

  const offset = (index: number) => {
    const steps = (((index - active()) % count()) + count()) % count();
    return steps > count() / 2 ? steps - count() : steps;
  };

  const announce = () => {
    const id = activeGroupId();
    const title = skillsCopy().groups[id].title;
    setStatus(
      lang() === "es"
        ? `${title}, dominio ${active() + 1} de ${count()}`
        : `${title}, domain ${active() + 1} of ${count()}`,
    );
  };

  const move = (steps: number) => {
    if (steps === 0) return;
    setTurn((value) => value + steps);
    announce();
  };

  const focusDomain = (id: SkillGroupId) => {
    const idx = groupOrder().indexOf(id);
    if (idx !== -1) {
      const delta = offset(idx);
      if (delta !== 0) move(delta);
    }
    setSelectedGroup((current) => (current === id ? "all" : id));
  };

  const visibleGroups = () => {
    const current = selectedGroup();
    return current === "all" ? groupOrder() : groupOrder().filter((id) => id === current);
  };

  let root: HTMLDivElement | undefined;
  let toggle: HTMLButtonElement | undefined;
  let swiped = false;
  let start: { x: number; y: number } | null = null;

  onMount(() => {
    if (
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setPaused(true);
    }

    const onVisibility = () => setShown(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVisibility);

    const observer =
      typeof IntersectionObserver === "undefined"
        ? null
        : new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
            threshold: 0.3,
          });
    if (observer && root) observer.observe(root);
    else setInView(true);

    onCleanup(() => {
      observer?.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    });
  });

  createEffect(() => {
    turn();
    if (paused() || hovered() || focused() || !inView() || !shown()) return;
    const timer = window.setTimeout(() => setTurn((value) => value + 1), STEP_MS);
    onCleanup(() => window.clearTimeout(timer));
  });

  const onPointerDown = (event: PointerEvent) => {
    start = event.isPrimary ? { x: event.clientX, y: event.clientY } : null;
  };

  const onPointerUp = (event: PointerEvent) => {
    if (!start) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    start = null;
    if (Math.abs(dx) < SWIPE_PX || Math.abs(dx) < Math.abs(dy)) return;
    swiped = true;
    window.setTimeout(() => {
      swiped = false;
    });
    move(dx < 0 ? 1 : -1);
  };

  return (
    <Section
      id="skills"
      eyebrow={skillsCopy().eyebrow}
      title={skillsCopy().title}
      subtitle={skillsCopy().subtitle}
    >
      {/* 3D Perspective Rotating Skills Ring Gallery */}
      <div
        ref={root}
        role="region"
        aria-roledescription="carousel"
        aria-label={
          lang() === "es"
            ? "Galería 3D de dominios técnicos y financieros"
            : "3D gallery of technical and financial domains"
        }
        data-testid="skills-gallery"
        class="skill-gallery mb-10"
        onFocusIn={(event) => setFocused(event.target !== toggle)}
        onFocusOut={(event) => {
          if (!root?.contains(event.relatedTarget as Node | null)) setFocused(false);
        }}
      >
        <div class="flex items-center justify-between gap-4">
          <p
            aria-hidden="true"
            data-testid="skills-counter"
            class="min-w-0 truncate font-mono text-sm text-fg-muted tabular-nums"
          >
            <span class="text-fg">{ordinal(active())}</span> /{" "}
            {String(count()).padStart(2, "0")}
            <span class="ml-3 hidden text-fg-subtle sm:inline">
              {skillsCopy().groups[activeGroupId()].title}
            </span>
          </p>

          <div class="flex shrink-0 items-center gap-2">
            <button
              type="button"
              data-testid="skills-previous"
              aria-label={lang() === "es" ? "Dominio anterior" : "Previous domain"}
              onClick={() => move(-1)}
              class={CONTROL_BUTTON}
            >
              <ChevronLeftIcon size={18} />
            </button>

            <button
              ref={toggle}
              type="button"
              data-testid="skills-pause-toggle"
              aria-label={
                paused()
                  ? lang() === "es"
                    ? "Reanudar rotación"
                    : "Resume rotation"
                  : lang() === "es"
                    ? "Pausar rotación"
                    : "Pause rotation"
              }
              onClick={() => setPaused((value) => !value)}
              class={CONTROL_BUTTON}
            >
              <Show when={paused()} fallback={<PauseIcon size={15} />}>
                <PlayIcon size={15} />
              </Show>
            </button>

            <button
              type="button"
              data-testid="skills-next"
              aria-label={lang() === "es" ? "Siguiente dominio" : "Next domain"}
              onClick={() => move(1)}
              class={CONTROL_BUTTON}
            >
              <ChevronRightIcon size={18} />
            </button>
          </div>
        </div>

        <div
          data-testid="skills-stage"
          class="skill-stage relative mt-5 touch-pan-y py-3"
          style={{ "--count": String(count()) }}
          onPointerEnter={(event) => {
            if (event.pointerType === "mouse") setHovered(true);
          }}
          onPointerLeave={() => setHovered(false)}
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onPointerCancel={() => {
            start = null;
          }}
        >
          <div
            data-testid="skills-ring"
            class="skill-ring relative mx-auto"
            style={{ "--turn": String(turn()) }}
          >
            <For each={groupOrder()}>
              {(groupId, index) => {
                const distance = () => Math.abs(offset(index()));
                const group = () => skillsCopy().groups[groupId];
                const art = SKILL_ART[groupId];
                const isFiltered = () => selectedGroup() === groupId;

                return (
                  <div
                    role="group"
                    aria-roledescription="slide"
                    aria-label={
                      lang() === "es"
                        ? `Dominio ${index() + 1} de ${count()}: ${group().title}`
                        : `Domain ${index() + 1} of ${count()}: ${group().title}`
                    }
                    data-testid={`skill-card-${groupId}`}
                    class="skill-card"
                    style={{ "--i": String(index()) }}
                    data-active={distance() === 0 ? "true" : undefined}
                    data-side={distance() === 1 ? "" : undefined}
                    aria-hidden={distance() > 1 ? "true" : undefined}
                  >
                    <button
                      type="button"
                      data-testid={`skill-card-action-${groupId}`}
                      tabindex={distance() > 1 ? -1 : undefined}
                      aria-pressed={isFiltered()}
                      onFocus={(event) => {
                        if (event.currentTarget.matches(":focus-visible")) {
                          const delta = offset(index());
                          if (delta !== 0) setTurn((value) => value + delta);
                        }
                      }}
                      onClick={(event) => {
                        if (swiped) return;
                        if (event.detail > 0 && offset(index()) !== 0) {
                          move(offset(index()));
                          return;
                        }
                        focusDomain(groupId);
                      }}
                      class={`record-card flex h-full w-full flex-col rounded-2xl border bg-surface p-4 text-left transition-colors ${
                        isFiltered() ? "border-primary" : "border-border hover:border-border-strong"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        class="grid aspect-[16/10] w-full shrink-0 place-items-center rounded-xl"
                        style={{
                          background: `var(--color-tile-${art.tile})`,
                        }}
                      >
                        <img
                          src={withBase(art.file)}
                          alt=""
                          width={128}
                          height={128}
                          loading="eager"
                          decoding="async"
                          draggable={false}
                          class="record-art size-28 object-contain"
                        />
                      </span>
                      <span class="mt-3.5 font-mono text-xs text-fg-subtle">
                        {lang() === "es"
                          ? `${group().items.length} competencias clave`
                          : `${group().items.length} core capabilities`}
                      </span>
                      <h3 class="mt-1 font-display text-lg leading-snug text-fg">
                        {group().title}
                      </h3>
                      <p class="mt-1 text-sm text-fg-muted">{group().tagline}</p>
                      <span class="mt-auto inline-flex items-center gap-1.5 pt-3 text-xs font-semibold text-fg">
                        <span>
                          {isFiltered()
                            ? lang() === "es"
                              ? "Mostrando este dominio"
                              : "Filtering this domain"
                            : lang() === "es"
                              ? "Ver desglose debajo"
                              : "Filter breakdown below"}
                        </span>
                        <ArrowRightIcon size={14} class="record-arrow text-fg-muted" />
                      </span>
                    </button>
                  </div>
                );
              }}
            </For>
          </div>
        </div>

        <p role="status" data-testid="skills-status" class="sr-only">
          {status()}
        </p>
      </div>

      {/* Domain Filter Pills */}
      <div class="mb-8 flex flex-wrap gap-2 border-t border-border pt-8">
        <button
          type="button"
          aria-pressed={selectedGroup() === "all"}
          onClick={() => setSelectedGroup("all")}
          class={`min-h-11 whitespace-nowrap rounded-full px-4 text-sm font-medium transition-colors ${
            selectedGroup() === "all"
              ? "bg-primary text-on-primary"
              : "bg-surface-raised text-fg-muted hover:text-fg"
          }`}
        >
          {lang() === "es" ? "Todas las áreas" : "All Domains"}
        </button>

        <For each={groupOrder()}>
          {(groupId, idx) => (
            <button
              type="button"
              aria-pressed={selectedGroup() === groupId}
              onClick={() => {
                setSelectedGroup(groupId);
                const delta = offset(idx());
                if (delta !== 0) move(delta);
              }}
              class={`min-h-11 whitespace-nowrap rounded-full px-4 text-sm font-medium transition-colors ${
                selectedGroup() === groupId
                  ? "bg-primary text-on-primary"
                  : "bg-surface-raised text-fg-muted hover:text-fg"
              }`}
            >
              {skillsCopy().groups[groupId].title}
            </button>
          )}
        </For>
      </div>

      {/* Detailed Proficiency Matrix */}
      <div class="enter-each grid gap-6 md:grid-cols-2">
        <For each={visibleGroups()}>
          {(groupId) => {
            const group = () => skillsCopy().groups[groupId];
            const art = SKILL_ART[groupId];
            return (
              <article class="overflow-clip rounded-2xl border border-border bg-surface">
                <div
                  class="flex items-center justify-between gap-4 px-6 py-4"
                  style={{
                    background: `var(--color-tile-${art.tile})`,
                  }}
                >
                  <div class="min-w-0">
                    <h3 class="font-display text-xl text-fg">{group().title}</h3>
                    <p class="mt-0.5 font-mono text-xs text-fg-muted">{group().tagline}</p>
                  </div>
                  <img
                    src={withBase(art.file)}
                    alt=""
                    width={56}
                    height={56}
                    loading="eager"
                    decoding="async"
                    class="size-14 shrink-0 object-contain"
                  />
                </div>

                <ul class="space-y-4 p-6">
                  <For each={group().items}>
                    {(skill) => (
                      <li>
                        <div class="flex items-center justify-between text-sm">
                          <span class="font-medium text-fg">{skill.name}</span>
                          <span class="font-mono text-xs text-fg-subtle tabular-nums">
                            {skill.level}%
                          </span>
                        </div>
                        <div class="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface-raised">
                          <div
                            class="bar-grow h-full rounded-full bg-primary"
                            style={{ width: `${skill.level}%` }}
                          />
                        </div>
                        <p class="mt-1 text-xs text-fg-subtle">{skill.context}</p>
                      </li>
                    )}
                  </For>
                </ul>
              </article>
            );
          }}
        </For>
      </div>

      {/* Soft Skills & Spoken Languages */}
      <div class="enter-each mt-10 grid gap-6 border-t border-border pt-10 lg:grid-cols-2 lg:items-start">
        <div class="rounded-2xl border border-border bg-surface p-6">
          <h3 class="font-display text-xl text-fg">{skillsCopy().softSkillsTitle}</h3>
          <ul class="mt-4 grid gap-2.5 sm:grid-cols-2">
            <For each={skillsCopy().softSkills}>
              {(soft) => (
                <li class="flex items-start gap-2.5 rounded-xl border border-border bg-bg p-3 text-sm leading-snug text-fg">
                  <CheckIcon size={15} class="mt-0.5 shrink-0 text-accent" />
                  <span>{soft}</span>
                </li>
              )}
            </For>
          </ul>
        </div>

        <div class="rounded-2xl border border-border bg-surface p-6">
          <h3 class="font-display text-xl text-fg">{skillsCopy().languagesTitle}</h3>
          <dl class="mt-4 grid gap-3 sm:grid-cols-2">
            <For each={PROFILE.spokenLanguages}>
              {(spoken) => {
                const label = () => skillsCopy().spokenLanguages[spoken.id];
                const pct = LANGUAGE_PROFICIENCY[spoken.id];
                return (
                  <div class="space-y-2 rounded-xl border border-border bg-bg p-4">
                    <div class="flex items-center justify-between gap-2">
                      <dt class="text-sm font-semibold text-fg">{label().name}</dt>
                      <dd class="shrink-0 whitespace-nowrap rounded-full bg-surface-raised px-2.5 py-0.5 font-mono text-xs text-fg-muted">
                        {label().level}
                      </dd>
                    </div>
                    <div class="h-1 overflow-hidden rounded-full bg-surface-raised">
                      <div
                        class="bar-grow h-full rounded-full bg-primary"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              }}
            </For>
          </dl>
        </div>
      </div>
    </Section>
  );
};
