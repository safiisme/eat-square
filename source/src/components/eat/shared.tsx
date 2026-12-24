import { useEffect, useRef } from "react";
import { Minus, Plus } from "lucide-react";

import type { MenuItem } from "@/config/site";
import { cn } from "@/lib/utils";

export const WRAP = "mx-auto w-full max-w-[1200px] px-[18px]";
export const KICKER = "mb-2.5 text-xs font-bold tracking-[0.14em]";
export const H2 = "text-[clamp(30px,6vw,46px)] font-bold tracking-tight";

const BTN =
  "inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded-xl px-6 text-center font-semibold no-underline transition-transform active:scale-[.97] disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100";
export const btn = {
  primary: cn(BTN, "bg-primary text-primary-foreground"),
  gold: cn(BTN, "bg-gold text-gold-foreground"),
  whatsapp: cn(BTN, "bg-whatsapp text-whatsapp-foreground"),
  soft: cn(BTN, "bg-secondary text-foreground"),
  outline: cn(BTN, "border-[1.5px] border-input bg-card text-foreground"),
  onPhoto: cn(BTN, "border-[1.5px] border-ink-foreground/55 bg-ink-deep/30 text-ink-foreground"),
};

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className={className} aria-hidden="true">
      <path d="M5 3v6a2 2 0 0 0 2 2h0a2 2 0 0 0 2-2V3M7 11v10M7 3v4" />
      <path d="M19 21 9.5 11.5M14 4l6 6-3 1-4-4z" />
    </svg>
  );
}

export function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <path
        fill="currentColor"
        d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3zm0 23.6c-2 0-4-.6-5.7-1.6l-.4-.2-3.9 1 1-3.8-.3-.4A10.6 10.6 0 1 1 16 26.6zm5.8-7.9c-.3-.2-1.9-.9-2.2-1s-.5-.2-.7.2-.8 1-1 1.2-.4.2-.7 0a8.7 8.7 0 0 1-4.3-3.8c-.3-.6.3-.5.9-1.7.1-.2 0-.4 0-.6l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4s-1.2 1.1-1.2 2.7 1.2 3.2 1.4 3.4 2.4 3.6 5.8 5c2.1.9 3 1 4 .8.7-.1 1.9-.8 2.2-1.5s.3-1.4.2-1.5-.3-.2-.6-.4z"
      />
    </svg>
  );
}

/** Green square mark for veg, red for non-veg (with a text alternative). */
export function VegMark({ veg }: { veg: boolean }) {
  return (
    <span
      className={cn(
        "mt-0.5 grid size-[15px] shrink-0 place-items-center rounded-[3px] border-2",
        veg ? "border-veg" : "border-nonveg",
      )}
    >
      <span className={cn("size-[7px] rounded-full", veg ? "bg-veg" : "bg-nonveg")} />
      <span className="sr-only">{veg ? "Veg" : "Non-veg"}</span>
    </span>
  );
}

/** "Add" button that turns into a − qty + stepper. Keeps keyboard focus when it switches. */
export function QtyControl({
  item,
  qty,
  onChange,
  tone = "menu",
}: {
  item: MenuItem;
  qty: number;
  onChange: (code: string, delta: number) => void;
  tone?: "menu" | "photo";
}) {
  const addRef = useRef<HTMLButtonElement>(null);
  const plusRef = useRef<HTMLButtonElement>(null);
  const refocus = useRef(false);
  const inCart = qty > 0;

  useEffect(() => {
    if (!refocus.current) return;
    refocus.current = false;
    (inCart ? plusRef.current : addRef.current)?.focus();
  }, [inCart]);

  if (item.soldOut) {
    return (
      <span className={cn("text-[13px] font-semibold", tone === "photo" ? "text-gold" : "text-primary")}>
        Sold out
      </span>
    );
  }

  if (!inCart) {
    return (
      <button
        ref={addRef}
        type="button"
        aria-label={`Add ${item.name}`}
        onClick={() => {
          refocus.current = true;
          onChange(item.code, 1);
        }}
        className={
          tone === "photo"
            ? "grid size-12 place-items-center rounded-full bg-gold text-gold-foreground"
            : "min-h-11 min-w-[92px] rounded-xl border-[1.5px] border-primary bg-secondary font-bold text-primary"
        }
      >
        {tone === "photo" ? <Plus className="size-5" strokeWidth={3} aria-hidden="true" /> : "Add"}
      </button>
    );
  }

  return (
    <div
      role="group"
      aria-label={`${item.name} quantity`}
      className={cn(
        "inline-flex items-center font-bold",
        tone === "photo"
          ? "rounded-full bg-gold text-gold-foreground"
          : "rounded-xl bg-primary text-primary-foreground",
      )}
    >
      <button
        type="button"
        aria-label={`Remove one ${item.name}`}
        onClick={() => {
          if (qty === 1) refocus.current = true;
          onChange(item.code, -1);
        }}
        className={cn("grid place-items-center rounded-[inherit]", tone === "photo" ? "size-12" : "size-11")}
      >
        <Minus className="size-4" strokeWidth={3} aria-hidden="true" />
      </button>
      <span className="min-w-[22px] text-center tabular-nums" aria-live="polite">
        {qty}
      </span>
      <button
        ref={plusRef}
        type="button"
        aria-label={`Add one more ${item.name}`}
        onClick={() => onChange(item.code, 1)}
        className={cn("grid place-items-center rounded-[inherit]", tone === "photo" ? "size-12" : "size-11")}
      >
        <Plus className="size-4" strokeWidth={3} aria-hidden="true" />
      </button>
    </div>
  );
}
