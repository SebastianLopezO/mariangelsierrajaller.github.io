import type { Component } from "solid-js";
import { useLanguage } from "@/context/language";
import { buildHomePath } from "@/lib/paths";
import { ArrowLeftIcon } from "@/components/ui/icons";

export const NotFoundPage: Component = () => {
  const { lang } = useLanguage();

  const copy = () =>
    lang() === "es"
      ? {
          code: "404",
          title: "Ruta no encontrada",
          description:
            "La página o sección que buscas no existe o cambió de ubicación. Puedes regresar a la vista principal del portafolio.",
          esCta: "Ir al portafolio (ES)",
          enCta: "Go to portfolio (EN)",
        }
      : {
          code: "404",
          title: "Page not found",
          description:
            "The page or section you are looking for does not exist or has moved. Return to the main portfolio views below.",
          esCta: "Ir al portafolio (ES)",
          enCta: "Go to portfolio (EN)",
        };

  return (
    <section class="container-page flex min-h-[75dvh] max-w-2xl flex-col items-center justify-center pt-[calc(var(--header-height)+3rem)] pb-20 text-center">
      <p class="font-mono text-xs uppercase tracking-[0.22em] text-accent">
        HTTP {copy().code}
      </p>
      <h1 class="mt-3 text-display text-fg">{copy().title}</h1>
      <p class="mt-4 text-base leading-relaxed text-fg-muted">
        {copy().description}
      </p>
      <div class="mt-8 flex flex-wrap justify-center gap-3">
        <a
          href={buildHomePath("es", "general")}
          class="inline-flex h-12 items-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-hover"
        >
          <ArrowLeftIcon size={15} />
          <span>{copy().esCta}</span>
        </a>
        <a
          href={buildHomePath("en", "general")}
          class="inline-flex h-12 items-center gap-2 rounded-full border border-border-strong px-6 text-sm font-semibold text-fg transition-colors hover:bg-surface-raised"
        >
          <span>{copy().enCta}</span>
        </a>
      </div>
    </section>
  );
};
