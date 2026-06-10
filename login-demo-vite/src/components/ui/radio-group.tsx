import * as React from "react";
import { cn } from "../../lib/utils";

interface RadioGroupProps {
  defaultValue?: string;
  value?: string;
  onValueChange?: (value: string) => void;
  className?: string;
  children: React.ReactNode;
}

export function RadioGroup({ defaultValue, value, onValueChange, className, children }: RadioGroupProps) {
  const [internalValue, setInternalValue] = React.useState(defaultValue || "");
  const currentValue = value !== undefined ? value : internalValue;

  const contextValue = React.useMemo(
    () => ({
      value: currentValue,
      onChange: (val: string) => {
        if (value === undefined) setInternalValue(val);
        onValueChange?.(val);
      },
    }),
    [currentValue, onValueChange, value],
  );

  return (
    <RadioGroupContext.Provider value={contextValue}>
      <div className={cn("flex flex-wrap gap-2", className)}>{children}</div>
    </RadioGroupContext.Provider>
  );
}

const RadioGroupContext = React.createContext<{ value: string; onChange: (v: string) => void } | null>(null);

interface RadioGroupItemProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {
  value: string;
}

const RadioGroupItem = React.forwardRef<HTMLInputElement, RadioGroupItemProps>(
  ({ value, className, id, ...props }, ref) => {
    const ctx = React.useContext(RadioGroupContext);
    if (!ctx) throw new Error("RadioGroupItem must be used within RadioGroup");

    return (
      <input
        type="radio"
        ref={ref}
        id={id || value}
        name="radio-group-demo"
        value={value}
        checked={ctx.value === value}
        onChange={() => ctx.onChange(value)}
        data-state={ctx.value === value ? "checked" : "unchecked"}
        className={cn(
          "h-4 w-4 rounded-full border border-primary text-primary focus:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50",
          className,
        )}
        {...props}
      />
    );
  },
);
RadioGroupItem.displayName = "RadioGroupItem";

export { RadioGroupItem };
