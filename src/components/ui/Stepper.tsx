import { useId } from "react";
import { MinusIcon, PlusIcon } from "./icons";

export type StepperProps = {
  label: string;
  value: number;
  min: number;
  max: number;
  onValueChange: (value: number) => void;
  hint?: string;
  error?: string;
  id?: string;
  className?: string;
};

const stepButton =
  "inline-flex size-11 items-center justify-center rounded-vit-md border border-line-input bg-surface-page text-icon-default transition-colors " +
  "enabled:hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-focus " +
  "aria-disabled:cursor-not-allowed aria-disabled:border-line-default aria-disabled:bg-surface-disabled aria-disabled:text-content-disabled";

/**
 * Number stepper. Buttons use aria-disabled (not `disabled`) at the limits so keyboard focus is
 * not dropped when the bound is reached; clicks at the limit are ignored.
 */
export function Stepper({ label, value, min, max, onValueChange, hint, error, id, className }: StepperProps) {
  const autoId = useId();
  const base = id ?? autoId;
  const labelId = `${base}-label`;
  const messageId = `${base}-message`;
  const message = error ?? hint;
  const atMin = value <= min;
  const atMax = value >= max;

  return (
    <div
      role="group"
      id={base}
      aria-labelledby={labelId}
      aria-describedby={message ? messageId : undefined}
      className={["flex flex-col gap-2", className].filter(Boolean).join(" ")}
    >
      <span id={labelId} className="text-label text-content-primary">
        {label}
      </span>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          aria-label="Decrease"
          aria-disabled={atMin}
          onClick={() => !atMin && onValueChange(value - 1)}
          className={stepButton}
        >
          <MinusIcon />
        </button>
        <output aria-live="polite" className="min-w-12 text-center text-label-lg text-content-primary">
          {value}
        </output>
        <button
          type="button"
          aria-label="Increase"
          aria-disabled={atMax}
          onClick={() => !atMax && onValueChange(value + 1)}
          className={stepButton}
        >
          <PlusIcon />
        </button>
        {!error && hint ? (
          <p id={messageId} className="ml-1 text-caption text-content-secondary">
            {hint}
          </p>
        ) : null}
      </div>
      {error ? (
        <p id={messageId} className="text-body-sm text-status-danger-text">
          {error}
        </p>
      ) : null}
    </div>
  );
}
