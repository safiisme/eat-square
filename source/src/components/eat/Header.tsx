import { useEffect, useState } from "react";
import { Menu, Phone, ShoppingBag, X } from "lucide-react";

import { SITE } from "@/config/site";
import { LogoMark, WRAP } from "./shared";

const LINKS = [
  { href: "#home", label: "Home" },
  { href: "#menu", label: "Our Menu" },
  { href: "#about", label: "About & Contact" },
];

export function PreviewStrip() {
  if (!SITE.previewMode) return null;
  return (
    <div className="bg-foreground px-3 py-1.5 text-center text-xs font-semibold text-gold">
      Website preview by 2AM – not yet the official Eat Square site
    </div>
  );
}

export function TopStrip() {
  return (
    <div className="bg-primary text-[13px] text-primary-foreground">
      <div className={`${WRAP} flex justify-center gap-2.5 py-1.5 sm:justify-between`}>
        <span>A little crispy. A lot delicious.</span>
        <span className="hidden sm:inline">
          Gudimalkapur, Hyderabad<span className="mx-2 text-gold">•</span>Open daily, 1 PM – 12:30 AM
        </span>
      </div>
    </div>
  );
}

export function Header({ count, onOpenCart }: { count: number; onOpenCart: () => void }) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-30 border-b bg-background">
      <div className={`${WRAP} flex h-(--header-h) items-center gap-2 md:gap-3.5`}>
        <a href="#home" aria-label="Eat Square home" className="mr-auto flex min-h-11 items-center gap-2 no-underline md:mr-0 md:gap-2.5">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary text-gold shadow-primary md:size-11">
            <LogoMark className="size-6" />
          </span>
          <span>
            <span className="block font-display text-[18px] leading-none font-extrabold tracking-tight md:text-[21px]">
              EAT<span className="text-primary">SQUARE</span>
            </span>
            <span className="mt-1 hidden text-[9px] font-semibold tracking-[0.16em] md:block">
              GOOD FOOD. GREAT TIMES.
            </span>
          </span>
        </a>

        <nav aria-label="Main" className="mx-auto hidden gap-1.5 md:flex">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} className="flex min-h-11 items-center rounded-[10px] px-3.5 text-[15px] font-medium no-underline hover:bg-secondary">
              {l.label}
            </a>
          ))}
        </nav>

        <a href={`tel:${SITE.phoneTel}`} aria-label={`Call ${SITE.phoneDisplay}`} className="grid size-11 shrink-0 place-items-center rounded-xl text-foreground hover:bg-secondary">
          <Phone className="size-[22px]" aria-hidden="true" />
        </a>

        <button
          type="button"
          onClick={onOpenCart}
          aria-label={count > 0 ? `Cart, ${count} ${count === 1 ? "item" : "items"}` : "Cart, empty"}
          className="relative inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-3 font-semibold text-primary-foreground md:min-h-12 md:px-[18px]"
        >
          <ShoppingBag className="size-5" aria-hidden="true" />
          <span className="hidden md:inline">Cart</span>
          {count > 0 && (
            <span className="absolute -top-1.5 -right-1.5 grid h-[22px] min-w-[22px] place-items-center rounded-full bg-gold px-1 text-xs font-bold text-gold-foreground" aria-hidden="true">
              {count}
            </span>
          )}
        </button>

        <button
          type="button"
          className="grid size-11 shrink-0 place-items-center rounded-xl text-foreground hover:bg-secondary md:hidden"
          aria-expanded={menuOpen}
          aria-controls="mobile-nav"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          onClick={() => setMenuOpen((o) => !o)}
        >
          {menuOpen ? <X className="size-6" aria-hidden="true" /> : <Menu className="size-6" aria-hidden="true" />}
        </button>
      </div>

      {menuOpen && (
        <nav id="mobile-nav" aria-label="Main" className="border-t bg-background md:hidden">
          <ul className={`${WRAP} py-2`}>
            {LINKS.map((l) => (
              <li key={l.href}>
                <a href={l.href} onClick={() => setMenuOpen(false)} className="flex min-h-12 items-center rounded-[10px] px-3 font-semibold no-underline hover:bg-secondary">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
