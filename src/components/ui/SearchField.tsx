import type { ComponentProps } from "react";
import { SearchIcon } from "./icons";

export type SearchFieldProps = Omit<ComponentProps<"input">, "type" | "size"> & {
  /** Accessible name. The design has no visible label, so this is announced instead. */
  label?: string;
  /** Class applied to the pill wrapper. */
  containerClassName?: string;
};

export function SearchField({
  label = "Search",
  disabled,
  className,
  containerClassName,
  placeholder = "Search rides, destinations or dates",
  ...props
}: SearchFieldProps) {
  return (
    <div
      role="search"
      className={[
        "flex min-h-12 w-full items-center gap-2 rounded-vit-full border px-4 text-icon-muted",
        "focus-within:border-line-focus focus-within:outline-2 focus-within:-outline-offset-1 focus-within:outline-line-focus",
        disabled ? "border-line-default bg-surface-disabled" : "border-line-strong bg-surface-page",
        containerClassName,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <SearchIcon className="shrink-0" />
      <input
        type="search"
        aria-label={label}
        placeholder={placeholder}
        disabled={disabled}
        className={[
          "min-w-0 flex-1 bg-transparent py-3 text-body text-content-primary outline-none",
          "placeholder:text-content-muted disabled:cursor-not-allowed disabled:text-content-disabled disabled:placeholder:text-content-disabled",
          className,
        ]
          .filter(Boolean)
          .join(" ")}
        {...props}
      />
    </div>
  );
}
