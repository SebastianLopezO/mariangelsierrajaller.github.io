import type { Component } from "solid-js";
import { withBase } from "@/lib/base";
import { VALLEY_VERSION } from "@/lib/valley";

/** Night starfield backdrop behind the hero, inner skyline, and footer; hidden automatically in light mode. */
export const ValleySky: Component<{
  area: "hero" | "footer" | "skyline";
  class?: string;
}> = (props) => (
  <div
    aria-hidden="true"
    data-scenery
    class={`valley-sky ${props.area !== "hero" ? `valley-sky-${props.area}` : ""} ${props.class ?? ""}`}
    style={{
      "--sky": `url(${withBase(`/illustrations/valley/sky-night.svg?v=${VALLEY_VERSION}`)})`,
    }}
  />
);
