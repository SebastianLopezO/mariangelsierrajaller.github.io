import type { Component } from "solid-js";
import { useLanguage } from "@/context/language";
import { SITE } from "@/content/shared/site";
import { WhatsAppBrandIcon } from "./BrandIcons";

export const WhatsAppButton: Component = () => {
  const { lang, copy } = useLanguage();
  const presetText = () =>
    lang() === "es"
      ? "Hola Mariangel, visité tu portafolio web y me gustaría conversar contigo."
      : "Hi Mariangel, I visited your portfolio and would like to connect with you.";

  const href = () =>
    `https://wa.me/${SITE.whatsappNumber}?text=${encodeURIComponent(presetText())}`;

  return (
    <a
      href={href()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={copy().ui.whatsappFloatLabel}
      title={copy().ui.whatsappFloatLabel}
      class="floating-action fixed right-3 bottom-3 z-40 grid h-11 w-11 place-items-center rounded-full bg-primary text-on-primary shadow-glow hover:scale-105 hover:bg-primary-hover md:right-5 md:bottom-5 md:h-12 md:w-12"
    >
      <WhatsAppBrandIcon size={20} />
    </a>
  );
};
