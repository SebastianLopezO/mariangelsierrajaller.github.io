import { createSignal, onCleanup, onMount, Show, type Component } from "solid-js";
import { useLanguage } from "@/context/language";
import { getAssistantKb } from "@/content/assistant";
import { BotIcon } from "@/components/ui/icons";
import { AssistantPanel } from "./AssistantPanel";

export const AssistantLauncher: Component = () => {
  const { lang } = useLanguage();
  const [open, setOpen] = createSignal(false);
  const kb = () => getAssistantKb(lang());
  let launcherRef: HTMLButtonElement | undefined;

  const closeAssistant = () => {
    setOpen(false);
    launcherRef?.focus();
  };

  onMount(() => {
    if (typeof window === "undefined") return;

    const onOpenEvent = () => setOpen(true);
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      } else if (e.key === "Escape" && open()) {
        closeAssistant();
      }
    };

    window.addEventListener("portfolio:open-assistant", onOpenEvent);
    window.addEventListener("keydown", onKeyDown);
    onCleanup(() => {
      window.removeEventListener("portfolio:open-assistant", onOpenEvent);
      window.removeEventListener("keydown", onKeyDown);
    });
  });

  return (
    <>
      <button
        ref={launcherRef}
        type="button"
        data-testid="assistant-launcher"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="dialog"
        aria-expanded={open()}
        aria-label={kb().launcherAriaLabel}
        title={kb().launcherAriaLabel}
        class="floating-action fixed right-16 bottom-3 z-40 grid h-11 w-11 place-items-center rounded-full border border-border-strong bg-surface text-fg shadow-glow hover:scale-105 hover:border-primary hover:bg-surface-raised md:right-20 md:bottom-5 md:h-12 md:w-12"
      >
        <BotIcon size={20} />
      </button>

      <Show when={open()}>
        <AssistantPanel onClose={closeAssistant} />
      </Show>
    </>
  );
};
