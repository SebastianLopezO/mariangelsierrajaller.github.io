import type { Component } from "solid-js";
import { withBase } from "@/lib/base";
import { VALLEY_VERSION } from "@/lib/valley";

/** Day/night + desktop/compact SVG layer picked via CSS custom properties so the browser loads only what it needs. */
export const ValleyLayer: Component<{
  scene: "valley" | "skyline";
  name: "back" | "front";
}> = (props) => {
  const url = (time: "night" | "day", suffix = "") =>
    `url(${withBase(`/illustrations/valley/${props.scene}-${props.name}-${time}${suffix}.svg?v=${VALLEY_VERSION}`)})`;
  return (
    <div
      class="valley-layer"
      style={{
        "--n": url("night"),
        "--d": url("day"),
        "--ns": url("night", "-sm"),
        "--ds": url("day", "-sm"),
      }}
    />
  );
};
