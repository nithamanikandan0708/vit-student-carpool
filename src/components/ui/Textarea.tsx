import { useId, type ComponentProps } from "react";

export type TextareaProps = Omit<ComponentProps<"textarea">, "value" | "maxLength"> & {
  label: string;
  /** Controlled value; needed for the character counter. */
  value: string;
  maxLength: number;
  /** Shows an "Optional" tag next to the label. */
  optional?: boolean;
  helperText?: string;
  error?: string;
  containerClassName?: string;
};

export function Textarea({
  label,
  value,
  maxLength,
  optional,
  helperText,
  error,
  id,
  disabled,
  className,
  containerClassName,
  rows = 4,
  ...props
}: TextareaProps) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  const messageId = `${fieldId}-message`;
  const counterId = `${fieldId}-counter`;
  const message = error ?? helperText;
  const describedBy = [message ? messageId : null, counterId].filter(Boolean).join(" ");

  return (
    <div className={["flex w-full flex-col gap-2", containerClassName].filter(Boolean).join(" ")}>
      <div className="flex items-baseline gap-2">
        <label htmlFor={fieldId} className={["text-label", disabled ? "text-content-disabled" : "text-content-primary"].join(" ")}>
          {label}
        </label>
        {optional ? <span className="text-caption text-content-muted">Optional</span> : null}
      </div>
      <textarea
        id={fieldId}
        rows={rows}
        value={value}
        maxLength={maxLength}
        disabled={disabled}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={[
          "w-full resize-y rounded-vit-md border bg-surface-page px-4 py-3 text-body text-content-primary",
          "placeholder:text-content-muted",
          "focus-visible:outline-2 focus-visible:-outline-offset-1",
          "disabled:cursor-not-allowed disabled:border-line-default disabled:bg-surface-disabled disabled:text-content-disabled disabled:placeholder:text-content-disabled",
          error
            ? "border-line-danger focus-visible:border-line-danger focus-visible:outline-line-danger"
            : "border-line-input focus-visible:border-line-focus focus-visible:outline-line-focus",
          className,
        ]
          .filter(Boolean)
          .join(" ")}
        {...props}
      />
      <div className="flex items-start justify-between gap-4">
        {message ? (
          <p id={messageId} className={error ? "text-body-sm text-status-danger-text" : "text-caption text-content-secondary"}>
            {message}
          </p>
        ) : (
          <span />
        )}
        <p id={counterId} className="shrink-0 text-caption text-content-muted">
          {value.length} / {maxLength}
        </p>
      </div>
    </div>
  );
}
