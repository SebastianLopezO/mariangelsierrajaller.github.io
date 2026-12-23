import { For, Show, type Component } from "solid-js";
import { ArrowDownUpIcon, ArrowLeftRightIcon } from "@/components/ui/icons";

export interface LayeredDiagramLayer {
  readonly name: string;
  readonly role: string;
  readonly tools?: readonly string[];
}

interface LayeredDiagramProps {
  readonly caption?: string;
  readonly layers: readonly LayeredDiagramLayer[];
}

/**
 * Accessible architecture flow rendered as ordered HTML columns with directional connectors.
 * Columns stack vertically on mobile and flow horizontally on desktop, matching MyPortfolio's editorial case study diagrams.
 */
export const LayeredDiagram: Component<LayeredDiagramProps> = (props) => (
  <figure
    data-testid="layered-diagram"
    class="rounded-2xl border border-border bg-surface p-5 sm:p-6"
  >
    <Show when={props.caption}>
      {(caption) => (
        <figcaption class="mb-6 font-mono text-xs uppercase tracking-[0.14em] text-accent">
          {caption()}
        </figcaption>
      )}
    </Show>

    <ol class="grid gap-10 lg:auto-cols-[minmax(0,1fr)] lg:grid-flow-col lg:gap-12">
      <For each={props.layers}>
        {(layer, index) => (
          <li class="relative flex flex-col justify-between rounded-xl border border-border-strong bg-bg p-4 sm:p-5">
            <Show when={index() > 0}>
              <span
                aria-hidden="true"
                class="absolute -top-7 left-1/2 -translate-x-1/2 text-accent lg:top-1/2 lg:-left-8 lg:translate-x-0 lg:-translate-y-1/2"
              >
                <ArrowDownUpIcon size={18} class="lg:hidden" />
                <ArrowLeftRightIcon size={18} class="hidden lg:block" />
              </span>
            </Show>

            <div>
              <p class="font-mono text-xs text-fg-subtle tabular-nums">
                {String(index() + 1).padStart(2, "0")}
              </p>
              <p class="mt-1 font-display text-lg leading-snug text-fg">{layer.name}</p>
              <p class="mt-1.5 text-xs leading-relaxed text-fg-muted">{layer.role}</p>
            </div>

            <Show when={layer.tools && layer.tools.length > 0}>
              <div class="mt-4 flex flex-wrap gap-1.5 border-t border-border pt-3">
                <For each={layer.tools}>
                  {(tool) => <span class="tech-badge">{tool}</span>}
                </For>
              </div>
            </Show>
          </li>
        )}
      </For>
    </ol>
  </figure>
);
