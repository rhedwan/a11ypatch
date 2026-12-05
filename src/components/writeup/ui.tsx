import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
  size = "md",
}: {
  label: string;
  value: T;
  options: { value: T; label: ReactNode }[];
  onChange: (v: T) => void;
  size?: "sm" | "md";
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="inline-flex flex-wrap rounded-[6px] border border-border bg-background p-0.5"
    >
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            "rounded-[4px] font-medium transition-colors",
            size === "sm" ? "px-2.5 py-1 text-xs" : "px-3 py-1.5 text-sm",
            value === o.value
              ? "bg-muted text-foreground"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function FilterPill({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "rounded-full border px-3 py-1 text-sm tnum transition-colors",
        active
          ? "border-foreground bg-muted text-foreground font-medium"
          : "border-border bg-card text-muted-foreground hover:text-foreground",
      )}
    >
      {children}
    </button>
  );
}

export function Badge({
  tone,
  children,
}: {
  tone: "pass" | "fail" | "grpo" | "base" | "sft" | "neutral";
  children: ReactNode;
}) {
  const tones = {
    pass: "bg-pass-tint text-pass border-pass/30",
    fail: "bg-fail-tint text-fail border-fail/30",
    grpo: "bg-grpo-tint text-grpo border-grpo/30",
    base: "bg-baseline-tint text-baseline border-baseline/30",
    sft: "bg-sft-tint text-sft border-sft/30",
    neutral: "bg-muted text-muted-foreground border-border",
  } as const;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-xs font-medium tnum whitespace-nowrap",
        tones[tone],
      )}
    >
      {children}
    </span>
  );
}

export function SectionHeading({
  id,
  eyebrow,
  title,
  children,
}: {
  id: string;
  eyebrow: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <header className="mb-8">
      <p className="text-xs text-muted-foreground">{eyebrow}</p>
      <h2 id={id} className="mt-2 text-2xl text-foreground scroll-mt-24">
        {title}
      </h2>
      {children && <div className="prose-w mt-3 text-muted-foreground">{children}</div>}
    </header>
  );
}

export const pct = (x: number, d = 1) => `${(x * 100).toFixed(d)}%`;
