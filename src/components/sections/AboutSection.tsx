import { createSignal, For, Show, type Component } from "solid-js";
import type { EducationId } from "@/types/content";
import { useLanguage } from "@/context/language";
import { useRole } from "@/context/role";
import { EDUCATION_ART } from "@/content/shared/art";
import { EDUCATION_ORDER, EDUCATION_SHARED } from "@/content/shared/education";
import { withBase } from "@/lib/base";
import { buildDetailIndexPath, buildDetailItemPath } from "@/lib/paths";
import { Section } from "@/components/layout/Section";
import { ArrowRightIcon, ArrowUpRightIcon, GraduationCapIcon } from "@/components/ui/icons";

type EducationFilter = "all" | "engineering" | "technical";

const ENGINEERING_IDS = new Set<EducationId>([
  "sanJoseSystems",
  "sanJoseIndustrial",
  "sanJoseSystemsTech",
  "itmBiomedical",
]);

const ASCII_LINES = [
  "         _,,,_",
  "       .'     `'.",
  "      /     ____ \\",
  "     |    .'_  _\\/",
  "     /    ) a  a|         .----.",
  "    /    (    > |        /|     '--.",
  "   (      ) ._  /        ||    ]|   `-.",
  "   )    _/-.__.'`\\       ||    ]|    ::|",
  "  (  .-'`-.   \\__ )      ||    ]|    ::|",
  "   `/      `-./  `.      ||    ]|    ::|",
  "  _ |    \\      \\  \\     \\|    ]|   .-'",
  " / \\|     \\   \\  \\  \\     L.__  .--'(",
  "|   |\\     `. /  /   \\  ,---|_      \\---------,",
  "|   `\\'.     '. /`\\   \\/ .--._|=-    |_      /|",
  "|     \\ '.     '._ './`\\/ .-'          '.   / |",
  "|     |   `'.     `;-:-;`)|             |-./  |",
  "|    /_      `'--./_  ` )/'-------------')/)  |",
  "\\   | `\"\"\"\"----\"`\\//`\"\"`/,===..'`````````/ (  |",
  " |  |            / `---` `==='          /   ) |",
  " /  \\           /                      /   (  |",
  "|    '------.  |'--------------------'|     ) |",
  " \\           `-|                      |    /  |",
  "  `--...,______|                      |   (   |",
  "         | |   |                      |    ) ,|",
  "         | |   |                      |   ( /||",
  "         | |   |                      |   )/ `\"",
  "        /   \\  |                      |  (/",
  "  jgs .' /I\\ '.|                      |  /)",
  "   .-'_.'/ \\'. |                      | /",
  "   ```  `\"\"\"` `| .-------------------.||",
  "               `\"`                   `\"`",
];

const ASCII_ART = ASCII_LINES.join("\n");
const ASCII_STYLE = {
  "--ascii-cols": String(Math.max(...ASCII_LINES.map((line) => line.length))),
  "--ascii-rows": String(ASCII_LINES.length),
};

const ordinal = (index: number) => String(index + 1).padStart(2, "0");

