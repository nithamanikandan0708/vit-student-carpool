import type { ComponentProps } from "react";

export type AvatarSize = "sm" | "md" | "lg";

const sizes: Record<AvatarSize, string> = {
  sm: "size-8 text-label-sm",
  md: "size-10 text-label",
  lg: "size-14 text-label-lg",
};

/** Up to two initials from a display name; "?" when the name is empty. */
export function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  const letters = parts.length === 1 ? [parts[0]] : [parts[0], parts[parts.length - 1]];
  return letters.map((p) => Array.from(p)[0]).join("").toUpperCase();
}

export type AvatarProps = Omit<ComponentProps<"span">, "children"> & {
  /** Person's display name. Used for initials and as the accessible name. */
  name: string;
  size?: AvatarSize;
};

export function Avatar({ name, size = "md", className, ...props }: AvatarProps) {
  return (
    <span
      role="img"
      aria-label={name}
      className={[
        "inline-flex shrink-0 select-none items-center justify-center rounded-vit-full border border-line-default bg-surface-primary-subtle text-content-brand",
        sizes[size],
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...props}
    >
      <span aria-hidden="true">{getInitials(name)}</span>
    </span>
  );
}
