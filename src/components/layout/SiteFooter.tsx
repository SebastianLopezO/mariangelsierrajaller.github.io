import { For, type Component } from "solid-js";
import { DETAIL_COLLECTIONS, type SectionId } from "@/types/content";
import { useLanguage } from "@/context/language";
import { useRole } from "@/context/role";
import { PROFILE } from "@/content/shared/profile";
import { SITE } from "@/content/shared/site";
import { BUILD_DATE } from "@/lib/base";
import {
  buildDetailIndexPath,
  buildHomePath,
  buildProjectsIndexPath,
  withRoleQuery,
} from "@/lib/paths";
import {
  GitHubBrandIcon,
  LinkedInBrandIcon,
  MailBrandIcon,
  PhoneBrandIcon,
} from "./BrandIcons";
import { ArrowUpIcon } from "@/components/ui/icons";
import { ValleySky } from "@/components/valley/ValleySky";
import { ValleyStreet } from "@/components/valley/ValleyStreet";

const FOOTER_SECTIONS: readonly SectionId[] = [
  "about",
  "experience",
  "projects",
  "skills",
  "resume",
  "contact",
];

export const SiteFooter: Component = () => {
  const { lang, copy } = useLanguage();
  const { role, locked } = useRole();
  const year = new Date().getFullYear();

  const detailLabels = () => ({
    experience: copy().ui.footer.experienceIndexLabel,
    education: copy().ui.footer.educationIndexLabel,
    certifications: copy().ui.footer.certificationsIndexLabel,
  });

  return (
    <footer
      data-testid="site-footer"
      class="relative isolate overflow-x-clip pt-16 pb-24 sm:pb-0"
    >
      <ValleySky area="footer" />
      <div aria-hidden="true" class="pointer-events-none absolute inset-x-0 top-0">
        <div class="container-page">
          <span class="block border-t border-border" />
        </div>
      </div>

      <div class="container-page grid gap-10 md:grid-cols-[1fr_2fr]">
        <div>
          <p data-testid="footer-brand" class="font-display text-2xl text-fg">
            {PROFILE.fullName}
          </p>
          <p class="mt-2 font-mono text-xs text-fg-subtle">
            {PROFILE.location.city}, {PROFILE.location.country}
          </p>
          <p class="mt-3 max-w-md text-sm leading-relaxed text-fg-muted">
            {copy().ui.footer.tagline}
          </p>

          <ul data-testid="footer-direct-links" class="mt-6 flex gap-3">
            <li>
              <a
                href={SITE.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                class="grid h-11 w-11 place-items-center rounded-md border border-border text-fg-muted transition-colors hover:border-primary hover:text-primary"
              >
                <LinkedInBrandIcon size={18} />
              </a>
            </li>
            <li>
              <a
                href={SITE.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                class="grid h-11 w-11 place-items-center rounded-md border border-border text-fg-muted transition-colors hover:border-primary hover:text-primary"
              >
                <GitHubBrandIcon size={18} />
              </a>
            </li>
            <li>
              <a
                href={`mailto:${SITE.email}`}
                aria-label="Email"
                class="grid h-11 w-11 place-items-center rounded-md border border-border text-fg-muted transition-colors hover:border-primary hover:text-primary"
              >
                <MailBrandIcon size={18} />
              </a>
            </li>
            <li>
              <a
                href={`tel:+${SITE.whatsappNumber}`}
                aria-label="Phone"
                class="grid h-11 w-11 place-items-center rounded-md border border-border text-fg-muted transition-colors hover:border-primary hover:text-primary"
              >
                <PhoneBrandIcon size={18} />
              </a>
            </li>
          </ul>
        </div>

        <div class="grid gap-8 sm:grid-cols-2 lg:gap-12">
          <nav aria-label={copy().ui.footer.navigationTitle}>
            <p class="font-mono text-xs text-fg-subtle">
              {copy().ui.footer.navigationTitle}
            </p>
            <ul class="mt-3 grid grid-cols-2 gap-x-6 gap-y-1">
              <For each={FOOTER_SECTIONS}>
                {(secId) => (
                  <li>
                    <a
                      href={withRoleQuery(
                        buildHomePath(lang(), role(), secId),
                        undefined,
                        locked(),
                      )}
                      class="inline-flex min-h-11 items-center text-sm text-fg-muted transition-colors hover:text-fg"
                    >
                      {copy().ui.navItems[secId]}
                    </a>
                  </li>
                )}
              </For>
            </ul>
          </nav>

          <nav aria-label={copy().ui.footer.resourcesTitle}>
            <p class="font-mono text-xs text-fg-subtle">
              {copy().ui.footer.resourcesTitle}
            </p>
            <ul class="mt-3 grid grid-cols-1 gap-y-1">
              <li>
                <a
                  href={buildProjectsIndexPath(lang(), role(), locked())}
                  class="inline-flex min-h-11 items-center text-sm text-fg-muted transition-colors hover:text-fg"
                >
                  {copy().ui.footer.projectsIndexLabel}
                </a>
              </li>
              <For each={DETAIL_COLLECTIONS}>
                {(collection) => (
                  <li>
                    <a
                      href={buildDetailIndexPath(lang(), collection, role(), locked())}
                      class="inline-flex min-h-11 items-center text-sm text-fg-muted transition-colors hover:text-fg"
                    >
                      {detailLabels()[collection]}
                    </a>
                  </li>
                )}
              </For>
            </ul>
          </nav>
        </div>
      </div>

      <div class="container-page mt-12 flex flex-col items-start justify-between gap-4 border-t border-border pt-6 text-sm text-fg-subtle sm:flex-row sm:items-center">
        <p class="shrink-0">
          © {year} {PROFILE.shortName}. {copy().ui.footer.rights}
        </p>
        <div class="flex flex-wrap items-center gap-4">
          <p class="font-mono text-xs">
            {copy().ui.footer.builtWith} · {copy().ui.footer.updatedLabel} {BUILD_DATE}
          </p>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            aria-label={copy().ui.backToTopLabel}
            class="inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-full border border-border-strong px-4 font-mono text-xs text-fg-muted transition-colors hover:border-primary hover:bg-surface-raised hover:text-fg"
          >
            <ArrowUpIcon size={13} />
            <span>{copy().ui.backToTopLabel}</span>
          </button>
        </div>
      </div>

      <ValleyStreet class="mt-10" />
    </footer>
  );
};
