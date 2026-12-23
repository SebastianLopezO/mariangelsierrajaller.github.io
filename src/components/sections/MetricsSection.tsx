import { createSignal, For, type Component } from "solid-js";
import { METRIC_GROUP_IDS, type MetricGroupId } from "@/types/content";
import { useLanguage } from "@/context/language";
import { Section } from "@/components/layout/Section";

export const MetricsSection: Component = () => {
  const { lang, copy } = useLanguage();
  const [selectedGroup, setSelectedGroup] = createSignal<MetricGroupId | "all">("all");
  const metricsCopy = () => copy().metrics;

  const visibleGroups = () => {
    const active = selectedGroup();
    return active === "all"
      ? METRIC_GROUP_IDS
      : METRIC_GROUP_IDS.filter((id) => id === active);
  };

  return (
    <Section
      id="metrics"
      eyebrow={metricsCopy().eyebrow}
      title={metricsCopy().title}
      subtitle={metricsCopy().subtitle}
    >
      <div class="mb-8 flex flex-wrap gap-2">
        <button
          type="button"
          aria-pressed={selectedGroup() === "all"}
          onClick={() => setSelectedGroup("all")}
          class={`min-h-[36px] min-h-11 whitespace-nowrap rounded-full px-4 text-sm font-medium transition-colors ${
            selectedGroup() === "all"
              ? "bg-primary text-on-primary"
              : "bg-surface-raised text-fg-muted hover:text-fg"
          }`}
        >
          {lang() === "es" ? "Todos los indicadores" : "All Indicators"}
        </button>

        <For each={METRIC_GROUP_IDS}>
          {(groupId) => (
            <button
              type="button"
              aria-pressed={selectedGroup() === groupId}
              onClick={() => setSelectedGroup(groupId)}
              class={`min-h-[36px] min-h-11 whitespace-nowrap rounded-full px-4 text-sm font-medium transition-colors ${
                selectedGroup() === groupId
                  ? "bg-primary text-on-primary"
                  : "bg-surface-raised text-fg-muted hover:text-fg"
              }`}
            >
              {metricsCopy().groups[groupId].title}
            </button>
          )}
        </For>
      </div>

      <div class="enter-each grid gap-6 md:grid-cols-2">
        <For each={visibleGroups()}>
          {(groupId) => {
            const group = () => metricsCopy().groups[groupId];
            return (
              <article class="rounded-2xl border border-border bg-surface p-6">
                <h3 class="font-display text-xl text-fg">{group().title}</h3>
                <p class="mt-1 font-mono text-xs text-fg-subtle">
                  {group().subtitle}
                </p>

                <dl class="mt-5 grid gap-x-6 gap-y-2 sm:grid-cols-2">
                  <For each={group().items}>
                    {(item) => (
                      <div class="flex flex-col-reverse justify-end gap-1 border-t border-border py-4">
                        <dt class="space-y-0.5">
                          <span class="block text-sm font-semibold text-fg">
                            {item.label}
                          </span>
                          <span class="block text-xs leading-relaxed text-fg-muted">
                            {item.detail}
                          </span>
                        </dt>
                        <dd
                          data-count="true"
                          class="font-display text-3xl text-primary tabular-nums"
                        >
                          {item.value}
                        </dd>
                      </div>
                    )}
                  </For>
                </dl>
              </article>
            );
          }}
        </For>
      </div>
    </Section>
  );
};
