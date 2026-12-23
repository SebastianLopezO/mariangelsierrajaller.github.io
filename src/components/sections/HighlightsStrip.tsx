import { For, type Component } from "solid-js";
import { useLanguage } from "@/context/language";
import { useRole } from "@/context/role";

export const HighlightsStrip: Component = () => {
  const { copy } = useLanguage();
  const { role } = useRole();

  const items = () => copy().highlights[role()];

  return (
    <section
      aria-label="Highlights"
      data-testid="highlights-strip"
      class="relative z-10 pb-8 md:pb-12"
    >
      <div class="container-page">
        <dl class="enter-each grid grid-cols-2 gap-x-6 gap-y-2 sm:gap-x-8 lg:grid-cols-4">
          <For each={items()}>
            {(card) => (
              <div class="flex flex-col-reverse justify-end gap-1 border-t border-border py-5">
                <dt class="space-y-0.5">
                  <span class="block text-sm font-semibold text-fg">{card.label}</span>
                  <span class="block text-xs leading-relaxed text-fg-muted">{card.hint}</span>
                </dt>
                <dd
                  data-count="true"
                  class="font-display text-3xl leading-tight text-primary tabular-nums sm:text-4xl"
                >
                  {card.value}
                </dd>
              </div>
            )}
          </For>
        </dl>
      </div>
    </section>
  );
};
