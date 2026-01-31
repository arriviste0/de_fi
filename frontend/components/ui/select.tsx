import * as React from "react";
import { cn } from "@/lib/utils";

export function Select({
  className,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        "neo-input w-full uppercase tracking-wide",
        className
      )}
      {...props}
    />
  );
}
