import { useCallback, useEffect, useRef } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";

import { CATEGORIES, FAVOURITES, itemPhoto } from "@/config/site";
import { useReducedMotion } from "@/hooks/use-order";
import { itemByCode, rupees, type Cart } from "@/lib/order";
import { H2, KICKER, QtyControl, WRAP } from "./shared";

export function Favourites({ cart, onChange }: { cart: Cart; onChange: (code: string, delta: number) => void }) {
  const flow = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const items = FAVOURITES.map(itemByCode).filter((m) => m !== undefined);

  // Gentle 3D tilt: cards turn slightly away as they move off-centre.
  const tilt = useCallback(() => {
    const f = flow.current;
    if (!f) return;
    const mid = f.getBoundingClientRect().left + f.clientWidth / 2;
    for (const card of Array.from(f.children) as HTMLElement[]) {
      const r = card.getBoundingClientRect();
      const d = Math.max(-1.4, Math.min(1.4, (r.left + r.width / 2 - mid) / r.width));
      card.style.transform = `rotateY(${-d * 12}deg) translateZ(${-Math.abs(d) * 36}px) scale(${1 - Math.abs(d) * 0.04})`;
    }
  }, []);

  useEffect(() => {
    const f = flow.current;
    if (!f) return;
    if (reduced) {
      for (const card of Array.from(f.children) as HTMLElement[]) card.style.transform = "";
      return;
    }
    let raf = 0;
    const onScroll = () => {
      if (!raf)
        raf = requestAnimationFrame(() => {
          raf = 0;
          tilt();
        });
    };
    tilt();
    f.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      f.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [reduced, tilt]);

  const step = (dir: 1 | -1) => {
    const f = flow.current;
    const first = f?.firstElementChild as HTMLElement | null;
    if (f && first) f.scrollBy({ left: dir * (first.offsetWidth + 18), behavior: reduced ? "auto" : "smooth" });
  };

  return (
    <section id="favs" className="overflow-hidden pt-[60px] pb-[30px]" aria-labelledby="favs-title">
      <div className={WRAP}>
        <div className="mb-[22px] flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className={`${KICKER} text-primary`}>THE CROWD FAVOURITES</p>
            <h2 id="favs-title" className={H2}>
              One bite. You'll get it.
            </h2>
          </div>
          <a href="#menu" className="flex min-h-11 items-center font-semibold whitespace-nowrap text-primary no-underline">
            View full menu →
          </a>
        </div>

        <div ref={flow} className="no-scrollbar -mx-[18px] flex snap-x snap-mandatory gap-[18px] overflow-x-auto px-[18px] pt-5 pb-[34px] [perspective:1100px]">
          {items.map((m) => (
            <article
              key={m.code}
              className="relative flex aspect-[3/4] flex-[0_0_min(78vw,300px)] snap-center flex-col justify-end overflow-hidden rounded-3xl bg-ink p-[18px] text-ink-foreground shadow-fav transition-transform duration-150 ease-out has-[a:focus-visible]:outline-3 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-foreground"
            >
              <img src={itemPhoto(m.code)} alt="" loading="lazy" className="absolute inset-0 size-full scale-110 object-cover" />
              <div className="absolute inset-0 bg-linear-to-t from-ink-deep/95 to-transparent to-55%" />
              <div className="relative">
                <h3 className="text-2xl font-bold">
                  <a href={`#cat-${m.cat}`} className="no-underline outline-hidden after:absolute after:-inset-[1000px] after:content-['']">
                    {m.name}
                  </a>
                </h3>
                <p className="mt-0.5 text-[13px] text-ink-foreground/85">{CATEGORIES.find((c) => c.id === m.cat)?.name}</p>
                <div className="mt-2 flex items-center justify-between">
                  <span className="font-bold text-gold">{rupees(m.price)}</span>
                  <span className="relative z-10">
                    <QtyControl item={m} qty={cart[m.code] ?? 0} onChange={onChange} tone="photo" />
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="flex justify-center gap-2.5">
          <button type="button" onClick={() => step(-1)} aria-label="Previous favourite" className="grid size-12 place-items-center rounded-full border bg-card text-foreground">
            <ArrowLeft className="size-5" aria-hidden="true" />
          </button>
          <button type="button" onClick={() => step(1)} aria-label="Next favourite" className="grid size-12 place-items-center rounded-full border bg-card text-foreground">
            <ArrowRight className="size-5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
