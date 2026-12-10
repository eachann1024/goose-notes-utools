import * as React from "react";
import { Dropdown, Popover as HeroPopover } from "@heroui/react";
import { cn } from "@/lib/utils";
import { TriggerChild } from "./trigger-child";

function DropdownMenu({
  open,
  defaultOpen,
  onOpenChange,
  modal: _modal,
  children,
}: React.PropsWithChildren<{
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  modal?: boolean;
}>) {
  return (
    <Dropdown
      isOpen={open}
      defaultOpen={defaultOpen}
      onOpenChange={onOpenChange}
    >
      {children}
    </Dropdown>
  );
}
const DropdownMenuTrigger = React.forwardRef<
  HTMLElement,
  React.HTMLAttributes<HTMLElement> & { asChild?: boolean }
>(({ asChild, children, ...props }, ref) => (
  <HeroPopover.Trigger
    {...props}
    ref={ref as React.Ref<HTMLDivElement>}
    render={
      asChild && React.isValidElement(children)
        ? (injected) => (
            <TriggerChild
              child={
                children as React.ReactElement<
                  React.HTMLAttributes<HTMLElement>
                >
              }
              injected={injected}
            />
          )
        : undefined
    }
  >
    {asChild ? undefined : children}
  </HeroPopover.Trigger>
));
type ContentProps = React.HTMLAttributes<HTMLDivElement> & {
  align?: "start" | "end" | "center";
  side?: "top" | "bottom" | "left" | "right";
  sideOffset?: number;
  alignOffset?: number;
  collisionPadding?: number;
  editorContext?: boolean;
  forceMount?: boolean;
  onCloseAutoFocus?: (event: Event) => void;
  onInteractOutside?: (event: Event) => void;
  onPointerDownOutside?: (event: Event) => void;
};
const DropdownMenuContent = React.forwardRef<HTMLElement, ContentProps>(
  (
    {
      children,
      className,
      align = "start",
      side = "bottom",
      sideOffset = 6,
      alignOffset = 0,
      collisionPadding = 8,
      editorContext,
      forceMount: _forceMount,
      onCloseAutoFocus: _onCloseAutoFocus,
      onInteractOutside: _onInteractOutside,
      onPointerDownOutside: _onPointerDownOutside,
      ...props
    },
    ref,
  ) => (
    <Dropdown.Popover
      {...props}
      ref={ref}
      offset={sideOffset}
      crossOffset={alignOffset}
      containerPadding={collisionPadding}
      placement={
        align === "center"
          ? side
          : side === "top" || side === "bottom"
            ? `${side} ${align}`
            : `${side} ${align === "start" ? "top" : "bottom"}`
      }
      data-goose-floating-content=""
      className={cn(
        "z-[20000] min-w-[9.5rem] max-h-[var(--available-height)] overflow-y-auto rounded-[14px] border border-[var(--goose-menu-ring)] bg-[hsl(var(--popover))] p-1.5 text-popover-foreground outline-none",
        !editorContext && className,
      )}
      style={{
        boxShadow: "var(--goose-menu-shadow)",
        ...props.style,
      }}
    >
      <Dropdown.Menu
        aria-label="操作"
        className={cn(
          "outline-none",
          editorContext && "goose-editor-context-ui",
          editorContext && className,
        )}
      >
        {children}
      </Dropdown.Menu>
    </Dropdown.Popover>
  ),
);
const itemClass =
  "relative flex cursor-default select-none items-center gap-2 rounded-[10px] pe-2.5 ps-2.5 py-1.5 text-[13px] outline-none transition-none hover:bg-[var(--goose-surface-hover)] hover:text-foreground focus:bg-[var(--goose-surface-hover)] focus:text-foreground active:bg-[var(--goose-surface-active)] data-[hovered]:bg-[var(--goose-surface-hover)] data-[hovered]:text-foreground data-[focused]:bg-[var(--goose-surface-hover)] data-[focused]:text-foreground data-[selected]:bg-[var(--goose-interactive-selected)] data-[selected]:font-medium data-[selected]:text-[var(--goose-interactive-selected-fg)] aria-checked:bg-[var(--goose-interactive-selected)] aria-checked:font-medium aria-checked:text-[var(--goose-interactive-selected-fg)] data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0";
type ItemProps = Omit<
  React.ComponentPropsWithoutRef<typeof Dropdown.Item>,
  "onSelect" | "children" | "onClick"
