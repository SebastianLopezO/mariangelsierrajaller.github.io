import { createSignal, onMount, Show, type Component } from "solid-js";
import { useLanguage } from "@/context/language";
import { MoonIcon, SunIcon } from "@/components/ui/icons";

type Theme = "light" | "dark";

const STORAGE_KEY = "theme";
const BAR_COLORS: Record<Theme, string> = { light: "#fbfcfd", dark: "#0d0d0d" };

const currentTheme = (): Theme => {
  if (typeof document === "undefined") return "dark";
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
};

const syncThemeColor = (theme: Theme) => {
  if (typeof document === "undefined") return;
  for (const meta of document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')) {
    meta.content = BAR_COLORS[theme];
  }
};

export const ThemeToggle: Component<{ class?: string }> = (props) => {
  const { lang } = useLanguage();
  const [theme, setTheme] = createSignal<Theme>("dark");

  onMount(() => {
    const active = currentTheme();
    setTheme(active);
    syncThemeColor(active);
  });

  const toggle = () => {
    const next: Theme = theme() === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    syncThemeColor(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Storage unavailable in private mode
    }
    setTheme(next);
  };

  const label = () => {
    if (theme() === "dark") {
      return lang() === "es" ? "Cambiar a modo claro" : "Switch to light mode";
    }
    return lang() === "es" ? "Cambiar a modo oscuro" : "Switch to dark mode";
  };

  return (
    <button
      type="button"
      data-testid="theme-toggle"
      onClick={toggle}
      aria-label={label()}
      title={label()}
      class={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-fg-muted transition-colors hover:bg-surface-raised hover:text-fg ${props.class ?? ""}`}
    >
      <Show when={theme() === "dark"} fallback={<MoonIcon size={18} />}>
        <SunIcon size={18} />
      </Show>
    </button>
  );
};
