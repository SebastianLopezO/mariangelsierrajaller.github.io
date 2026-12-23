import { Show, type JSX, type ParentComponent } from "solid-js";
import type { SectionId } from "@/types/content";
import { useRole } from "@/context/role";
import { orderedSectionsForRole } from "@/lib/role-view";

export interface SectionProps {
  id: string;
  eyebrow: string;
  title: string;
  subtitle?: string;
  surface?: "base" | "alt";
  action?: JSX.Element;
  layout?: "wide" | "split" | "pair";
  intro?: JSX.Element;
}

const pad = (value: number) => String(value).padStart(2, "0");

export const Section: ParentComponent<SectionProps> = (props) => {
  const { role } = useRole();

  const split = () => props.layout === "split";
  const pair = () => props.layout === "pair";

  const marker = () => {
    const order = orderedSectionsForRole(role());
    const idx = order.indexOf(props.id as SectionId);
    return idx === -1 ? null : `${pad(idx + 1)} / ${pad(order.length)}`;
  };

  return (
    <section
      id={props.id}
      data-testid={`section-${props.id}`}
      aria-labelledby={`${props.id}-heading`}
      tabindex={-1}
      class="section focus-visible:outline-none"
    >
      <div class="container-page">
        <div
          aria-hidden="true"
          class="mb-8 flex items-center gap-4 md:mb-10"
        >
          <span class="font-mono text-xs tracking-wider tabular-nums text-fg-subtle">
            {marker() ? `${marker()} · ${props.eyebrow}` : props.eyebrow}
          </span>
          <span class="flex-1 border-t border-border" />
        </div>

        <div
          class={
            split()
              ? "lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,2.15fr)] lg:gap-16"
              : pair()
                ? "lg:grid lg:grid-cols-2 lg:gap-16"
                : undefined
          }
        >
          <Show
            when={!split() && !pair()}
            fallback={
              <>
                <header
                  class={`section-enter mb-8 md:mb-10 ${
                    split() ? "lg:sticky lg:top-28 lg:mb-0 lg:self-start" : "lg:mb-0"
                  }`}
                >
                  <h2
                    id={`${props.id}-heading`}
                    class="text-heading text-fg"
                  >
                    {props.title}
                  </h2>
                  <Show when={props.subtitle}>
                    <p class="mt-3 text-base text-fg-muted sm:text-lg">
                      {props.subtitle}
                    </p>
                  </Show>
                  <Show when={props.action}>
                    <div class="mt-5">{props.action}</div>
                  </Show>
                  {props.intro}
                </header>
                <div class="min-w-0">{props.children}</div>
              </>
            }
          >
            <div class="min-w-0">
              <header class="section-enter mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end md:mb-10">
                <div class="max-w-3xl">
                  <h2
                    id={`${props.id}-heading`}
                    class="text-heading text-fg"
                  >
                    {props.title}
                  </h2>
                  <Show when={props.subtitle}>
                    <p class="mt-3 text-base text-fg-muted sm:text-lg">
                      {props.subtitle}
                    </p>
                  </Show>
                </div>
                <Show when={props.action}>
                  <div class="shrink-0">{props.action}</div>
                </Show>
              </header>

              <div class="min-w-0">{props.children}</div>
            </div>
          </Show>
        </div>
      </div>
    </section>
  );
};
