import { useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Bike, Clock, Flame, Snowflake } from "lucide-react";

import { About, Contact, Footer } from "@/components/eat/AboutContact";
import { Favourites } from "@/components/eat/Favourites";
import { Header, PreviewStrip, TopStrip } from "@/components/eat/Header";
import { Hero, type ShopStatus } from "@/components/eat/Hero";
import { MenuSection } from "@/components/eat/MenuSection";
import { OrderDrawer } from "@/components/eat/OrderDrawer";
import { WRAP, WhatsAppIcon } from "@/components/eat/shared";
import { SITE } from "@/config/site";
import { useNow, useOrder } from "@/hooks/use-order";
import { calcTotals, isOpenAt, rupees } from "@/lib/order";
import { cn } from "@/lib/utils";

const TITLE = "Eat Square – Broasted Chicken, Wraps & Pizza in Gudimalkapur, Hyderabad";
const DESCRIPTION =
  "Order crispy broasted chicken, loaded wraps, pizza, burgers and shakes from Eat Square, Gudimalkapur, Hyderabad. Delivery, takeaway and AC family dine-in. Open daily 1 PM – 12:30 AM.";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  // Menu search and the "Veg only" switch live in the address bar: ?q=wrap&veg=1
  validateSearch: (search: Record<string, unknown>): { q?: string; veg?: boolean } => {
    const out: { q?: string; veg?: boolean } = {};
    const q = search["q"];
    if (typeof q === "string" && q.trim() !== "") out.q = q.slice(0, 60);
    else if (typeof q === "number") out.q = String(q);
    const veg = search["veg"];
    if (veg === true || veg === 1 || veg === "1" || veg === "true") out.veg = true;
    return out;
  },
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const FEATURES = [
  { icon: Flame, text: "Freshly made, always" },
  { icon: Snowflake, text: "AC family dine-in" },
  { icon: Bike, text: "Delivery & takeaway" },
  { icon: Clock, text: "Your late-night fix" },
];

function Index() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const order = useOrder();
  const now = useNow();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [query, setQuery] = useState(search.q ?? "");
  const [overPhotos, setOverPhotos] = useState(true);

  const totals = useMemo(() => calcTotals(order.cart, order.details.type), [order.cart, order.details.type]);
  const status: ShopStatus = SITE.orderingPaused ? "paused" : now ? (isOpenAt(now) ? "open" : "closed") : null;
  const barVisible = totals.count > 0 && !drawerOpen;

  const setFilters = (next: { q?: string; veg?: boolean }) => {
    void navigate({
      to: ".",
      search: (prev) => {
        const out = { ...prev, ...next };
        if (!out.q) delete out.q;
        if (!out.veg) delete out.veg;
        return out;
      },
      replace: true,
      resetScroll: false,
    });
  };

  // On phones the floating WhatsApp button stays away while the hero, story, contact or
  // favourites row is on screen, so it never sits on their text or buttons.
  useEffect(() => {
    const seen = new Map<Element, boolean>();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) seen.set(e.target, e.isIntersecting);
      setOverPhotos(Array.from(seen.values()).some(Boolean));
    });
    for (const id of ["home", "favs", "about", "contact"]) {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    }
    return () => io.disconnect();
  }, []);

  return (
    <>
      <PreviewStrip />
      <TopStrip />
      <Header count={totals.count} onOpenCart={() => setDrawerOpen(true)} />

      <main>
        <Hero status={status} />

        <div className="border-b bg-secondary">
          <ul className={`${WRAP} grid grid-cols-2 gap-x-3 gap-y-4 py-[22px] md:grid-cols-4`}>
            {FEATURES.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-sm font-semibold md:text-[15px]">
                <Icon className="size-7 shrink-0 text-primary" strokeWidth={1.8} aria-hidden="true" />
                {text}
              </li>
            ))}
          </ul>
        </div>

        <Favourites cart={order.cart} onChange={order.changeQty} />
        <MenuSection
          cart={order.cart}
          onChange={order.changeQty}
          query={query}
          vegOnly={search.veg === true}
          onQuery={(q) => {
            setQuery(q);
            setFilters({ q: q.trim() });
          }}
          onVegOnly={(veg) => setFilters({ veg })}
        />
        <About />
        <Contact />
      </main>
      <Footer extraSpace={barVisible} />

      {/* Sticky cart bar */}
      {barVisible && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t bg-background px-3 pt-2.5 pb-[calc(10px+env(safe-area-inset-bottom))]">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="mx-auto flex min-h-14 w-full max-w-[560px] items-center justify-between rounded-2xl bg-primary px-5 font-display text-[17px] font-bold text-primary-foreground shadow-primary"
          >
            <span className="rounded-full bg-primary-foreground/20 px-2.5 py-0.5 text-sm">
              {totals.count} {totals.count === 1 ? "item" : "items"}
            </span>
            <span>
              {order.sent ? "Finish order" : "View cart"} ({rupees(totals.total)})
            </span>
          </button>
        </div>
      )}

      {/* Floating WhatsApp button: bottom-left on phones (clear of the Add buttons), bottom-right on wider screens */}
      <a
        href={`https://wa.me/${SITE.whatsappNumber}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        className={cn(
          "fixed left-3 z-30 grid size-14 place-items-center rounded-full bg-whatsapp text-whatsapp-foreground shadow-lg md:right-4 md:left-auto",
          barVisible ? "bottom-[calc(92px+env(safe-area-inset-bottom))]" : "bottom-4",
          overPhotos && "max-md:hidden",
          drawerOpen && "hidden",
        )}
      >
        <WhatsAppIcon className="size-[30px]" />
      </a>

      <OrderDrawer open={drawerOpen} onOpenChange={setDrawerOpen} order={order} totals={totals} now={now} />
    </>
  );
}
