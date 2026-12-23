import type { Component } from "solid-js";
import { MetroTrain } from "@/components/valley/MetroTrain";
import { ValleyLayer } from "@/components/valley/ValleyLayer";
import { ValleySky } from "@/components/valley/ValleySky";

/** Distant Medellín valley skyline opening inner project and detail pages. */
export const ValleySkyline: Component = () => (
  <div
    aria-hidden="true"
    data-testid="valley-skyline"
    data-scenery
    class="valley valley-skyline relative isolate -mb-6 pt-(--header-height) md:-mb-8"
  >
    <ValleySky area="skyline" />
    <div class="valley-stage">
      <ValleyLayer scene="skyline" name="back" />
      <MetroTrain />
      <ValleyLayer scene="skyline" name="front" />
    </div>
  </div>
);
