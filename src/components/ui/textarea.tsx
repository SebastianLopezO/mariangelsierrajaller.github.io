import { splitProps, type Component, type JSX } from "solid-js";

export const Textarea: Component<JSX.TextareaHTMLAttributes<HTMLTextAreaElement>> = (props) => {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <textarea
      {...rest}
      class={`w-full rounded-xl border border-border bg-bg px-4 py-3 text-base text-fg placeholder:text-fg-subtle transition-colors focus:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:text-sm ${local.class ?? ""}`}
    />
  );
};
