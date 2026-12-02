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
            className="pointer-events-none absolute left-4 top-1/2 flex -translate-y-1/2 text-icon-muted"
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
            "focus-visible:border-line-focus focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-line-focus",
            "disabled:cursor-not-allowed disabled:border-line-default disabled:bg-surface-disabled disabled:text-content-disabled disabled:placeholder:text-content-disabled",
            error ? "border-line-danger" : "border-line-input",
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
          className={["text-caption", error ? "text-status-danger-text" : "text-content-secondary"].join(" ")}
        >
          {message}
        </p>
      ) : null}
    </div>
  );
}
