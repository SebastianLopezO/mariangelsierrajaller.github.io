import { For, Show, type Component } from "solid-js";
import { ROLE_IDS, type RoleId } from "@/types/content";
import { useLanguage } from "@/context/language";
import { useRole } from "@/context/role";
import { buildHomePath } from "@/lib/paths";

export const RoleSwitcher: Component = () => {
  const { lang, copy } = useLanguage();
  const { role, locked } = useRole();

  const labelFor = (id: RoleId) => copy().ui.roleLabels[id].short;

  return (
    <Show when={!locked()}>
      <nav
        data-role-switcher
        aria-label={copy().ui.roleSwitcherLabel}
        class="scrollbar-none inline-flex max-w-full flex-nowrap items-center gap-1 overflow-x-auto rounded-full border border-border bg-surface p-1 text-xs"
      >
        <For each={ROLE_IDS}>
          {(target) => {
            const active = () => role() === target;
            return (
              <a
                href={buildHomePath(lang(), target)}
                aria-current={active() ? "page" : undefined}
                title={copy().ui.roleLabels[target].description}
                class={`inline-flex min-h-9 shrink-0 items-center whitespace-nowrap rounded-full px-2.5 py-1 font-medium transition-colors sm:px-3.5 ${
                  active()
                    ? "bg-primary text-on-primary"
                    : "text-fg-muted hover:text-fg"
                }`}
              >
                {labelFor(target)}
              </a>
            );
          }}
        </For>
      </nav>
    </Show>
  );
};
