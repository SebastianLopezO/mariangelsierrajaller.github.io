import { createSignal, For, Show, type Component } from "solid-js";
import { useLanguage } from "@/context/language";
import { useRole } from "@/context/role";
import { getRoleConfig } from "@/content/roles";
import { getProjectSummary } from "@/content/project-copy";
import { getProjectPeriod } from "@/content/shared/projects";
import { PROJECT_ART } from "@/content/shared/art";
import { withBase } from "@/lib/base";
import { orderedProjectsForRole } from "@/lib/role-view";
import { buildProjectPath, buildProjectsIndexPath } from "@/lib/paths";
import { Section } from "@/components/layout/Section";
import { TechList } from "@/components/ui/TechList";
import { ArrowRightIcon, ArrowUpRightIcon } from "@/components/ui/icons";

type FilterMode = "all" | "admin" | "tech";

const FILTER_MODES: readonly FilterMode[] = ["all", "admin", "tech"];

export const ProjectsSection: Component = () => {
  const { lang, copy } = useLanguage();
  const { role, locked } = useRole();
  const [filter, setFilter] = createSignal<FilterMode>("all");
  const tabRefs: Partial<Record<FilterMode, HTMLButtonElement>> = {};

  const projCopy = () => copy().projects;
  const featuredId = () => getRoleConfig(role()).featuredProject;
  const allProjects = () => orderedProjectsForRole(role());

  const countFor = (mode: FilterMode) => {
    if (mode === "all") return allProjects().length;
    return allProjects().filter((p) => p.roleAffinity === mode || p.roleAffinity === "both").length;
  };

  const filteredProjects = () => {
    const f = filter();
    if (f === "all") return allProjects();
    return allProjects().filter((p) => p.roleAffinity === f || p.roleAffinity === "both");
  };

  const featuredShared = () => allProjects()[0];
  const featuredSummary = () => getProjectSummary(lang(), featuredShared().id);

  const onTabKeyDown = (event: KeyboardEvent) => {
    const idx = FILTER_MODES.indexOf(filter());
    const nextMap: Record<string, number> = {
      ArrowRight: idx + 1,
      ArrowLeft: idx - 1,
      Home: 0,
      End: FILTER_MODES.length - 1,
    };
    const next = nextMap[event.key];
    if (next === undefined) return;
    event.preventDefault();
    const target = FILTER_MODES[(next + FILTER_MODES.length) % FILTER_MODES.length];
    setFilter(target);
    tabRefs[target]?.focus();
  };

  return (
    <Section
      id="projects"
      eyebrow={projCopy().eyebrow}
      title={projCopy().title}
      subtitle={projCopy().subtitle}
      layout="wide"
    >
      {/* Featured Case Study Tile */}
      <article
        data-featured="true"
        data-testid="projects-featured"
        class="section-enter tile-surface relative overflow-clip rounded-2xl border border-border p-6 sm:p-8"
        style={{
          background: `var(--color-tile-${PROJECT_ART[featuredShared().id].tile})`,
        }}
      >
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div class="flex flex-wrap items-center gap-2">
            <span class="whitespace-nowrap rounded-full bg-primary px-3 py-1 font-mono text-xs font-semibold text-on-primary">
              {projCopy().featuredLabel}
            </span>
            <span class="whitespace-nowrap rounded-full bg-bg/85 px-3 py-1 font-mono text-xs text-fg-muted">
              {featuredShared().kind === "case-study"
                ? projCopy().caseStudyBadge
                : projCopy().projectPageBadge}
            </span>
          </div>
          <span class="font-mono text-xs text-fg-muted">
            {getProjectPeriod(featuredShared().id, lang())}
          </span>
        </div>

        <div class="mt-6 grid gap-6 lg:grid-cols-[1.25fr_0.75fr] lg:items-center">
          <div>
            <h3 class="text-heading text-fg">
              {featuredSummary().title}
            </h3>
            <p class="mt-2 text-base font-medium text-fg">
              {featuredSummary().subtitle}
            </p>
            <p class="mt-3 max-w-2xl text-sm leading-relaxed text-fg-muted sm:text-base">
              {featuredSummary().summary}
            </p>
            <div class="mt-5">
              <TechList items={featuredSummary().tags} />
            </div>
          </div>

          <div class="flex flex-col gap-4">
            <div class="flex items-center justify-center rounded-xl bg-bg/35 p-4">
              <img
                src={withBase(PROJECT_ART[featuredShared().id].file)}
                alt=""
                width={280}
                height={180}
                loading="eager"
                decoding="async"
                class="tile-illustration h-36 w-full max-w-[260px] object-contain sm:h-40"
              />
            </div>

            <div class="flex flex-col justify-between gap-4 rounded-xl border border-border bg-bg/92 p-5 shadow-card">
              <div>
                <p data-count="true" class="font-display text-3xl text-fg tabular-nums sm:text-4xl">
                  {featuredSummary().impactMetric.value}
                </p>
                <p class="mt-1 text-xs leading-relaxed text-fg-muted">
                  {featuredSummary().impactMetric.label}
                </p>
              </div>
              <a
                href={buildProjectPath(lang(), featuredShared().slug, role(), locked())}
                data-testid="projects-featured-cta"
                class="inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-primary px-5 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-hover active:translate-y-px"
              >
                <span>{projCopy().viewCaseLabel}</span>
                <ArrowRightIcon size={16} />
              </a>
            </div>
          </div>
        </div>
      </article>

      {/* Filter Bar + All Projects Link */}
      <div class="mt-10 mb-6 flex flex-wrap items-center justify-between gap-4 md:mt-12">
        <div
          role="tablist"
          aria-label="Filter projects"
          onKeyDown={onTabKeyDown}
          class="flex flex-wrap gap-2"
        >
          <For
            each={[
              { id: "all" as const, label: projCopy().filterAllLabel },
              { id: "admin" as const, label: projCopy().filterAdminLabel },
              { id: "tech" as const, label: projCopy().filterTechLabel },
            ]}
          >
            {(tab) => (
              <button
                ref={(el) => {
                  tabRefs[tab.id] = el;
                }}
                type="button"
                role="tab"
                aria-selected={filter() === tab.id}
                aria-pressed={filter() === tab.id}
                tabindex={filter() === tab.id ? 0 : -1}
                onClick={() => setFilter(tab.id)}
                class={`inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-full px-4 text-sm font-medium transition-colors ${
                  filter() === tab.id
                    ? "bg-primary text-on-primary"
                    : "bg-surface-raised text-fg-muted hover:text-fg"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  class={`font-mono text-xs ${
                    filter() === tab.id ? "text-on-primary/70" : "text-fg-subtle"
                  }`}
                >
                  {countFor(tab.id)}
                </span>
              </button>
            )}
          </For>
        </div>

        <a
          href={buildProjectsIndexPath(lang(), role(), locked())}
          class="inline-flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-border-strong px-5 text-sm font-semibold text-fg transition-colors hover:bg-surface-raised"
        >
          <span>{projCopy().viewAllLabel}</span>
          <ArrowRightIcon size={15} />
        </a>
      </div>

      {/* Symmetrical Project Tiles Grid */}
      <div
        class={`enter-each grid gap-5 md:grid-cols-2 ${
          filteredProjects().length === 4
            ? ""
            : filteredProjects().length === 5
              ? "lg:grid-cols-6"
              : "lg:grid-cols-3"
        }`}
      >
        <For each={filteredProjects()}>
          {(shared, idx) => {
            const summary = () => getProjectSummary(lang(), shared.id);
            const isFeatured = () => shared.id === featuredId();
            const art = PROJECT_ART[shared.id];
            const spanClass = () => {
              if (filteredProjects().length !== 5) return "";
              if (idx() < 2) return "lg:col-span-3";
              return idx() === 4 ? "md:col-span-2 lg:col-span-2" : "lg:col-span-2";
            };
            return (
              <article
                class={`record-card tile-surface relative flex flex-col justify-between overflow-clip rounded-2xl border border-border bg-surface ${spanClass()}`}
              >
                <div>
                  <div
                    class="relative flex h-44 items-center justify-center overflow-clip px-5 pt-10 pb-4"
                    style={{
                      background: `var(--color-tile-${art.tile})`,
                    }}
                  >
                    <img
                      src={withBase(art.file)}
                      alt=""
                      width={240}
                      height={152}
                      loading="eager"
                      decoding="async"
                      class="tile-illustration h-32 w-full max-w-[220px] object-contain"
                    />
                    <div class="absolute inset-x-4 top-3 flex items-center justify-between gap-2">
                      <span class="truncate rounded-full bg-bg/85 px-2.5 py-0.5 font-mono text-xs text-fg">
                        {summary().category}
                      </span>
                      <Show when={isFeatured()}>
                        <span class="shrink-0 whitespace-nowrap rounded-full bg-bg/90 px-2.5 py-0.5 font-mono text-xs font-medium text-accent">
                          {projCopy().featuredLabel}
                        </span>
                      </Show>
                    </div>
                  </div>

                  <div class="p-5 sm:p-6">
                    <h3 class="font-display text-xl leading-snug text-fg">
                      <a
                        href={buildProjectPath(lang(), shared.slug, role(), locked())}
                        class="record-link pr-6"
                      >
                        {summary().title}
                      </a>
                    </h3>
                    <p class="mt-2.5 text-sm leading-relaxed text-fg-muted">
                      {summary().summary}
                    </p>

                    <div class="mt-4 flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5 border-t border-border pt-3.5">
                      <span class="font-display text-xl text-fg tabular-nums">
                        {summary().impactMetric.value}
                      </span>
                      <span class="text-xs text-fg-muted">
                        {summary().impactMetric.label}
                      </span>
                    </div>
                  </div>
                </div>

                <div class="space-y-4 px-5 pb-5 sm:px-6 sm:pb-6">
                  <TechList items={summary().tags} limit={4} />
                  <div class="flex items-center justify-between border-t border-border pt-3.5 text-sm font-semibold text-fg">
                    <span>{projCopy().viewCaseLabel}</span>
                    <ArrowUpRightIcon size={17} class="record-arrow text-fg-muted" />
                  </div>
                </div>
              </article>
            );
          }}
        </For>
      </div>
    </Section>
  );
};
