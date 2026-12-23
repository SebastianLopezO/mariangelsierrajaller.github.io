import { createEffect, createSignal, For, onCleanup, onMount, Show, type Component } from "solid-js";
import { useLanguage } from "@/context/language";
import { useRole } from "@/context/role";
import { useRouter } from "@/routes/router-context";
import { orderedSectionsForRole } from "@/lib/role-view";
import { buildHomePath, withRoleQuery } from "@/lib/paths";
import { PROFILE } from "@/content/shared/profile";
import { BotIcon, CloseIcon, MenuIcon } from "@/components/ui/icons";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { ThemeToggle } from "./ThemeToggle";

const SCROLLED_AT = 8;

export const SiteHeader: Component = () => {
  const { lang, copy } = useLanguage();
  const { role, locked } = useRole();
  const { route } = useRouter();
  const [menuOpen, setMenuOpen] = createSignal(false);
  const [scrolled, setScrolled] = createSignal(false);
  const [activeSection, setActiveSection] = createSignal<string>("");
  let menuButtonRef: HTMLButtonElement | undefined;
  let menuPanelRef: HTMLDivElement | undefined;

  createEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.toggleAttribute("data-menu-open", menuOpen());
  });

  onCleanup(() => {
    if (typeof document !== "undefined") {
      document.documentElement.removeAttribute("data-menu-open");
    }
  });

  onMount(() => {
    if (typeof window === "undefined") return;

    const current = document.documentElement.dataset.activeSection;
    if (current) {
      setActiveSection(current);
    } else if (window.location.hash) {
      setActiveSection(window.location.hash.replace(/^#/, ""));
    }

    let frame = 0;
    const updateScroll = () => {
      frame = 0;
      setScrolled(window.scrollY > SCROLLED_AT);
    };
    const scheduleScroll = () => {
      if (!frame) frame = requestAnimationFrame(updateScroll);
    };
    updateScroll();

    const onActiveSection = (e: Event) => {
      const custom = e as CustomEvent<string>;
      if (typeof custom.detail === "string") {
        setActiveSection(custom.detail);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && menuOpen()) {
        setMenuOpen(false);
        menuButtonRef?.focus();
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (
        menuOpen() &&
        !menuPanelRef?.contains(target) &&
        !menuButtonRef?.contains(target)
      ) {
        setMenuOpen(false);
      }
    };

    window.addEventListener("scroll", scheduleScroll, { passive: true });
    window.addEventListener("portfolio:active-section", onActiveSection);
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);

    onCleanup(() => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scheduleScroll);
      window.removeEventListener("portfolio:active-section", onActiveSection);
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    });
  });

  const allSections = () => orderedSectionsForRole(role());
  const primarySections = () => allSections().slice(0, 6);
  const isHome = () => route().kind === "home";

  const sectionHref = (sectionId: string) =>
    isHome()
      ? `#${sectionId}`
      : withRoleQuery(buildHomePath(lang(), role(), sectionId), undefined, locked());

  const homeHref = () =>
    withRoleQuery(buildHomePath(lang(), role()), undefined, locked());

  const toggleMenu = () => {
    const next = !menuOpen();
    setMenuOpen(next);
    if (next) {
      queueMicrotask(() => menuPanelRef?.querySelector<HTMLElement>("a, button")?.focus());
    }
  };

  const openAssistant = () => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("portfolio:open-assistant"));
    }
    setMenuOpen(false);
  };

  return (
    <header
      data-testid="site-header"
      data-scrolled={scrolled() || undefined}
      data-open={menuOpen() || undefined}
      class="site-header fixed inset-x-0 top-0 z-50"
    >
      <span aria-hidden="true" class="header-backdrop" />

      <div class="container-page relative flex h-(--header-height) items-center justify-between gap-3 sm:gap-6">
        <a
          href={homeHref()}
          aria-label={copy().ui.brandTitle}
          data-testid="header-brand"
          class="inline-flex min-h-11 shrink-0 items-center whitespace-nowrap font-display text-base leading-tight tracking-tight text-fg transition-colors hover:text-fg-muted sm:text-lg"
        >
          {PROFILE.shortName}
        </a>

        <nav
          aria-label={copy().ui.navAriaLabel}
          data-testid="header-nav"
          class="hidden min-w-0 flex-1 lg:block"
        >
          <ul class="flex flex-nowrap items-center justify-center gap-x-1">
            <For each={primarySections()}>
              {(secId) => {
                const isActive = () => isHome() && activeSection() === secId;
                return (
                  <li class="shrink-0">
                    <a
                      href={sectionHref(secId)}
                      aria-current={isActive() ? "location" : undefined}
                      class={`inline-flex min-h-11 items-center whitespace-nowrap rounded-full px-2.5 text-sm decoration-1 underline-offset-[0.35rem] transition-colors ${
                        isActive()
                          ? "text-fg underline"
                          : "text-fg-muted hover:text-fg"
                      }`}
                    >
                      {copy().ui.navItems[secId]}
                    </a>
                  </li>
                );
              }}
            </For>
          </ul>
        </nav>

        <div
          data-testid="header-controls"
          class="header-controls flex shrink-0 items-center gap-1 rounded-full p-1"
        >
          <LanguageSwitcher class="header-language" />
          <ThemeToggle />
          <button
            ref={menuButtonRef}
            type="button"
            data-testid="header-menu-toggle"
            onClick={toggleMenu}
            aria-expanded={menuOpen()}
            aria-controls="mobile-nav-drawer"
            aria-label={menuOpen() ? copy().ui.mobileMenuClose : copy().ui.mobileMenuOpen}
            class="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-border-strong bg-surface text-fg transition-colors hover:border-primary hover:bg-surface-raised"
          >
            <Show when={menuOpen()} fallback={<MenuIcon size={18} />}>
              <CloseIcon size={18} />
            </Show>
          </button>
        </div>
      </div>

      <Show when={menuOpen()}>
        <div
          aria-hidden="true"
          onClick={() => setMenuOpen(false)}
          class="fixed inset-0 -z-10 bg-bg/80"
        />
        <div
          ref={menuPanelRef}
          id="mobile-nav-drawer"
          data-testid="site-menu"
          class="site-menu appear overflow-y-auto"
        >
          <nav aria-label={copy().ui.navAriaLabel}>
            <ul class="grid gap-0.5">
              <For each={allSections()}>
                {(secId) => {
                  const isActive = () => isHome() && activeSection() === secId;
                  return (
                    <li>
                      <a
                        href={sectionHref(secId)}
                        onClick={() => setMenuOpen(false)}
                        aria-current={isActive() ? "location" : undefined}
                        class={`group flex min-h-11 items-center gap-3 rounded-xl px-3 py-2 text-sm transition-colors hover:bg-surface-raised hover:text-fg ${
                          isActive() ? "text-fg" : "text-fg-muted"
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          class={`h-1.5 w-1.5 shrink-0 rounded-full ${
                            isActive() ? "bg-accent" : "bg-transparent"
                          }`}
                        />
                        {copy().ui.navItems[secId]}
                      </a>
                    </li>
                  );
                }}
              </For>
            </ul>
          </nav>

          <div class="mt-2 space-y-2 border-t border-border px-2 pt-3 pb-1">
            <button
              type="button"
              onClick={openAssistant}
              class="requires-js flex min-h-11 w-full items-center justify-between rounded-xl border border-border bg-surface px-3 py-2 text-xs font-medium text-fg transition-colors hover:border-border-strong hover:bg-surface-raised"
            >
              <span class="inline-flex items-center gap-2">
                <BotIcon size={15} class="text-accent" />
                <span>{lang() === "es" ? "Asistente Q&A" : "Q&A Assistant"}</span>
              </span>
              <kbd class="hidden font-mono text-[11px] text-fg-subtle sm:inline-block">Ctrl K</kbd>
            </button>
            <div class="sm:hidden">
              <LanguageSwitcher class="w-full justify-center" />
            </div>
          </div>
        </div>
      </Show>

      <span
        aria-hidden="true"
        data-testid="reading-progress"
        class="reading-progress"
      />
    </header>
  );
};
