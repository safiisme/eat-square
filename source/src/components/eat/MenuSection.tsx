import { useEffect, useMemo, useRef, useState } from "react";
import { Search, X } from "lucide-react";

import { CATEGORIES, MENU, itemPhoto } from "@/config/site";
import { useReducedMotion } from "@/hooks/use-order";
import { rupees, type Cart } from "@/lib/order";
import { cn } from "@/lib/utils";
import { H2, KICKER, QtyControl, VegMark, WRAP } from "./shared";

export function MenuSection({
  cart,
  onChange,
  query,
  vegOnly,
  onQuery,
  onVegOnly,
}: {
  cart: Cart;
  onChange: (code: string, delta: number) => void;
  query: string;
  vegOnly: boolean;
  onQuery: (q: string) => void;
  onVegOnly: (on: boolean) => void;
}) {
  const reduced = useReducedMotion();
  const tabsRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState<string>(CATEGORIES[0]?.id ?? "");

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CATEGORIES.map((cat) => ({
      cat,
      items: MENU.filter(
        (m) =>
          m.cat === cat.id &&
          (!vegOnly || m.veg) &&
          (!q || `${m.name} ${m.desc} ${cat.name}`.toLowerCase().includes(q)),
      ),
    })).filter((g) => g.items.length > 0);
  }, [query, vegOnly]);

  const shown = groups.reduce((a, g) => a + g.items.length, 0);
  const filtered = query.trim() !== "" || vegOnly;
  const groupKey = groups.map((g) => g.cat.id).join(",");

  // Highlight the tab of the category currently on screen.
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id.replace("cat-", ""));
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    for (const id of groupKey.split(",")) {
      const el = document.getElementById(`cat-${id}`);
      if (el) io.observe(el);
    }
    return () => io.disconnect();
  }, [groupKey]);

  useEffect(() => {
    const bar = tabsRef.current;
    const tab = bar?.querySelector<HTMLElement>(`[data-tab="${active}"]`);
    if (bar && tab)
      bar.scrollTo({ left: tab.offsetLeft - bar.clientWidth / 2 + tab.clientWidth / 2, behavior: reduced ? "auto" : "smooth" });
  }, [active, reduced]);

  return (
    <section id="menu" className="pt-[30px] pb-5" aria-labelledby="menu-title">
      <div className={WRAP}>
        <div className="mb-3.5 flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className={`${KICKER} text-primary`}>ORDER ONLINE</p>
            <h2 id="menu-title" className={H2}>
              Our menu
            </h2>
          </div>
          <p className="text-[13px] text-muted-foreground">
            Menu and prices from Eat Square's Google listing. Photos are AI-generated placeholders.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative min-w-[200px] flex-1 sm:max-w-sm">
            <label htmlFor="menu-search" className="sr-only">
              Search the menu
            </label>
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <input
              id="menu-search"
              type="text"
              inputMode="search"
              enterKeyHint="search"
              autoComplete="off"
              maxLength={60}
              value={query}
              onChange={(e) => onQuery(e.target.value)}
              placeholder="Search the menu"
              className="h-12 w-full rounded-xl border-[1.5px] border-input bg-card pr-12 pl-11 text-base placeholder:text-muted-foreground"
            />
            {query && (
              <button type="button" onClick={() => onQuery("")} aria-label="Clear search" className="absolute top-0.5 right-0.5 grid size-11 place-items-center rounded-[10px] text-muted-foreground">
                <X className="size-5" aria-hidden="true" />
              </button>
            )}
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={vegOnly}
            onClick={() => onVegOnly(!vegOnly)}
            className={cn(
              "inline-flex h-12 items-center gap-2.5 rounded-xl border-[1.5px] px-3.5 font-semibold",
              vegOnly ? "border-veg bg-card text-veg" : "border-input bg-card text-foreground",
            )}
          >
            <span className={cn("relative h-6 w-10 rounded-full transition-colors", vegOnly ? "bg-veg" : "bg-input")} aria-hidden="true">
              <span className={cn("absolute top-0.5 left-0.5 size-5 rounded-full bg-card transition-transform", vegOnly && "translate-x-4")} />
            </span>
            Veg only
          </button>
        </div>
        <p className="mt-2 min-h-5 text-[13px] text-muted-foreground" role="status">
          {filtered ? `Showing ${shown} of ${MENU.length} items` : ""}
        </p>

        {groups.length > 0 && (
          <nav
            ref={tabsRef}
            aria-label="Menu categories"
            className="no-scrollbar sticky top-(--header-h) z-20 -mx-[18px] flex gap-2.5 overflow-x-auto border-b bg-background px-[18px] py-3"
          >
            {groups.map(({ cat }) => (
              <a
                key={cat.id}
                href={`#cat-${cat.id}`}
                data-tab={cat.id}
                aria-current={active === cat.id ? "true" : undefined}
                onClick={() => setActive(cat.id)}
                className={cn(
                  "flex min-h-12 shrink-0 items-center gap-2 rounded-full border-[1.5px] py-1 pr-4 pl-[5px] text-[15px] font-semibold no-underline",
                  active === cat.id ? "border-primary bg-primary text-primary-foreground" : "bg-card text-foreground",
                )}
              >
                <img src={itemPhoto(cat.tabPhoto)} alt="" width={38} height={38} loading="lazy" className="size-[38px] rounded-full object-cover" />
                {cat.name}
              </a>
            ))}
          </nav>
        )}

        {groups.length === 0 && (
          <div className="py-14 text-center">
            <p className="text-muted-foreground">No items match your search.</p>
            <button
              type="button"
              onClick={() => {
                onQuery("");
                onVegOnly(false);
              }}
              className="mt-3 min-h-11 rounded-xl border-[1.5px] border-primary bg-secondary px-5 font-bold text-primary"
            >
              Show the full menu
            </button>
          </div>
        )}

        {groups.map(({ cat, items }) => (
          <section key={cat.id} id={`cat-${cat.id}`} className="pt-[26px]" aria-labelledby={`cat-title-${cat.id}`}>
            <h3 id={`cat-title-${cat.id}`} className="mb-3.5 text-2xl font-bold">
              {cat.name}
            </h3>
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,340px),1fr))] gap-3.5">
              {items.map((m) => (
                <li
                  key={m.code}
                  className={cn(
                    "group grid grid-cols-[96px_minmax(0,1fr)] gap-3 rounded-[20px] border bg-card p-3 transition-[transform,box-shadow] duration-200 hover:-translate-y-[3px] hover:shadow-card sm:grid-cols-[108px_minmax(0,1fr)] sm:gap-3.5",
                    m.soldOut && "opacity-60",
                  )}
                >
                  <div className="aspect-square self-start overflow-hidden rounded-[14px] bg-ink">
                    <img src={itemPhoto(m.code)} alt="" width={320} height={320} loading="lazy" className="size-full object-cover transition-transform duration-400 group-hover:scale-110" />
                  </div>
                  <div className="flex flex-col">
                    <h4 className="flex items-start gap-[7px] text-base leading-tight font-semibold">
                      <VegMark veg={m.veg} />
                      {m.name}
                    </h4>
                    <p className="mt-1 mb-2 text-sm leading-snug text-muted-foreground">{m.desc}</p>
                    <div className="mt-auto flex items-center justify-between gap-2">
                      <span className="font-display text-lg font-bold">{rupees(m.price)}</span>
                      <QtyControl item={m} qty={cart[m.code] ?? 0} onChange={onChange} />
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </section>
  );
}
