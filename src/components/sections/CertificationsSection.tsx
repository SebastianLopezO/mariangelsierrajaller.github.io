import { For, type Component } from "solid-js";
import { useLanguage } from "@/context/language";
import { useRole } from "@/context/role";
import {
  CERTIFICATION_ORDER,
  CERTIFICATIONS_SHARED,
  getCertificationIssuer,
} from "@/content/shared/certifications";
import { buildDetailIndexPath, buildDetailItemPath } from "@/lib/paths";
import { Section } from "@/components/layout/Section";
import { ArrowRightIcon, ArrowUpRightIcon, CheckIcon } from "@/components/ui/icons";

export const CertificationsSection: Component = () => {
  const { lang, copy } = useLanguage();
  const { role, locked } = useRole();
  const certCopy = () => copy().certifications;

  return (
    <Section
      id="certifications"
      eyebrow={certCopy().eyebrow}
      title={certCopy().title}
      subtitle={certCopy().subtitle}
      action={
        <a
          href={buildDetailIndexPath(lang(), "certifications", role(), locked())}
          class="inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-full border border-border-strong px-4 text-sm font-semibold text-fg transition-colors hover:bg-surface-raised"
        >
          <span>{certCopy().viewAllLabel}</span>
          <ArrowRightIcon size={15} />
        </a>
      }
    >
      {/* Editorial hairline-ruled two-column index matching MyPortfolio */}
      <ul
        data-testid="certifications-list"
        class="enter-each grid border-b border-border md:grid-cols-2 md:gap-x-12"
      >
        <For each={CERTIFICATION_ORDER}>
          {(certId) => {
            const shared = CERTIFICATIONS_SHARED[certId];
            const item = () => certCopy().items[certId];
            const detailHref = () =>
              buildDetailItemPath(
                lang(),
                "certifications",
                shared.slug,
                role(),
                locked(),
              );
            return (
              <li
                data-testid={`certification-item-${certId}`}
                class="flex flex-col border-t border-border py-6"
              >
                <div class="flex items-start justify-between gap-4">
                  <h3 class="font-display text-xl leading-snug text-fg">
                    <a
                      href={detailHref()}
                      class="inline-flex min-h-11 items-center py-0.5 transition-colors hover:text-accent"
                    >
                      {item().title}
                    </a>
                  </h3>
                  <span class="mt-2.5 shrink-0 font-mono text-xs text-fg-subtle tabular-nums">
                    {shared.year}
                  </span>
                </div>

                <p class="font-mono text-xs text-fg-subtle">
                  {getCertificationIssuer(certId, lang())}
                </p>

                <p class="mt-3 text-sm leading-relaxed text-fg-muted">
                  {item().summary}
                </p>

                <ul class="mt-4 space-y-1.5 text-sm text-fg-muted">
                  <For each={item().competencies}>
                    {(comp) => (
                      <li class="flex items-start gap-2">
                        <CheckIcon size={14} class="mt-1 shrink-0 text-accent" />
                        <span>{comp}</span>
                      </li>
                    )}
                  </For>
                </ul>

                <div class="mt-auto pt-4">
                  <a
                    href={detailHref()}
                    class="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-fg transition-colors hover:text-accent"
                  >
                    <span>{certCopy().viewDetailLabel}</span>
                    <ArrowUpRightIcon size={15} />
                  </a>
                </div>
              </li>
            );
          }}
        </For>
      </ul>
    </Section>
  );
};
