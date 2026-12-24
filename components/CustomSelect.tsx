"use client";

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown } from "lucide-react";

export type SelectOption = {
  value: string;
  label: string;
};

type Variant = "choice" | "field" | "inline" | "admin" | "admin-sm";

type MenuPosition = {
  top: number;
  left: number;
  width: number;
  maxHeight: number;
  openUp: boolean;
};

export function CustomSelect({
  value,
  onChange,
  options,
  name,
  id,
  placeholder = "Select",
  variant = "field",
  ariaLabel,
  className = "",
}: {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  name?: string;
  id?: string;
  placeholder?: string;
  variant?: Variant;
  ariaLabel?: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [position, setPosition] = useState<MenuPosition | null>(null);
  const [portalTarget, setPortalTarget] = useState<Element | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLUListElement>(null);
  const listboxId = useId();

  const selectedIndex = options.findIndex((o) => o.value === value);
  const selectedLabel =
    selectedIndex >= 0 ? options[selectedIndex].label : placeholder;
  const isAdmin = variant === "admin" || variant === "admin-sm";

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    const viewportW = window.innerWidth;
    const viewportH = window.innerHeight;
    const margin = 12;
    const gap = 8;
    const upGap = variant === "choice" ? 26 : gap;
    const minMenuW =
      variant === "choice"
        ? 220
        : variant === "inline" || variant === "admin-sm"
          ? 185
          : rect.width;
    const desiredW = Math.min(
      Math.max(rect.width, minMenuW),
      viewportW - margin * 2,
    );
    const spaceBelow = viewportH - rect.bottom - margin - gap;
    const spaceAbove = rect.top - margin - upGap;
    const openUp = spaceBelow < 210 && spaceAbove > spaceBelow;
    const maxHeight = Math.max(
      140,
      Math.min(280, openUp ? spaceAbove : spaceBelow),
    );
    let left = rect.left;
    if (
      variant === "inline" ||
      variant === "admin-sm" ||
      left + desiredW > viewportW - margin
    ) {
      left = Math.min(left, rect.right - desiredW);
    }
    left = Math.max(margin, Math.min(left, viewportW - desiredW - margin));
    const top = openUp ? rect.top - upGap : rect.bottom + gap;
    setPosition({ top, left, width: desiredW, maxHeight, openUp });
  }, [variant]);

  const openMenu = useCallback(() => {
    const trigger = triggerRef.current;
    if (trigger) {
      setPortalTarget(
        trigger.closest("dialog") ||
          trigger.closest(".site") ||
          document.body,
      );
    }
    setActiveIndex(selectedIndex >= 0 ? selectedIndex : 0);
    setOpen(true);
  }, [selectedIndex]);

  const closeMenu = useCallback((returnFocus = false) => {
    setOpen(false);
    setPosition(null);
    if (returnFocus) triggerRef.current?.focus();
  }, []);

  const choose = useCallback(
    (nextValue: string) => {
      onChange(nextValue);
      closeMenu(true);
    },
    [onChange, closeMenu],
  );

  useLayoutEffect(() => {
    if (!open) return;
    updatePosition();
  }, [open, updatePosition]);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(e: MouseEvent | TouchEvent) {
      const target = e.target as Node;
      if (
        !wrapRef.current?.contains(target) &&
        !menuRef.current?.contains(target)
      ) {
        closeMenu(false);
      }
    }
    function onViewportChange(e: Event) {
      if (
        e.type === "scroll" &&
        menuRef.current &&
        e.target instanceof Node &&
        menuRef.current.contains(e.target)
      ) {
        return;
      }
      updatePosition();
    }
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("touchstart", onPointerDown, { passive: true });
    window.addEventListener("resize", onViewportChange);
    window.addEventListener("scroll", onViewportChange, true);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("touchstart", onPointerDown);
      window.removeEventListener("resize", onViewportChange);
      window.removeEventListener("scroll", onViewportChange, true);
    };
  }, [open, closeMenu, updatePosition]);

  useEffect(() => {
    if (!open || activeIndex < 0) return;
    const item = menuRef.current?.querySelector<HTMLLIElement>(
      `[data-index="${activeIndex}"]`,
    );
    item?.scrollIntoView({ block: "nearest" });
  }, [open, activeIndex]);

  function onKeyDown(e: React.KeyboardEvent<HTMLButtonElement>) {
    if (!open) {
      if (
        e.key === "ArrowDown" ||
        e.key === "ArrowUp" ||
        e.key === "Enter" ||
        e.key === " "
      ) {
        e.preventDefault();
        openMenu();
      }
      return;
    }
    if (e.key === "Escape") {
      e.preventDefault();
      closeMenu(true);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => (i + 1) % options.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => (i - 1 + options.length) % options.length);
    } else if (e.key === "Home") {
      e.preventDefault();
      setActiveIndex(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setActiveIndex(Math.max(0, options.length - 1));
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (activeIndex >= 0 && options[activeIndex]) {
        choose(options[activeIndex].value);
      }
    } else if (e.key === "Tab") {
      closeMenu(false);
    }
  }

  const triggerClasses = isAdmin
    ? variant === "admin-sm"
      ? "inline-flex w-full min-w-[120px] items-center justify-between gap-2 rounded-2xl border border-mist bg-white px-3 py-2 text-left text-xs font-bold text-ink transition hover:border-gold focus:border-gold focus:outline-none focus:ring-4 focus:ring-gold/15"
      : "field inline-flex items-center justify-between gap-2 text-left font-semibold text-charcoal hover:border-gold"
    : `cs-trigger cs-${variant}`;

  const menuNode =
    open &&
    position &&
    portalTarget &&
    createPortal(
      <ul
        ref={menuRef}
        id={listboxId}
        role="listbox"
        aria-label={ariaLabel}
        className={
          isAdmin
            ? "cs-menu cs-menu-admin fixed z-[1000] overflow-y-auto rounded-[18px] border border-mist bg-white p-1.5 shadow-premium"
            : `cs-menu${position.openUp ? " cs-open-up" : ""}`
        }
        style={{
          top: position.top,
          left: position.left,
          width: position.width,
          maxHeight: position.maxHeight,
          transform: position.openUp ? "translateY(-100%)" : undefined,
        }}
      >
        {options.map((opt, idx) => {
          const isSelected = opt.value === value;
          const isActive = idx === activeIndex;
          return (
            <li
              key={opt.value + "::" + idx}
              data-index={idx}
              role="option"
              aria-selected={isSelected}
              className={
                isAdmin
                  ? `flex cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                      isSelected
                        ? "bg-ivory font-black text-ink"
                        : isActive
                          ? "bg-porcelain text-ink"
                          : "text-charcoal hover:bg-porcelain"
                    }`
                  : `cs-option${isSelected ? " is-selected" : ""}${
                      isActive ? " is-active" : ""
                    }`
              }
              onMouseEnter={() => setActiveIndex(idx)}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => choose(opt.value)}
            >
              <span>{opt.label}</span>
              {isSelected && <Check size={15} aria-hidden="true" />}
            </li>
          );
        })}
      </ul>,
      portalTarget,
    );

  return (
    <div
      ref={wrapRef}
      className={`cs-wrap${variant === "inline" ? " cs-wrap-inline" : ""}${
        className ? " " + className : ""
      }`}
    >
      {name && <input type="hidden" name={name} value={value} />}
      <button
        ref={triggerRef}
        id={id}
        type="button"
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-controls={listboxId}
        aria-label={ariaLabel}
        className={triggerClasses}
        onClick={() => (open ? closeMenu(false) : openMenu())}
        onKeyDown={onKeyDown}
      >
        <span className="cs-value">{selectedLabel}</span>
        <ChevronDown
          size={variant === "inline" || variant === "admin-sm" ? 15 : 16}
          className={`cs-chevron${open ? " is-open" : ""}`}
          aria-hidden="true"
        />
      </button>
      {menuNode}
    </div>
  );
}
