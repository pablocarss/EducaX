import * as React from "react";
import * as SelectPrimitive from "@radix-ui/react-select";
import { cn } from "@/lib/utils";

export const Select = SelectPrimitive.Root;
export const SelectValue = SelectPrimitive.Value;

export function SelectTrigger({ className, ...props }: React.ComponentPropsWithoutRef<typeof SelectPrimitive.Trigger>) {
  return (
    <SelectPrimitive.Trigger
      className={cn(
        "flex h-10 w-full items-center justify-between rounded-lg border bg-white px-3 py-2 text-sm dark:bg-zinc-900",
        className
      )}
      {...props}
    />
  );
}

export const SelectContent = React.forwardRef<React.ElementRef<typeof SelectPrimitive.Content>, React.ComponentPropsWithoutRef<typeof SelectPrimitive.Content>>(
  ({ className, ...props }, ref) => (
    <SelectPrimitive.Content ref={ref} className={cn("z-50 rounded-lg border bg-white p-1 shadow dark:bg-zinc-900", className)} {...props} />
  )
);
SelectContent.displayName = "SelectContent";

export const SelectItem = React.forwardRef<React.ElementRef<typeof SelectPrimitive.Item>, React.ComponentPropsWithoutRef<typeof SelectPrimitive.Item>>(
  ({ className, ...props }, ref) => (
    <SelectPrimitive.Item ref={ref} className={cn("cursor-pointer rounded-md px-2 py-1 text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800", className)} {...props} />
  )
);
SelectItem.displayName = "SelectItem";
