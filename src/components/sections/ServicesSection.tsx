import { For, type Component } from "solid-js";
import { SERVICE_IDS, type ServiceId } from "@/types/content";
import { useLanguage } from "@/context/language";
import { Section } from "@/components/layout/Section";
import { TechList } from "@/components/ui/TechList";
import {
  ArrowUpRightIcon,
  BarChartIcon,
  CheckIcon,
  CpuIcon,
  DatabaseIcon,
  ShieldCheckIcon,
} from "@/components/ui/icons";

const SERVICE_ICONS: Record<ServiceId, Component<{ size?: number; class?: string }>> = {
  erpOperations: DatabaseIcon,
  financialControl: ShieldCheckIcon,
  biDashboards: BarChartIcon,
  processAutomation: CpuIcon,
};

const SERVICE_TILES: Record<ServiceId, string> = {
  erpOperations: "sky",
  financialControl: "mint",
  biDashboards: "peach",
  processAutomation: "lilac",
};

const ordinal = (index: number) => String(index + 1).padStart(2, "0");

export const ServicesSection: Component = () => {
  const { lang, copy } = useLanguage();
  const svcCopy = () => copy().services;

  const workflowPillars = () =>
    lang() === "es"
      ? [
          {
            tag: "Auditoría ERP",
            title: "Diagnóstico & Trazabilidad",
            detail: "Mapeo de flujos ERP, compras y control documental.",
          },
          {
            tag: "NetSuite",
            title: "Estandarización Operativa",
            detail: "Catálogos maestros, controles y conciliaciones.",
          },
          {
            tag: "Python & SQL",
            title: "Automatización ETL",
            detail: "Limpieza XML/JSON y modelado relacional reproducible.",
          },
          {
            tag: "Power BI",
            title: "Inteligencia Financiera",
            detail: "Modelo estrella DAX y KPIs ejecutivos en tiempo real.",
          },
        ]
      : [
          {
            tag: "ERP Audit",
            title: "Discovery & Traceability",
            detail: "Mapping ERP workflows, procurement and document controls.",
          },
          {
            tag: "NetSuite",
            title: "Operational Standardization",
            detail: "Master catalogs, audit trail and reconciliations.",
          },
          {
            tag: "Python & SQL",
            title: "ETL Automation",
            detail: "XML/JSON cleansing and reproducible relational schemas.",
          },
          {
            tag: "Power BI",
            title: "Financial Intelligence",
            detail: "DAX star schema and executive KPIs in real time.",
          },
        ];

  return (
    <Section
      id="services"
      eyebrow={svcCopy().eyebrow}
      title={svcCopy().title}
      subtitle={svcCopy().subtitle}
    >
      {/* Numbered workflow cadence */}
      <ol class="enter-each mb-10 grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
        <For each={workflowPillars()}>
          {(wf, idx) => (
            <li class="border-t border-border pt-4">
              <p class="font-mono text-xs text-fg-subtle">
                {ordinal(idx())} · {wf.tag}
              </p>
              <h3 class="mt-1 font-display text-lg text-fg">{wf.title}</h3>
              <p class="mt-1 text-sm leading-relaxed text-fg-muted">{wf.detail}</p>
            </li>
          )}
        </For>
      </ol>

      {/* Editorial Service Entries */}
      <div class="enter-each grid gap-6 md:grid-cols-2">
        <For each={SERVICE_IDS}>
          {(svcId, idx) => {
            const item = () => svcCopy().items[svcId];
            const Icon = SERVICE_ICONS[svcId];
            return (
              <article class="service-entry record-card flex flex-col justify-between rounded-2xl border border-border bg-surface p-6">
                <div>
                  <div class="flex items-start justify-between gap-4">
                    <span
                      aria-hidden="true"
                      class="service-icon grid h-16 w-16 shrink-0 place-items-center rounded-2xl text-fg"
                      style={{
                        background: `var(--color-tile-${SERVICE_TILES[svcId]})`,
                      }}
                    >
                      <Icon size={26} />
                    </span>
                    <span class="font-mono text-xs text-fg-subtle tabular-nums">
                      {ordinal(idx())}
                    </span>
                  </div>

                  <h3 class="mt-5 font-display text-2xl leading-snug text-fg">
                    {item().title}
                  </h3>
                  <p class="mt-1 font-mono text-xs leading-relaxed text-accent">
                    {item().tagline}
                  </p>
                  <p class="mt-3 text-sm leading-relaxed text-fg-muted">
                    {item().description}
                  </p>

                  <div class="mt-5 border-t border-border pt-4">
                    <p class="font-mono text-xs uppercase tracking-wider text-fg-subtle">
                      {svcCopy().deliverablesLabel}
                    </p>
                    <ul class="mt-2.5 space-y-2 text-sm text-fg-muted">
                      <For each={item().deliverables}>
                        {(del) => (
                          <li class="flex items-start gap-2.5">
                            <CheckIcon size={15} class="mt-1 shrink-0 text-success" />
                            <span>{del}</span>
                          </li>
                        )}
                      </For>
                    </ul>
                  </div>

                  <div class="mt-5 rounded-xl border border-border bg-bg p-3.5 text-sm">
                    <span class="font-mono text-xs uppercase tracking-wider text-fg-subtle">
                      {svcCopy().impactLabel}:{" "}
                    </span>
                    <span class="font-medium text-fg">{item().impact}</span>
                  </div>
                </div>

                <div class="mt-6 space-y-4">
                  <TechList items={item().tags} />
                  <div class="border-t border-border pt-3">
                    <a
                      href="#contact"
                      class="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-fg transition-colors hover:text-accent"
                    >
                      <span>{svcCopy().ctaLabel}</span>
                      <ArrowUpRightIcon size={16} class="service-arrow text-fg-muted" />
                    </a>
                  </div>
                </div>
              </article>
            );
          }}
        </For>
      </div>
    </Section>
  );
};
