import { useId, type ComponentProps, type ReactNode } from "react";

export type TextInputProps = Omit<ComponentProps<"input">, "size"> & {
  /** Visible label. Required: every field has a programmatically associated label. */
  label: string;
  helperText?: string;
  /** Error message. Sets aria-invalid and replaces the helper text. */
  error?: string;
  /** Class applied to the wrapper (label + field + message). */
  containerClassName?: string;
  /** Decorative icon shown inside the field start (aria-hidden). */
  leadingIcon?: ReactNode;
};

export function TextInput({
  label,
  helperText,
  error,
  id,
  disabled,
  className,
  containerClassName,
  leadingIcon,
  ...props
}: TextInputProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const messageId = `${inputId}-message`;
  const message = error ?? helperText;

  return (
    <div className={["flex w-full flex-col gap-2", containerClassName].filter(Boolean).join(" ")}>
      <label
        htmlFor={inputId}
        className={["text-label", disabled ? "text-content-disabled" : "text-content-primary"].join(" ")}
      >
        {label}
      </label>
      <div className="relative">
        {leadingIcon ? (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-4 top-1/2 z-10 flex -translate-y-1/2 text-icon-muted"
          >
            {leadingIcon}
          </span>
        ) : null}
        <input
          id={inputId}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={message ? messageId : undefined}
          className={[
            "min-h-12 w-full rounded-vit-md border bg-surface-page px-4 py-3 text-body text-content-primary",
            "placeholder:text-content-muted",
            // focus-within (not focus-visible): the native date/time picker button lives in the input's shadow
            // tree and never matches :focus on the input, which would leave that tab stop with no ring.
            "focus-within:outline-2 focus-within:-outline-offset-1",
            "disabled:cursor-not-allowed disabled:border-line-default disabled:bg-surface-disabled disabled:text-content-disabled disabled:placeholder:text-content-disabled",
            // An invalid field keeps danger styling while focused (the teal focus color would hide the error).
            error
              ? "border-line-danger focus-within:border-line-danger focus-within:outline-line-danger"
              : "border-line-input focus-within:border-line-focus focus-within:outline-line-focus",
            leadingIcon ? "pl-11" : "",
            className,
          ]
            .filter(Boolean)
            .join(" ")}
          {...props}
        />
      </div>
      {message ? (
        <p
          id={messageId}
          // Helper/error text stays readable (4.5:1) even when the field is disabled: it is not a disabled control.
          className={error ? "text-body-sm text-status-danger-text" : "text-caption text-content-secondary"}
        >
          {message}
        </p>
      ) : null}
    </div>
  );
}
