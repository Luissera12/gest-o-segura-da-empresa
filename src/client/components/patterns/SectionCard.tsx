import type { ReactNode } from "react";

import { cn } from "../../utils";

export function SectionCard({
  title,
  description,
  children,
  footer,
  className,
}: {
  title?: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("company-section min-w-0 rounded-2xl border border-border bg-card p-6", className)}>
      {title || description ? (
        <div className="mb-3">
          {title ? (
            <h2 className="font-display text-lg font-semibold tracking-tight">{title}</h2>
          ) : null}
          {description ? (
            <p className="text-muted-foreground mt-1 text-sm text-pretty">{description}</p>
          ) : null}
        </div>
      ) : null}
      {children}
      {footer ? <div className="mt-3">{footer}</div> : null}
    </section>
  );
}
