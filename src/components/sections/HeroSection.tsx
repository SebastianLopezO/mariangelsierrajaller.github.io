import { onCleanup, onMount, type Component } from "solid-js";
import { useLanguage } from "@/context/language";
import { useRole } from "@/context/role";
import { getRoleTopStack } from "@/content/roles";
import { PROFILE } from "@/content/shared/profile";
import { withBase } from "@/lib/base";
import { ArrowRightIcon, FileTextIcon } from "@/components/ui/icons";
import { RoleSwitcher } from "@/components/layout/RoleSwitcher";
import { TechList } from "@/components/ui/TechList";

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
      class="relative isolate overflow-x-clip pt-[calc(var(--header-height)+1.75rem)] pb-8 md:pt-[calc(var(--header-height)+3rem)] md:pb-12"
    >
      <div data-testid="hero-copy" class="container-page">
        <div class="flex flex-wrap items-center justify-between gap-4 pb-6 md:pb-8">
          <p class="font-mono text-xs tracking-wider text-fg-subtle">
            {hero().badge} · {PROFILE.location.city}, {PROFILE.location.country}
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
        <div class="mt-6 grid gap-x-12 gap-y-5 md:mt-9 lg:grid-cols-2 xl:gap-x-20">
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

      {/* Subtle architectural valley contour anchoring the first viewport */}
      <div aria-hidden="true" class="container-page mt-10 md:mt-14">
        <svg
          viewBox="0 0 1200 72"
          fill="none"
          preserveAspectRatio="none"
          class="h-12 w-full text-border md:h-16"
        >
          <path
            d="M0 58 C120 34, 210 18, 340 36 C460 52, 560 12, 690 26 C810 38, 930 16, 1060 30 C1120 36, 1165 44, 1200 40"
            stroke="currentColor"
            stroke-width="1.25"
            opacity="0.7"
          />
          <path
            d="M0 66 C180 48, 310 56, 480 42 C630 30, 770 54, 940 38 C1050 28, 1135 46, 1200 52"
            stroke="var(--color-accent)"
            stroke-width="1"
            opacity="0.35"
          />
          <line x1="0" y1="71" x2="1200" y2="71" stroke="currentColor" stroke-width="1" />
        </svg>
      </div>
    </section>
  );
};
