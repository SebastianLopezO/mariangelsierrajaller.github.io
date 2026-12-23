import { For, type Component } from "solid-js";
import { MetroTrain } from "@/components/valley/MetroTrain";
import { withBase } from "@/lib/base";
import { VALLEY_VERSION } from "@/lib/valley";

const StreetLayer: Component<{ name: "back" | "front"; class?: string }> = (props) => (
  <For each={["night", "day"] as const}>
    {(time) => (
      <picture class={`on-${time} w-full ${props.class ?? ""}`}>
        <source
          media="(max-width: 63.99rem)"
          srcset={withBase(
            `/illustrations/valley/street-${props.name}-${time}-sm.svg?v=${VALLEY_VERSION}`,
          )}
          width={1600}
          height={340}
        />
        <img
          src={withBase(
            `/illustrations/valley/street-${props.name}-${time}.svg?v=${VALLEY_VERSION}`,
          )}
          alt=""
          width={1600}
          height={190}
          loading="lazy"
          decoding="async"
          class="w-full"
        />
      </picture>
    )}
  </For>
);

/** Compact valley street scene with scrolling Metro train closing the site footer. */
export const ValleyStreet: Component<{ class?: string }> = (props) => (
  <div
    aria-hidden="true"
    data-testid="valley-street"
    data-scenery
    class={`valley valley-street ${props.class ?? ""}`}
  >
    <div class="valley-stage">
      <StreetLayer name="back" />
      <MetroTrain />
      <StreetLayer name="front" class="absolute inset-0" />
    </div>
  </div>
);
