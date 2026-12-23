import { For, type Component } from "solid-js";

/** Medellín Metro gliding along its viaduct via CSS scroll-driven animation (globals.css, .metro-train). */
export const MetroTrain: Component = () => (
  <svg viewBox="0 0 196 20" aria-hidden="true" class="metro-train">
    <rect width="196" height="20" rx="8" class="metro-body" />
    <path d="M0 13h196v2a5 5 0 0 1-5 5H5a5 5 0 0 1-5-5Z" fill="#2f9e6b" />
    <For each={[0, 1, 2, 3, 4, 5, 6, 7, 8]}>
      {(index) => (
        <rect
          x={12 + index * 20}
          y="4"
          width="13"
          height="7"
          rx="2"
          class="metro-window"
        />
      )}
    </For>
  </svg>
);
