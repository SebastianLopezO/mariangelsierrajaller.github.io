import { createSignal, For, Show, type Component } from "solid-js";
import { useLanguage } from "@/context/language";
import { SITE } from "@/content/shared/site";
import {
  buildMailtoHref,
  buildWebmailHref,
  buildWhatsappHref,
  validateContact,
  type WebmailService,
} from "@/lib/contact";
import { Section } from "@/components/layout/Section";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  GitHubBrandIcon,
  LinkedInBrandIcon,
  MailBrandIcon,
  MapPinBrandIcon,
  PhoneBrandIcon,
  WhatsAppBrandIcon,
} from "@/components/layout/BrandIcons";
import { CheckIcon, CopyIcon, SendIcon } from "@/components/ui/icons";

const WEBMAILS: readonly { id: WebmailService; name: string }[] = [
  { id: "gmail", name: "Gmail" },
  { id: "outlook", name: "Outlook" },
];

export const ContactSection: Component = () => {
  const { lang, copy } = useLanguage();
  const [name, setName] = createSignal("");
  const [email, setEmail] = createSignal("");
  const [subject, setSubject] = createSignal("");
  const [message, setMessage] = createSignal("");
  const [copied, setCopied] = createSignal<"done" | "failed" | null>(null);
  const [feedback, setFeedback] = createSignal<{ kind: "error" | "ok"; text: string } | null>(
    null,
  );

  const contact = () => copy().contact;
  const [mailbox, domain] = SITE.email.split("@");

  const currentPayload = () => ({
    name: name(),
    email: email(),
    subject: subject(),
    message: message(),
  });

  const handleDispatch = (channel: "whatsapp" | "email" | WebmailService) => {
    const payload = currentPayload();
    if (!validateContact(payload)) {
      setFeedback({ kind: "error", text: contact().form.validationError });
      return;
    }

    const href =
      channel === "whatsapp"
        ? buildWhatsappHref(payload, lang())
        : channel === "email"
          ? buildMailtoHref(payload, lang())
          : buildWebmailHref(channel, payload, lang());

    setFeedback({ kind: "ok", text: contact().form.readyNotice });

    if (typeof window !== "undefined") {
      if (channel === "email") {
        window.location.href = href;
      } else {
        window.open(href, "_blank", "noopener,noreferrer");
      }
    }
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SITE.email);
      setCopied("done");
    } catch {
      setCopied("failed");
    }
  };

  const copiedLabel = () => {
    const state = copied();
    if (!state) return "";
    if (state === "done") return lang() === "es" ? "Correo copiado" : "Email copied";
    return lang() === "es" ? "No se pudo copiar" : "Could not copy email";
  };

  const resetForm = () => {
    setName("");
    setEmail("");
    setSubject("");
    setMessage("");
    setFeedback(null);
  };

  return (
    <Section
      id="contact"
      eyebrow={contact().eyebrow}
      title={contact().title}
      subtitle={contact().subtitle}
      layout="pair"
      intro={
        <div class="mt-10">
          <h3 class="text-title text-fg">{contact().connectTitle}</h3>
          <p class="mt-3 text-fg-muted">{contact().connectDescription}</p>

          <ul data-testid="contact-details" class="mt-8 space-y-5">
            <li class="flex items-center gap-3 sm:gap-4">
              <span class="grid h-11 w-11 shrink-0 place-items-center rounded-md border border-border bg-surface text-primary">
                <MapPinBrandIcon size={18} />
              </span>
              <div class="min-w-0">
                <p class="text-sm text-fg-subtle">{contact().cards.locationLabel}</p>
                <a
                  href={SITE.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  class="inline-flex min-h-11 items-center text-fg transition-colors hover:text-accent"
                >
                  {contact().cards.locationValue}
                </a>
              </div>
            </li>

            <li class="flex items-center gap-3 sm:gap-4">
              <span class="grid h-11 w-11 shrink-0 place-items-center rounded-md border border-border bg-surface text-primary">
                <PhoneBrandIcon size={18} />
              </span>
              <div class="min-w-0">
                <p class="text-sm text-fg-subtle">{contact().cards.phoneLabel}</p>
                <a
                  href={`tel:+${SITE.whatsappNumber}`}
                  class="inline-flex min-h-11 items-center text-fg transition-colors hover:text-accent"
                >
                  {SITE.phoneDisplay}
                </a>
              </div>
            </li>

            <li class="flex items-center gap-3 sm:gap-4">
              <span class="grid h-11 w-11 shrink-0 place-items-center rounded-md border border-border bg-surface text-primary">
                <MailBrandIcon size={18} />
              </span>
              <div class="min-w-0 flex-1">
                <p class="text-sm text-fg-subtle">{contact().cards.emailLabel}</p>
                <a
                  href={`mailto:${SITE.email}`}
                  data-testid="contact-email-link"
                  class="inline-flex min-h-11 items-center break-all text-sm text-fg transition-colors hover:text-accent sm:text-base"
                >
                  {mailbox}
                  <wbr />@{domain}
                </a>
                <p
                  role="status"
                  data-testid="contact-copy-status"
                  class="text-xs text-fg-subtle"
                >
                  {copiedLabel()}
                </p>
              </div>
              <button
                type="button"
                data-testid="contact-copy-email"
                onClick={() => void copyEmail()}
                aria-label={lang() === "es" ? "Copiar correo electrónico" : "Copy email address"}
                title={lang() === "es" ? "Copiar correo electrónico" : "Copy email address"}
                class="grid h-11 w-11 shrink-0 place-items-center rounded-md border border-border text-fg-muted transition-colors hover:border-primary hover:text-primary"
              >
                <Show when={copied() === "done"} fallback={<CopyIcon size={18} />}>
                  <CheckIcon size={18} class="text-success" />
                </Show>
              </button>
            </li>

            <li class="flex items-center gap-3 sm:gap-4">
              <span class="grid h-11 w-11 shrink-0 place-items-center rounded-md border border-border bg-surface text-primary">
                <LinkedInBrandIcon size={18} />
              </span>
              <div class="min-w-0">
                <p class="text-sm text-fg-subtle">{contact().cards.linkedinLabel}</p>
                <a
                  href={SITE.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  class="inline-flex min-h-11 items-center text-fg transition-colors hover:text-accent"
                >
                  /{SITE.linkedinHandle}
                </a>
              </div>
            </li>

            <li class="flex items-center gap-3 sm:gap-4">
              <span class="grid h-11 w-11 shrink-0 place-items-center rounded-md border border-border bg-surface text-primary">
                <GitHubBrandIcon size={18} />
              </span>
              <div class="min-w-0">
                <p class="text-sm text-fg-subtle">{contact().cards.githubLabel}</p>
                <a
                  href={SITE.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  class="inline-flex min-h-11 items-center text-fg transition-colors hover:text-accent"
                >
                  /{SITE.githubHandle}
                </a>
              </div>
            </li>
          </ul>
        </div>
      }
    >
      {/* Contact Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleDispatch("whatsapp");
        }}
        novalidate
        data-testid="contact-form"
        class="space-y-5 rounded-xl border border-border bg-surface p-6 shadow-card sm:p-7"
      >
        <div class="grid gap-4 sm:grid-cols-2">
          <div>
            <label for="contact-name" class="mb-2 block text-sm font-semibold text-fg">
              {contact().form.nameLabel}
            </label>
            <Input
              id="contact-name"
              type="text"
              autocomplete="name"
              required
              value={name()}
              onInput={(e) => setName(e.currentTarget.value)}
              placeholder={contact().form.namePlaceholder}
            />
          </div>

          <div>
            <label for="contact-email" class="mb-2 block text-sm font-semibold text-fg">
              {contact().form.emailLabel}
            </label>
            <Input
              id="contact-email"
              type="email"
              autocomplete="email"
              autocapitalize="none"
              spellcheck={false}
              required
              value={email()}
              onInput={(e) => setEmail(e.currentTarget.value)}
              placeholder={contact().form.emailPlaceholder}
            />
          </div>
        </div>

        <div>
          <label for="contact-subject" class="mb-2 block text-sm font-semibold text-fg">
            {contact().form.subjectLabel}
          </label>
          <Input
            id="contact-subject"
            type="text"
            value={subject()}
            onInput={(e) => setSubject(e.currentTarget.value)}
            placeholder={contact().form.subjectPlaceholder}
          />
        </div>

        <div>
          <label for="contact-message" class="mb-2 block text-sm font-semibold text-fg">
            {contact().form.messageLabel}
          </label>
          <Textarea
            id="contact-message"
            rows={5}
            required
            value={message()}
            onInput={(e) => setMessage(e.currentTarget.value)}
            placeholder={contact().form.messagePlaceholder}
          />
        </div>

        <Show when={feedback()}>
          {(fb) => (
            <p
              role="status"
              aria-live="polite"
              class={`rounded-xl border px-3.5 py-2.5 text-sm ${
                fb().kind === "error"
                  ? "border-danger/50 bg-bg text-danger"
                  : "border-success/50 bg-bg text-success"
              }`}
            >
              {fb().text}
            </p>
          )}
        </Show>

        <div class="flex flex-wrap gap-3 pt-1">
          <button
            type="submit"
            data-testid="contact-submit-whatsapp"
            class="inline-flex h-12 flex-auto items-center justify-center gap-2 whitespace-nowrap rounded-full bg-primary px-5 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-hover active:translate-y-px"
          >
            <WhatsAppBrandIcon size={17} />
            <span>{contact().form.sendWhatsapp}</span>
          </button>

          <button
            type="button"
            data-testid="contact-submit-email"
            onClick={() => handleDispatch("email")}
            class="inline-flex h-12 flex-auto items-center justify-center gap-2 whitespace-nowrap rounded-full border border-border-strong px-5 text-sm font-semibold text-fg transition-colors hover:border-primary hover:bg-surface-raised active:translate-y-px"
          >
            <SendIcon size={16} />
            <span>{contact().form.sendEmail}</span>
          </button>
        </div>

        <div class="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-sm text-fg-muted">
          <p class="flex flex-wrap items-center gap-1">
            <span>{lang() === "es" ? "O abre en:" : "Or open in:"}</span>
            <For each={WEBMAILS}>
              {(service) => (
                <button
                  type="button"
                  data-testid={`contact-submit-${service.id}`}
                  onClick={() => handleDispatch(service.id)}
                  class="inline-flex min-h-11 items-center px-2 font-semibold text-fg underline decoration-border-strong underline-offset-4 transition-colors hover:text-accent"
                >
                  {service.name}
                </button>
              )}
            </For>
          </p>

          <button
            type="button"
            onClick={resetForm}
            class="inline-flex min-h-11 items-center whitespace-nowrap rounded-full border border-border px-4 text-xs font-medium text-fg-muted transition-colors hover:border-border-strong hover:text-fg"
          >
            {contact().form.clear}
          </button>
        </div>
      </form>
    </Section>
  );
};
