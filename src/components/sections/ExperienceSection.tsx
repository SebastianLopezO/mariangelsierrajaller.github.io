import { createSignal, For, Show, type Component } from "solid-js";
import type { ExperienceId } from "@/types/content";
import { useLanguage } from "@/context/language";
import { useRole } from "@/context/role";
import {
  EXPERIENCE_ORDER,
  EXPERIENCE_SHARED,
  getExperienceStack,
} from "@/content/shared/experience";
import { formatYmRange } from "@/lib/format";
import { buildDetailIndexPath, buildDetailItemPath } from "@/lib/paths";
import { Section } from "@/components/layout/Section";
import { TechList } from "@/components/ui/TechList";
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  BriefcaseIcon,
  ChevronDownIcon,
} from "@/components/ui/icons";

const EXPERIENCE_TILES: Record<ExperienceId, string> = {
  aspaen: "sky",
  aspaenInternship: "mint",
};

export const ExperienceSection: Component = () => {
  const { lang, copy } = useLanguage();
  const { role, locked } = useRole();

  const expCopy = () => copy().experience;

  return (
    <Section
      id="experience"
      eyebrow={expCopy().eyebrow}
      title={expCopy().title}
      subtitle={expCopy().subtitle}
      action={
        <a
          href={buildDetailIndexPath(lang(), "experience", role(), locked())}
          class="inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-full border border-border-strong px-4 text-sm font-semibold text-fg transition-colors hover:bg-surface-raised"
        >
          <span>{expCopy().viewAllLabel}</span>
          <ArrowRightIcon size={15} />
        </a>
      }
    >
      <div class="enter-each grid gap-6 md:grid-cols-2 md:items-start">
        <For each={EXPERIENCE_ORDER}>
          {(expId) => {
            const shared = EXPERIENCE_SHARED[expId];
            const item = () => expCopy().items[expId];
            const roleView = () => item().byRole[role()];
            const [expanded, setExpanded] = createSignal(true);

            return (
              <article class="record-card flex flex-col justify-between overflow-clip rounded-xl border border-border bg-surface">
                <div>
                  <div
                    class="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 md:px-6"
                    style={{
                      background: `var(--color-tile-${EXPERIENCE_TILES[expId]})`,
                    }}
                  >
                    <div class="inline-flex items-center gap-2 font-mono text-xs text-fg">
                      <BriefcaseIcon size={14} class="shrink-0" />
                      <span>
                        {formatYmRange(
                          shared.start,
                          shared.end,
                          lang(),
                          expCopy().presentLabel,
                        )}
                      </span>
                    </div>
                    <Show when={shared.current}>
                      <span class="shrink-0 whitespace-nowrap rounded-full bg-bg/85 px-2.5 py-0.5 font-mono text-xs font-medium text-accent">
                        {expCopy().currentBadge}
                      </span>
                    </Show>
                  </div>

                  <div class="p-5 md:p-6">
                    <h3 class="font-display text-2xl leading-tight text-fg">
                      {shared.company}
                    </h3>
                    <p class="mt-1 text-base font-semibold text-accent">
                      {roleView().roleTitle}
                    </p>
                    <p class="mt-1 font-mono text-xs text-fg-subtle">
                      {shared.location}
                    </p>

                    <p class="mt-4 text-sm leading-relaxed text-fg-muted">
                      {roleView().summary}
                    </p>

                    <Show when={expanded()}>
                      <div class="mt-5 border-t border-border pt-4">
                        <p class="font-mono text-xs uppercase tracking-wider text-fg-subtle">
                          {expCopy().responsibilitiesLabel}
                        </p>
                        <ul class="mt-3 space-y-2 text-sm text-fg-muted">
                          <For each={roleView().highlights}>
                            {(bullet) => (
                              <li class="flex gap-2.5">
                                <span
                                  aria-hidden="true"
                                  class="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                                />
                                <span>{bullet}</span>
                              </li>
                            )}
                          </For>
                        </ul>
                      </div>
                    </Show>
                  </div>
                </div>

                <div class="space-y-4 px-5 pb-5 md:px-6 md:pb-6">
                  <TechList items={getExperienceStack(expId, lang())} limit={6} />

                  <div class="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                    <button
                      type="button"
                      onClick={() => setExpanded((v) => !v)}
                      aria-expanded={expanded()}
                      class="inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap font-mono text-xs text-fg-muted transition-colors hover:text-fg"
                    >
                      <span>
                        {expanded() ? expCopy().showLessLabel : expCopy().showMoreLabel}
                      </span>
                      <ChevronDownIcon
                        size={14}
                        class={`transition-transform ${expanded() ? "rotate-180" : ""}`}
                      />
                    </button>

                    <a
                      href={buildDetailItemPath(
                        lang(),
                        "experience",
                        shared.slug,
                        role(),
                        locked(),
                      )}
                      class="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-fg transition-colors hover:text-accent"
                    >
                      <span>{expCopy().viewDetailLabel}</span>
                      <ArrowUpRightIcon size={16} class="record-arrow text-fg-muted" />
                    </a>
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
