import { createSignal, For, type Component } from "solid-js";
import type { SkillGroupId, SpokenLanguageFact } from "@/types/content";
import { useLanguage } from "@/context/language";
import { useRole } from "@/context/role";
import { PROFILE } from "@/content/shared/profile";
import { orderedSkillGroupsForRole } from "@/lib/role-view";
import { Section } from "@/components/layout/Section";
import { CheckIcon } from "@/components/ui/icons";

const LANGUAGE_PROFICIENCY: Record<SpokenLanguageFact["id"], number> = {
  es: 100,
  en: 75,
  fr: 35,
  ko: 25,
};

const SKILL_TILES: Record<SkillGroupId, string> = {
  management: "sky",
  finance: "mint",
  analytics: "butter",
  automation: "lilac",
  engineering: "peach",
  biomedical: "rose",
};

export const SkillsSection: Component = () => {
  const { lang, copy } = useLanguage();
  const { role } = useRole();
  const [selectedGroup, setSelectedGroup] = createSignal<SkillGroupId | "all">("all");

  const skillsCopy = () => copy().skills;
  const groupOrder = () => orderedSkillGroupsForRole(role());
  const visibleGroups = () => {
    const active = selectedGroup();
    return active === "all" ? groupOrder() : groupOrder().filter((id) => id === active);
  };

  return (
    <Section
      id="skills"
      eyebrow={skillsCopy().eyebrow}
      title={skillsCopy().title}
      subtitle={skillsCopy().subtitle}
    >
      <div class="mb-8 flex flex-wrap gap-2">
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
          {(groupId) => (
            <button
              type="button"
              aria-pressed={selectedGroup() === groupId}
              onClick={() => setSelectedGroup(groupId)}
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

      <div class="enter-each grid gap-6 md:grid-cols-2">
        <For each={visibleGroups()}>
          {(groupId) => {
            const group = () => skillsCopy().groups[groupId];
            return (
              <article class="overflow-clip rounded-2xl border border-border bg-surface">
                <div
                  class="px-6 py-4"
                  style={{
                    background: `var(--color-tile-${SKILL_TILES[groupId]})`,
                  }}
                >
                  <h3 class="font-display text-xl text-fg">{group().title}</h3>
                  <p class="mt-0.5 font-mono text-xs text-fg-muted">
                    {group().tagline}
                  </p>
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
          <h3 class="font-display text-xl text-fg">
            {skillsCopy().softSkillsTitle}
          </h3>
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
          <h3 class="font-display text-xl text-fg">
            {skillsCopy().languagesTitle}
          </h3>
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
