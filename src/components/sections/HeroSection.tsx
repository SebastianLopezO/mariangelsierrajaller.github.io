import { onCleanup, onMount, type Component } from "solid-js";
import { useLanguage } from "@/context/language";
import { useRole } from "@/context/role";
import { getRoleTopStack } from "@/content/roles";
import { PROFILE } from "@/content/shared/profile";
import { withBase } from "@/lib/base";
import { ArrowRightIcon, FileTextIcon } from "@/components/ui/icons";
import { RoleSwitcher } from "@/components/layout/RoleSwitcher";
import { TechList } from "@/components/ui/TechList";
import { HeroValley } from "@/components/valley/HeroValley";
import { ValleySky } from "@/components/valley/ValleySky";

export const HeroSection: Component = () => {
  const { lang, copy } = useLanguage();
  const { role } = useRole();
  const hero = () => copy().hero[role()];
  let actionsRef: HTMLDivElement | undefined;

  // Hide floating corner buttons on phones whenever the hero CTAs sit near the bottom edge.
  onMount(() => {
    const element = actionsRef;
    if (!element || typeof window === "undefined") return;
    const root = document.documentElement;
    let frame = 0;
    const update = () => {
      frame = 0;
      const { top, bottom } = element.getBoundingClientRect();
      root.toggleAttribute(
        "data-hero-actions-covered",
        bottom > window.innerHeight - 152 && top < window.innerHeight,
      );
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    const observer =
      typeof ResizeObserver === "undefined" ? null : new ResizeObserver(schedule);
    observer?.observe(element.closest("section") ?? element);
    onCleanup(() => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      root.removeAttribute("data-hero-actions-covered");
    });
  });

  return (
    <section
      id="hero"
      data-testid="section-home"
      aria-labelledby="hero-title"
      class="relative isolate overflow-x-clip pt-[calc(var(--header-height)+1.25rem)] md:pt-[calc(var(--header-height)+2rem)]"
    >
      <ValleySky area="hero" />
      <div data-testid="hero-copy" class="hero-copy container-page pb-4 md:pb-6">
        <div class="flex flex-wrap items-center justify-between gap-4 pb-5 md:pb-7">
          <p class="font-mono text-xs tracking-wider text-fg-subtle">
            {hero().badge}
          </p>
          <RoleSwitcher />
        </div>

        {/* Title card: portrait beside two-tone display statement */}
        <div class="flex items-center gap-4 md:gap-7">
          <picture class="shrink-0">
            <source
              srcset={`${withBase("/images/portrait-400.avif")} 400w, ${withBase("/images/portrait-800.avif")} 800w`}
              sizes="(min-width: 768px) 7rem, 4.5rem"
              type="image/avif"
            />
            <source
              srcset={`${withBase("/images/portrait-400.webp")} 400w, ${withBase("/images/portrait-800.webp")} 800w`}
              sizes="(min-width: 768px) 7rem, 4.5rem"
              type="image/webp"
            />
            <img
              src={withBase("/images/portrait-800.jpg")}
              alt={PROFILE.fullName}
              width={400}
              height={400}
              loading="eager"
              decoding="async"
              fetchpriority="high"
              data-testid="hero-portrait"
              class="h-18 w-18 rounded-[30%] border border-border object-cover object-center md:h-28 md:w-28"
            />
          </picture>

          <h1
            id="hero-title"
            data-testid="hero-title"
            class="text-display tracking-tight"
          >
            <span data-testid="hero-name" class="block text-fg">
              {PROFILE.shortName}
            </span>
            <span
              data-testid="hero-role"
              class="mt-1.5 block text-[0.52em] leading-tight tracking-tight text-fg-subtle md:mt-2"
            >
              {hero().titleLine}
            </span>
          </h1>
        </div>

        {/* Two-column editorial introduction and actions */}
        <div class="mt-5 grid gap-x-12 gap-y-4 md:mt-8 lg:grid-cols-2 xl:gap-x-20">
          <div class="space-y-5">
            <p
              data-testid="hero-headline"
              class="max-w-xl text-lg leading-snug text-fg sm:text-xl md:text-2xl"
            >
              {hero().headline}{" "}
              <span class="font-display italic text-accent">{hero().accentWord}</span>
            </p>

            <div
              ref={actionsRef}
              data-testid="hero-actions"
              class="flex flex-wrap items-center gap-3 pt-1"
            >
              <a
                href="#projects"
                data-testid="hero-projects-cta"
                class="inline-flex h-12 items-center gap-2 whitespace-nowrap rounded-full bg-primary px-5 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-hover active:translate-y-px sm:text-base"
              >
                <span>{hero().primaryCta}</span>
                <ArrowRightIcon size={17} />
              </a>
              <a
                href="#resume"
                data-testid="hero-resume-cta"
                class="inline-flex h-12 items-center gap-2 whitespace-nowrap rounded-full border border-border-strong px-5 text-sm font-semibold text-fg transition-colors hover:bg-surface-raised active:translate-y-px sm:text-base"
              >
                <FileTextIcon size={17} />
                <span>{hero().secondaryCta}</span>
              </a>
              <a
                href="#contact"
                data-testid="hero-contact-cta"
                class="inline-flex h-12 items-center gap-2 whitespace-nowrap rounded-full border border-border px-5 text-sm font-medium text-fg-muted transition-colors hover:border-border-strong hover:text-fg active:translate-y-px sm:text-base"
              >
                <span>{hero().tertiaryCta}</span>
              </a>
            </div>
          </div>

          <div class="flex flex-col justify-between gap-5">
            <p
              data-testid="hero-summary"
              class="max-w-xl text-sm leading-relaxed text-fg-muted sm:text-base"
            >
              {hero().subtitle}
            </p>
            <TechList items={getRoleTopStack(role(), lang())} />
          </div>
        </div>
      </div>

      <HeroValley />
    </section>
  );
};
