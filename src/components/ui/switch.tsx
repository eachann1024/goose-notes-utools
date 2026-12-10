import * as React from "react";
import { cn } from "@/lib/utils";

type SwitchProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> & {
  onCheckedChange?: (checked: boolean) => void;
};
// 原生 checkbox 保留 label/htmlFor、表单提交、Space 和受控 checked 契约。
const Switch = React.forwardRef<HTMLInputElement, SwitchProps>(
  ({ className, onCheckedChange, onChange, ...props }, ref) => (
    <input
      {...props}
      ref={ref}
      type="checkbox"
      role="switch"
      className={cn(
        "peer relative inline-block h-[22px] w-[40px] shrink-0 cursor-pointer appearance-none rounded-full border-2 border-transparent bg-[var(--goose-switch-unchecked-bg)] transition-colors duration-100 checked:bg-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50 before:pointer-events-none before:block before:h-[18px] before:w-[18px] before:rounded-full before:bg-white before:shadow-[0_1px_3px_rgba(15,23,42,0.2)] before:transition-transform before:duration-100 checked:before:translate-x-[18px] motion-reduce:transition-none motion-reduce:before:transition-none",
        className,
      )}
      onChange={(event) => {
        onChange?.(event);
        onCheckedChange?.(event.currentTarget.checked);
      }}
    />
  ),
);
Switch.displayName = "Switch";
export { Switch };