> & {
  children?: React.ReactNode;
  inset?: boolean;
  disabled?: boolean;
  onSelect?: (event: Event) => void;
  onClick?: () => void;
};
const DropdownMenuItem = React.forwardRef<HTMLDivElement, ItemProps>(
  (
    { className, inset, disabled, onSelect, onClick, children, ...props },
    ref,
  ) => (
    <Dropdown.Item
      {...props}
      ref={ref}
      isDisabled={disabled}
      className={cn(itemClass, inset && "pl-8", className)}
      onAction={() => {
        const event = new Event("select", { cancelable: true });
        onSelect?.(event);
        if (!event.defaultPrevented) onClick?.();
      }}
    >
      {children}
    </Dropdown.Item>
  ),
);
function DropdownMenuRadioGroup({
  value,
  onValueChange,
  children,
}: React.PropsWithChildren<{
  value: string;
  onValueChange?: (value: string) => void;
}>) {
  return (
    <Dropdown.Section
      selectionMode="single"
      selectedKeys={new Set([value])}
      onSelectionChange={(keys) => {
        if (keys !== "all") {
          const key = keys.values().next().value;
          if (key !== undefined) onValueChange?.(String(key));
        }
      }}
    >
      {children}
    </Dropdown.Section>
  );
}
function DropdownMenuRadioItem({
  value,
  children,
  className,
  ...props
}: Omit<ItemProps, "value"> & { value: string }) {
  return (
    <DropdownMenuItem
      {...props}
      id={value}
      className={cn(
        "ps-8 py-2 data-[selected]:[&_svg]:text-[var(--goose-interactive-selected-fg)] aria-checked:[&_svg]:text-[var(--goose-interactive-selected-fg)]",
        className,
      )}
    >
      <Dropdown.ItemIndicator className="text-[var(--goose-interactive-selected-fg)] [&_svg]:size-3.5 [&_svg]:stroke-[2.2]" />
      {children}
    </DropdownMenuItem>
  );
}
DropdownMenuTrigger.displayName = "DropdownMenuTrigger";
DropdownMenuContent.displayName = "DropdownMenuContent";
DropdownMenuItem.displayName = "DropdownMenuItem";
function DropdownMenuLabel({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("px-2 py-1.5 text-xs font-medium text-muted-foreground", className)}
      {...props}
    />
  );
}

function DropdownMenuSeparator({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      role="separator"
      className={cn(
        "mx-2 my-1.5 h-px bg-[var(--goose-divider-subtle)] dark:bg-[#3d3d3a]",
        className,
      )}
      {...props}
    />
  );
}

function DropdownMenuFooterSection({
  className,
  children,
}: React.PropsWithChildren<{ className?: string }>) {
  return (
    <Dropdown.Section
      className={cn(
        "relative mt-1.5 space-y-0.5 pt-2 before:content-[''] before:absolute before:left-2 before:right-2 before:top-0 before:h-px before:bg-[var(--goose-divider-subtle)] dark:before:bg-[#3d3d3a]",
        className,
      )}
    >
      {children}
    </Dropdown.Section>
  );
}

function DropdownMenuGroup({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={className} {...props} />;
}

function DropdownMenuPortal({ children }: React.PropsWithChildren) {
  return <>{children}</>;
}

function DropdownMenuSub({ children }: React.PropsWithChildren) {
  return <>{children}</>;
}

function DropdownMenuSubTrigger({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn(itemClass, className)} {...props}>
      {children}
    </div>
  );
}

function DropdownMenuSubContent({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("ms-1 border-l border-border ps-1", className)} {...props}>
      {children}
    </div>
  );
}

function DropdownMenuCheckboxItem({
  className,
  children,
  checked,
  onCheckedChange,
  onClick,
  ...props
}: ItemProps & {
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
}) {
  return (
    <DropdownMenuItem
      className={className}
      {...props}
      onClick={onClick ?? (() => onCheckedChange?.(!checked))}
    >
      {children}
    </DropdownMenuItem>
  );
}

function DropdownMenuShortcut({
  className,
  ...props
}: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn("ms-auto text-xs tracking-widest text-muted-foreground", className)}
      {...props}
    />
  );
}

export {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioItem,
  DropdownMenuRadioGroup,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuFooterSection,
  DropdownMenuGroup,
  DropdownMenuPortal,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
  DropdownMenuCheckboxItem,
  DropdownMenuShortcut,
};
