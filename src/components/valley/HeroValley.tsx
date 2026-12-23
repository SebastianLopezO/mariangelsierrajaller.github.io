import { createSignal, For, onCleanup, onMount, type Component } from "solid-js";
import { ArrowRightIcon } from "@/components/ui/icons";
import { MetroTrain } from "@/components/valley/MetroTrain";
import { ValleyLayer } from "@/components/valley/ValleyLayer";
import { HERO_CABINS } from "@/content/shared/hero-cabins";
import { PROJECTS_SHARED } from "@/content/shared/projects";
import { getProjectSummary } from "@/content/project-copy";
import { useLanguage } from "@/context/language";
import { useRole } from "@/context/role";
import { buildProjectPath } from "@/lib/paths";
import { cabinX, cableY, VALLEY } from "@/lib/valley";

const DEPARTURE = 140;
const PACE = 0.45;
const REACH = 900;
const EASE = 0.045;

const place = (index: number, ride: number) => {
  const x = cabinX(index, HERO_CABINS.length, ride);
  return {
    "--x": ((x / VALLEY.width) * 100).toFixed(3),
    "--y": (((cableY(x) - VALLEY.top) / VALLEY.width) * 100).toFixed(3),
  };
};

/**
 * Interactive Aburrá Valley under the hero: Medellín's mountains, Metro viaduct, and six
 * Metrocable cabins that glide smoothly on scroll and link directly to Mariangel's projects.
 */
export const HeroValley: Component = () => {
  const { lang } = useLanguage();
  const { role, locked } = useRole();
  const cabins: HTMLLIElement[] = [];
  const [quiet, setQuiet] = createSignal(false);
  let reach: (index: number) => void = () => undefined;

  onMount(() => {
    if (typeof window === "undefined") return;
    const calm =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let lead = calm ? 0 : DEPARTURE;
    let ride = 0;
    let goal = 0;
    let frame = 0;

    const step = () => {
      const left = goal - ride;
      ride = calm || Math.abs(left) < 0.3 ? goal : ride + left * EASE;
      cabins.forEach((cabin, index) => {
        if (!cabin) return;
        for (const [name, value] of Object.entries(place(index, ride))) {
          cabin.style.setProperty(name, value);
        }
      });
      frame = ride === goal ? 0 : requestAnimationFrame(step);
    };

    const travel = () => {
      goal = lead + (calm ? 0 : Math.min(Math.max(0, window.scrollY), REACH) * PACE);
      if (!frame && goal !== ride) frame = requestAnimationFrame(step);
    };

    reach = (index) => {
      const link = cabins[index]?.firstElementChild;
      if (!link) return;
      const { left, right } = link.getBoundingClientRect();
      if (left >= 0 && right <= window.innerWidth) return;
      lead += VALLEY.width / 2 - cabinX(index, HERO_CABINS.length, goal);
      travel();
    };

    const dismiss = (event: KeyboardEvent) => {
      if (event.key === "Escape") setQuiet(true);
    };

    travel();
    window.addEventListener("scroll", travel, { passive: true });
    document.addEventListener("keydown", dismiss);
    onCleanup(() => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", travel);
      document.removeEventListener("keydown", dismiss);
    });
  });

  const cabinsAriaLabel = () =>
    lang() === "es"
      ? "Proyectos destacados en el Metrocable de Medellín"
      : "Featured projects along the Medellín Metrocable";

  return (
    <div data-testid="hero-valley" data-scenery class="valley">
      <div class="valley-stage">
        <ValleyLayer scene="valley" name="back" />
        <MetroTrain />
        <ValleyLayer scene="valley" name="front" />
        <ul
          aria-label={cabinsAriaLabel()}
          data-testid="hero-cabins"
          data-quiet={quiet() ? "" : undefined}
          onPointerLeave={() => setQuiet(false)}
          onFocusIn={() => setQuiet(false)}
        >
          <For each={HERO_CABINS}>
            {(cabin, index) => {
              const summary = () => getProjectSummary(lang(), cabin.id);
              const shared = PROJECTS_SHARED[cabin.id];
              const id = `hero-cabin-${cabin.id}`;
              return (
                <li
                  ref={(el) => {
                    cabins[index()] = el;
                  }}
                  style={place(index(), 0)}
                  class="valley-cabin"
                  onPointerEnter={() => setQuiet(false)}
                  onFocusIn={() => reach(index())}
                >
                  <a
                    href={buildProjectPath(lang(), shared.slug, role(), locked())}
                    data-testid={id}
                    class="cabin"
                    aria-labelledby={`${id}-name`}
                    aria-describedby={`${id}-note`}
                  >
                    <svg viewBox="-32 0 64 62" aria-hidden="true" class="cabin-box">
                      <path d="M0 0V16" stroke-width="3" class="cabin-arm" />
                      <rect x="-26" y="15" width="52" height="41" rx="11" fill={cabin.color} />
                      <path
                        d="M-26 45h52a11 11 0 0 1-11 11h-30a11 11 0 0 1-11-11Z"
                        opacity=".16"
                      />
                      <path
                        d="M-16 21h10a4 4 0 0 1 4 4v9a4 4 0 0 1-4 4h-10a4 4 0 0 1-4-4v-9a4 4 0 0 1 4-4ZM6 21h10a4 4 0 0 1 4 4v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4v-9a4 4 0 0 1 4-4Z"
                        class="cabin-glass"
                      />
                    </svg>
                    <span data-testid={`${id}-tip`} class="cabin-tip">
                      <span
                        id={`${id}-name`}
                        class="flex items-center gap-1.5 font-semibold text-fg"
                      >
                        <span class="min-w-0 flex-1">{summary().title}</span>
                        <ArrowRightIcon size={14} class="shrink-0" />
                      </span>
                      <span id={`${id}-note`} class="mt-1 block text-fg-muted">
                        {summary().impactMetric.value} · {summary().impactMetric.label}
                      </span>
                    </span>
                  </a>
                </li>
              );
            }}
          </For>
        </ul>
      </div>
    </div>
  );
};
