import * as React from "react";
import { cn } from "@/lib/utils";

export function Progress({
  value = 0,
  className
}: {
  value?: number;
  className?: string;
}) {
  return (
    <div className={cn("h-3 w-full border-2 border-black bg-ink", className)}>
      <div
        className="h-full bg-gradient-to-r from-neo-green to-neo-yellow"
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  );
}
