import type { Component } from "solid-js";
import { useLanguage } from "@/context/language";
import {
  getTestimonialName,
  TESTIMONIAL_ORDER,
  TESTIMONIALS_SHARED,
} from "@/content/shared/testimonials";
import { Section } from "@/components/layout/Section";
import { Carousel } from "@/components/ui/Carousel";
import { QuoteIcon } from "@/components/ui/icons";

export const TestimonialsSection: Component = () => {
  const { lang, copy } = useLanguage();
  const testCopy = () => copy().testimonials;

  const collaborationCount = TESTIMONIAL_ORDER.filter(
    (id) => TESTIMONIALS_SHARED[id].source !== "academic",
  ).length;
  const academicCount = TESTIMONIAL_ORDER.filter(
    (id) => TESTIMONIALS_SHARED[id].source === "academic",
  ).length;

  return (
    <Section
      id="testimonials"
      eyebrow={testCopy().eyebrow}
      title={testCopy().title}
      subtitle={testCopy().subtitle}
    >
      {/* Compact horizontal hairline-divided stats strip matching MyPortfolio */}
      <dl
        data-testid="testimonials-stats"
        class="enter-each mb-9 grid max-w-3xl grid-cols-3 gap-0"
      >
        <div class="flex flex-col-reverse items-start justify-end gap-1 pr-3 sm:pr-8">
          <dt class="text-xs leading-snug text-fg-muted sm:text-sm">
            {testCopy().statsLabels.total}
          </dt>
          <dd
            data-count="true"
            class="font-display text-3xl text-primary tabular-nums md:text-4xl"
          >
            {TESTIMONIAL_ORDER.length}
          </dd>
        </div>
        <div class="flex flex-col-reverse items-start justify-end gap-1 border-l border-border px-3 sm:px-8">
          <dt class="text-xs leading-snug text-fg-muted sm:text-sm">
            {testCopy().statsLabels.collaboration}
          </dt>
          <dd
            data-count="true"
            class="font-display text-3xl text-primary tabular-nums md:text-4xl"
          >
            {collaborationCount}
          </dd>
        </div>
        <div class="flex flex-col-reverse items-start justify-end gap-1 border-l border-border px-3 sm:px-8">
          <dt class="text-xs leading-snug text-fg-muted sm:text-sm">
            {testCopy().statsLabels.academic}
          </dt>
          <dd
            data-count="true"
            class="font-display text-3xl text-primary tabular-nums md:text-4xl"
          >
            {academicCount}
          </dd>
        </div>
      </dl>

      <Carousel
        items={TESTIMONIAL_ORDER}
        perPage={3}
        prevLabel={testCopy().prevLabel}
        nextLabel={testCopy().nextLabel}
        ariaLabel={testCopy().title}
        renderItem={(id) => {
          const shared = TESTIMONIALS_SHARED[id];
          const item = () => testCopy().items[id];
          return (
            <figure
              data-testid={`testimonial-card-${id}`}
              class="flex w-full flex-col justify-between rounded-xl border border-border bg-surface p-6"
            >
              <div>
                <div class="flex items-center justify-between gap-3">
                  <QuoteIcon size={22} class="shrink-0 text-primary" />
                  <span class="shrink-0 font-mono text-xs text-fg-subtle">
                    {shared.date}
                  </span>
                </div>

                <div class="mt-3 mb-4">
                  <span class="inline-block rounded-full border border-accent/40 px-3 py-0.5 text-xs text-accent">
                    {item().highlight}
                  </span>
                </div>

                <blockquote class="text-sm leading-relaxed text-fg-muted">
                  “{item().quote}”
                </blockquote>
              </div>

              <figcaption class="mt-6 border-t border-border pt-4">
                <p class="font-semibold text-fg">
                  {getTestimonialName(id, lang())}
                </p>
                <p class="text-sm text-fg-muted">{item().role}</p>
                <p class="mt-1 text-xs text-fg-subtle">
                  {item().organization} · {item().relationship}
                </p>
              </figcaption>
            </figure>
          );
        }}
      />
    </Section>
  );
};