export const AboutSection: Component = () => {
  const { lang, copy } = useLanguage();
  const { role, locked } = useRole();
  const [eduFilter, setEduFilter] = createSignal<EducationFilter>("all");

  const about = () => copy().about;
  const narrative = () => about().roleNarratives[role()];

  const filteredEducation = () => {
    const mode = eduFilter();
    if (mode === "all") return EDUCATION_ORDER;
    if (mode === "engineering") {
      return EDUCATION_ORDER.filter((id) => ENGINEERING_IDS.has(id));
    }
    return EDUCATION_ORDER.filter((id) => !ENGINEERING_IDS.has(id));
  };

  return (
    <Section
      id="about"
      eyebrow={about().eyebrow}
      title={about().title}
      subtitle={about().subtitle}
    >
      <div class="grid gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,0.9fr)] lg:items-stretch xl:gap-x-16">
        <div class="flex flex-col justify-between gap-7 text-fg-muted">
          <div class="space-y-4">
            <blockquote
              data-testid="about-quote"
              class="border-l-2 border-primary pl-4 font-display text-xl text-fg md:text-2xl"
            >
              “{narrative().subheading}”
            </blockquote>
            <h3 class="text-title text-fg">{narrative().heading}</h3>
            <div class="space-y-3.5 text-base leading-relaxed">
              <For each={narrative().paragraphs}>
                {(paragraph) => <p class="max-w-prose">{paragraph}</p>}
              </For>
            </div>
            <div class="flex flex-wrap gap-2 pt-1">
              <For each={narrative().targetRoles}>
                {(targetRole) => <span class="tech-badge">{targetRole}</span>}
              </For>
            </div>
          </div>

          <div class="pt-2">
            <h3 class="font-mono text-xs uppercase tracking-wider text-fg-subtle">
              {about().pillarsTitle}
            </h3>
            <ol
              data-testid="about-pillars"
              class="enter-each mt-4 grid gap-x-8 gap-y-5 sm:grid-cols-2"
            >
              <For each={about().pillars}>
                {(pillar, index) => (
                  <li class="border-t border-border pt-4">
                    <p class="font-mono text-xs text-fg-subtle">{ordinal(index())}</p>
                    <h4 class="mt-1 font-sans text-base font-semibold text-fg">
                      {pillar.title}
                    </h4>
                    <p class="mt-1 text-sm leading-relaxed text-fg-muted">
                      {pillar.description}
                    </p>
                  </li>
                )}
              </For>
            </ol>
          </div>
        </div>

        <div class="enter-each flex flex-col justify-between gap-6">
          <figure
            aria-label={about().terminalCaption}
            data-testid="about-terminal"
            class="flex flex-col overflow-clip rounded-2xl border border-border bg-surface lg:flex-1"
          >
            <div
              aria-hidden="true"
              class="flex items-center gap-1.5 border-b border-border px-4 py-2.5"
            >
              <span class="h-2.5 w-2.5 rounded-full bg-danger/70" />
              <span class="h-2.5 w-2.5 rounded-full bg-warning/70" />
              <span class="h-2.5 w-2.5 rounded-full bg-success/70" />
              <span class="ml-2 truncate font-mono text-xs text-fg-subtle">
                ~/mariangel
              </span>
            </div>
            <div
              aria-hidden="true"
              translate="no"
              class="ascii-frame flex flex-1 flex-col justify-center px-4 py-5 sm:px-6"
            >
              <p class="font-mono text-xs text-fg-subtle">
                $ cat profile.ascii
              </p>
              <pre
                data-testid="about-ascii-art"
                class="ascii-art my-auto pt-3 font-mono text-primary/80"
                style={ASCII_STYLE}
              >
                {ASCII_ART}
              </pre>
            </div>
            <figcaption class="border-t border-border px-4 py-2.5 text-center font-mono text-xs text-fg-subtle">
              {about().terminalCaption}
            </figcaption>
          </figure>

          <dl class="grid gap-3 sm:grid-cols-2">
            <For each={narrative().stats}>
              {(stat) => (
                <div class="rounded-xl border border-border bg-surface p-4">
                  <dt class="font-mono text-xs text-fg-subtle">{stat.label}</dt>
                  <dd class="mt-1 font-display text-xl text-fg">{stat.value}</dd>
                </div>
              )}
            </For>
          </dl>
        </div>
      </div>

      {/* Integrated Education Block linking to /[lang]/education/[slug] */}
      <div id="education" class="scroll-mt-24 mt-14 border-t border-border pt-12">
        <div class="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h3 class="flex items-center gap-2 text-title text-fg sm:text-2xl">
              <GraduationCapIcon size={20} class="text-primary" />
              <span>{about().educationTitle}</span>
            </h3>
            <p class="mt-2 text-sm text-fg-muted sm:text-base">
              {about().educationSubtitle}
            </p>
          </div>
          <a
            href={buildDetailIndexPath(lang(), "education", role(), locked())}
            class="inline-flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-border-strong px-4 text-sm font-semibold text-fg transition-colors hover:bg-surface-raised"
          >
            <span>{about().viewAllEducationLabel}</span>
            <ArrowRightIcon size={15} />
          </a>
        </div>

        <div class="mt-6 flex flex-wrap gap-2">
          <For
            each={[
              {
                id: "all" as const,
                label: lang() === "es" ? "Todos" : "All",
              },
              {
                id: "engineering" as const,
                label: lang() === "es" ? "Ingenierías y Tecnología" : "Engineering & Tech",
              },
              {
                id: "technical" as const,
                label: lang() === "es" ? "Formación Técnica" : "Technical Foundations",
              },
            ]}
          >
            {(tab) => (
              <button
                type="button"
                aria-pressed={eduFilter() === tab.id}
                onClick={() => setEduFilter(tab.id)}
                class={`min-h-11 whitespace-nowrap rounded-full px-4 text-sm font-medium transition-colors ${
                  eduFilter() === tab.id
                    ? "bg-primary text-on-primary"
                    : "bg-surface-raised text-fg-muted hover:text-fg"
                }`}
              >
                {tab.label}
              </button>
            )}
          </For>
        </div>

        <div class="enter-each mt-6 grid gap-5 md:grid-cols-12">
          <For each={filteredEducation()}>
            {(eduId, idx) => {
              const shared = EDUCATION_SHARED[eduId];
              const itemCopy = () => copy().education[eduId];
              const href = () =>
                buildDetailItemPath(lang(), "education", shared.slug, role(), locked());
              const progressPct = shared.inProgress ? "58%" : "100%";
              const spanClass = () => {
                const count = filteredEducation().length;
                if (count === 7) {
                  if (idx() < 4) return "md:col-span-6";
                  return idx() === 6
                    ? "md:col-span-12 lg:col-span-4"
                    : "md:col-span-6 lg:col-span-4";
                }
                if (count === 3) {
                  return idx() === 2
                    ? "md:col-span-12 lg:col-span-4"
                    : "md:col-span-6 lg:col-span-4";
                }
                return "md:col-span-6";
              };

              const art = EDUCATION_ART[eduId];

              return (
                <article
                  class={`record-card relative flex flex-col justify-between overflow-clip rounded-xl border border-border bg-surface ${spanClass()}`}
                >
                  <div
                    class="relative flex h-40 items-center justify-center overflow-clip px-5 pt-9 pb-3"
                    style={{
                      background: `var(--color-tile-${art.tile})`,
                    }}
                  >
                    <img
                      src={withBase(art.file)}
                      alt=""
                      width={136}
                      height={136}
                      loading="eager"
                      decoding="async"
                      class="record-art h-28 w-28 shrink-0 object-contain"
                    />
                    <div class="absolute inset-x-4 top-3 flex items-center justify-between gap-2">
                      <span class="rounded-full bg-bg/85 px-2.5 py-0.5 font-mono text-xs text-fg">
                        {shared.period}
                      </span>
                      <Show
                        when={shared.inProgress}
                        fallback={
                          <span class="shrink-0 whitespace-nowrap rounded-full bg-bg/85 px-2.5 py-0.5 font-mono text-xs text-success">
                            {shared.endYear === 2026
                              ? lang() === "es"
                                ? "Titulada Sep 2026"
                                : "Graduated Sep 2026"
                              : lang() === "es"
                                ? "Completado"
                                : "Completed"}
                          </span>
                        }
                      >
                        <span class="shrink-0 whitespace-nowrap rounded-full bg-bg/85 px-2.5 py-0.5 font-mono text-xs text-accent">
                          {about().inProgressLabel}
                        </span>
                      </Show>
                    </div>
                  </div>

                  <div class="flex flex-1 flex-col p-5 md:p-6">
                    <h4 class="font-display text-xl leading-snug text-fg">
                      <a href={href()} class="record-link pr-6">
                        {itemCopy().degree}
                      </a>
                    </h4>
                    <p class="mt-1 text-sm text-fg-muted">{shared.institution}</p>

                    <div class="mt-3 h-1 overflow-hidden rounded-full bg-surface-raised">
                      <div
                        class="bar-grow h-full rounded-full bg-primary"
                        style={{ width: progressPct }}
                      />
                    </div>

                    <p class="mt-3.5 text-sm leading-relaxed text-fg-muted">
                      {itemCopy().summary}
                    </p>

                    <div class="mt-4 flex flex-wrap gap-1.5">
                      <For each={itemCopy().badges}>
                        {(badge) => <span class="tech-badge">{badge}</span>}
                      </For>
                    </div>

                    <div class="mt-auto flex items-center justify-between pt-5 text-sm font-semibold text-fg">
                      <span>{about().viewDetailsLabel}</span>
                      <ArrowUpRightIcon size={17} class="record-arrow text-fg-muted" />
                    </div>
                  </div>
                </article>
              );
            }}
          </For>
        </div>
      </div>
    </Section>
  );
};
