import { CheckIcon } from "./icons";

export type ChipOption = { value: string; label: string };

export type ChipGroupProps = {
  /** Visible group label (rendered as the fieldset legend). */
  legend: string;
  /** Radio group name; also prefixes each option's id (`${name}-${value}`). */
  name: string;
  options: ChipOption[];
  value: string;
  onValueChange: (value: string) => void;
  error?: string;
  className?: string;
};

/**
 * Single-choice chips built on native radio inputs: arrow-key navigation, one tab stop and
 * screen-reader semantics come from the browser. Selection is shown by a check icon and a
 * stronger border, not by color alone.
 */
export function ChipGroup({ legend, name, options, value, onValueChange, error, className }: ChipGroupProps) {
  return (
    <fieldset
      aria-describedby={error ? `${name}-error` : undefined}
      className={["m-0 flex min-w-0 flex-col gap-2 border-0 p-0", className].filter(Boolean).join(" ")}
    >
      <legend className="mb-2 p-0 text-label text-content-primary">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => {
          const checked = o.value === value;
          return (
            <label key={o.value} className="relative min-w-[4.5rem] flex-1 cursor-pointer sm:flex-none">
              <input
                id={`${name}-${o.value}`}
                type="radio"
                name={name}
                value={o.value}
                checked={checked}
                onChange={() => onValueChange(o.value)}
                className="peer sr-only"
              />
              <span
                className={[
                  "flex min-h-11 items-center justify-center gap-1 rounded-vit-full border px-2 text-label transition-colors sm:inline-flex sm:px-4",
                  "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-line-focus",
                  checked
                    ? "border-line-focus bg-surface-accent-subtle text-content-accent"
                    : "border-line-input bg-surface-page text-content-secondary hover:bg-surface-muted",
                ].join(" ")}
              >
                {checked ? <CheckIcon width={16} height={16} /> : null}
                {o.label}
              </span>
            </label>
          );
        })}
      </div>
      {error ? (
        <p id={`${name}-error`} className="text-body-sm text-status-danger-text">
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}
