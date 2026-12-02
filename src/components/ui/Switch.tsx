import { useId, type ComponentProps } from "react";

export type SwitchProps = Omit<ComponentProps<"button">, "onChange" | "role" | "aria-checked" | "children"> & {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  /** Visible label; clicking it also toggles the switch. */
  label: string;
  description?: string;
};

export function Switch({ checked, onCheckedChange, label, description, id, disabled, className, onClick, ...props }: SwitchProps) {
  const autoId = useId();
  const switchId = id ?? autoId;
  const descId = `${switchId}-desc`;

  return (
    <div className={["flex items-start gap-4", className].filter(Boolean).join(" ")}>
      <button
        {...props}
        id={switchId}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-describedby={description ? descId : undefined}
        disabled={disabled}
        onClick={(e) => {
          onClick?.(e);
          if (!e.defaultPrevented) onCheckedChange(!checked);
        }}
        className={[
          "relative mt-0.5 inline-flex h-6 w-11 shrink-0 items-center rounded-vit-full transition-colors",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-focus",
          "disabled:cursor-not-allowed disabled:opacity-50",
          checked ? "bg-surface-accent" : "bg-surface-control-off",
        ].join(" ")}
      >
        <span
          aria-hidden="true"
          className={[
            "absolute left-0.5 size-5 rounded-vit-full bg-surface-page shadow-vit-card transition-transform",
            checked ? "translate-x-5" : "translate-x-0",
          ].join(" ")}
        />
      </button>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <label htmlFor={switchId} className={["text-label", disabled ? "text-content-disabled" : "text-content-primary"].join(" ")}>
          {label}
        </label>
        {description ? (
          <p id={descId} className="text-body-sm text-content-secondary">
            {description}
          </p>
        ) : null}
      </div>
    </div>
  );
}
