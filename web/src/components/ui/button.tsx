import type { ComponentProps } from "react";
import { twMerge } from "tailwind-merge";

export function Button({ className, ...props }: ComponentProps<"button">) {
  return <button className={twMerge(
    "inline-flex min-h-11 items-center justify-center rounded-control bg-primary px-5 font-semibold text-primary-foreground hover:brightness-90 disabled:opacity-60",
    className
  )} {...props} />;
}
