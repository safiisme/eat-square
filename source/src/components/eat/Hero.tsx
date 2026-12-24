import { useEffect, useId, useRef, useState } from "react";
import { ArrowRight, Flame, MapPin, Pause, Play } from "lucide-react";

import { useReducedMotion } from "@/hooks/use-order";
import { cn } from "@/lib/utils";
import { LogoMark, WRAP, btn } from "./shared";

export type ShopStatus = "open" | "closed" | "paused" | null;

const SLIDES = [
  { src: `${import.meta.env.BASE_URL}img/hero.jpg`, alt: "Crispy broasted chicken with fries and garlic mayo", kb: "a" },
  { src: `${import.meta.env.BASE_URL}img/slide-burger.jpg`, alt: "Zinger burger with fries", kb: "b" },
  { src: `${import.meta.env.BASE_URL}img/slide-wrap.jpg`, alt: "Chicken wrap cut in half", kb: "c" },
  { src: `${import.meta.env.BASE_URL}img/slide-pizza.jpg`, alt: "Chicken pizza with a cheese pull", kb: "b" },
];

/** Soft steam and sparks drifting over the hero photo. Decorative only. */
function Steam({ running }: { running: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current;
    const cx = cv?.getContext("2d");
    if (!running || !cv || !cx) return;
    let W = 0;
    let H = 0;
    const size = () => {
      W = cv.clientWidth;
      H = cv.clientHeight;
      cv.width = W;
      cv.height = H;
    };
    size();
    window.addEventListener("resize", size);
    const puff = document.createElement("canvas");
    puff.width = puff.height = 128;
    const g = puff.getContext("2d");
    if (g) {
      const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      r.addColorStop(0, "rgba(255,245,230,.55)");
      r.addColorStop(1, "rgba(255,245,230,0)");
      g.fillStyle = r;
      g.fillRect(0, 0, 128, 128);
    }
    const sparkColour = getComputedStyle(cv).color;
    type P = { steam: boolean; x: number; y: number; r: number; vx: number; vy: number; life: number; max: number; w: number };
    let parts: P[] = [];
    const spawn = (steam: boolean): P =>
      steam
        ? { steam, x: W * (0.45 + Math.random() * 0.5), y: H * (0.55 + Math.random() * 0.35), r: 30 + Math.random() * 50, vy: -0.25 - Math.random() * 0.35, vx: (Math.random() - 0.5) * 0.2, life: 0, max: 380 + Math.random() * 260, w: 0 }
        : { steam, x: W * Math.random(), y: H + 10, r: 0.8 + Math.random() * 1.8, vy: -0.5 - Math.random() * 1.1, vx: (Math.random() - 0.5) * 0.4, life: 0, max: 300 + Math.random() * 300, w: Math.random() * 6.28 };
    let raf = 0;
    let last = 0;
    let visible = true;
    const io = new IntersectionObserver((es) => {
      visible = es[0]?.isIntersecting ?? true;
    });
    io.observe(cv);
    const tick = (t: number) => {
      raf = requestAnimationFrame(tick);
      if (!visible || t - last < 33) return;
      last = t;
      cx.clearRect(0, 0, W, H);
      const small = W < 700;
      while (parts.length < (small ? 16 : 28)) parts.push(spawn(parts.filter((p) => p.steam).length < (small ? 5 : 8)));
      for (const p of parts) {
        p.life += 2;
        p.x += 2 * (p.vx + (p.steam ? Math.sin(p.life / 60) * 0.25 : Math.sin(p.life / 20 + p.w) * 0.3));
        p.y += 2 * p.vy;
        const k = p.life / p.max;
        if (p.steam) {
          const R = p.r * (1 + k) * 2;
          cx.globalAlpha = Math.sin(Math.PI * k) * 0.22;
          cx.drawImage(puff, p.x - R / 2, p.y - R / 2, R, R);
        } else {
          cx.globalAlpha = (1 - k) * 0.85;
          cx.fillStyle = sparkColour;
          cx.fillRect(p.x, p.y, p.r * 1.6, p.r * 1.6);
        }
      }
      cx.globalAlpha = 1;
      parts = parts.filter((p) => p.life < p.max && p.y > -80);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("resize", size);
      cx.clearRect(0, 0, W, H);
    };
  }, [running]);
  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 size-full text-gold" />;
}

function Seal({ className }: { className?: string }) {
  const id = useId();
  return (
    <div aria-hidden="true" className={cn("relative grid size-24 shrink-0 place-items-center rounded-full border-2 border-dashed border-gold bg-ink-deep/70 text-gold md:size-[150px]", className)}>
      <svg viewBox="0 0 200 200" className="seal-ring absolute inset-1.5 size-[calc(100%-12px)]">
        <defs>
          <path id={id} d="M100 100m-78 0a78 78 0 1 1 156 0a78 78 0 1 1-156 0" />
        </defs>
        <text fontFamily="Poppins,sans-serif" fontWeight="700" fontSize="15" letterSpacing="2.4" fill="currentColor">
          <textPath href={`#${id}`}>GOOD FOOD • GREAT TIMES • EAT SQUARE •</textPath>
        </text>
      </svg>
      <LogoMark className="size-6 md:size-[34px]" />
    </div>
  );
}

export function Hero({ status }: { status: ShopStatus }) {
  const reduced = useReducedMotion();
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(false);

  // The slideshow starts by itself only for visitors who have not asked for reduced motion.
  useEffect(() => setPlaying(!reduced), [reduced]);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => setCurrent((c) => (c + 1) % SLIDES.length), 6000);
    return () => window.clearInterval(id);
  }, [playing, current]);

  const badge =
    status === "paused" ? "Online ordering paused" : status === "open" ? "Open now" : status === "closed" ? "Closed · opens 1 PM" : "Open daily";

  return (
    <section id="home" className={cn("relative isolate overflow-hidden bg-ink-deep text-ink-foreground", !playing && "hero-paused")}>
      <div className="absolute -inset-[4%] -z-20">
        {SLIDES.map((s, i) => (
          <img
            key={s.src}
            src={s.src}
            alt={i === current ? s.alt : ""}
            data-on={i === current}
            data-kb={s.kb}
            {...(i === 0 ? { fetchPriority: "high" as const } : { loading: "lazy" as const })}
            className="hero-slide absolute inset-0 size-full object-cover object-[70%_40%] md:object-[68%_50%]"
          />
        ))}
      </div>
      <div className="absolute inset-0 -z-10 bg-linear-to-t from-ink-deep/95 via-ink-deep/75 via-45% to-ink-deep/10 to-80% md:bg-linear-to-r md:from-ink-deep/90 md:via-ink-deep/70 md:via-40% md:to-transparent md:to-70%" />
      <Steam running={playing} />

      {/* The seal sits in its own row (phones) or column (wider screens), so it can never cover the text. */}
      <div className={`${WRAP} flex min-h-[640px] flex-col gap-6 pt-5 pb-9 md:grid md:min-h-[min(86vh,680px)] md:grid-cols-[minmax(0,1fr)_auto] md:items-center md:gap-8 md:py-14`}>
        <Seal className="self-end md:order-last md:mb-6 md:self-end" />

        <div className="mt-auto md:mt-0">
          <p className="mb-2.5 flex items-center gap-2 text-xs font-bold tracking-[0.14em] text-gold">
            <Flame className="size-4" aria-hidden="true" />
            FRESH. CRISPY. MADE FOR YOU.
          </p>
          <h1 className="max-w-[9.5em] text-[clamp(38px,8vw,82px)] leading-[1.06] font-extrabold tracking-[-0.03em] [text-shadow:0_4px_30px_rgb(0_0_0/0.4)]">
            Crispy Broast. Loaded Wraps. <span className="text-gold">Late-Night Cravings.</span>
          </h1>
          <p className="mt-[18px] mb-7 max-w-[24em] text-[17px] text-ink-foreground/95">
            Big flavours, happy faces, your favourite bites – fresh from our kitchen in Gudimalkapur.
          </p>
          <div className="flex flex-wrap gap-3">
            <a href="#menu" className={cn(btn.gold, "flex-1 whitespace-nowrap sm:flex-none")}>
              Order Now
              <ArrowRight className="size-5" strokeWidth={2.2} aria-hidden="true" />
            </a>
            <a href="#contact" className={cn(btn.onPhoto, "flex-1 whitespace-nowrap sm:flex-none")}>
              <MapPin className="size-5" aria-hidden="true" />
              Visit us
            </a>
          </div>

          <div className="mt-[26px] flex flex-wrap items-center gap-3.5 text-[13px] text-ink-foreground/90">
            <span className="inline-flex items-center gap-2 rounded-full border border-ink-foreground/35 px-3.5 py-[7px] font-semibold" role="status">
              <span className={cn("size-2 rounded-full", status === "open" ? "bg-open ring-4 ring-open/25" : status === null ? "bg-ink-muted" : "bg-closed ring-4 ring-closed/25")} />
              {badge}
            </span>
            <span>1:00 PM – 12:30 AM · Every day</span>
          </div>

          <div className="mt-3 flex items-center gap-1" role="group" aria-label="Background photos">
            {SLIDES.map((s, i) => (
              <button
                key={s.src}
                type="button"
                aria-label={`Show photo ${i + 1} of ${SLIDES.length}`}
                aria-current={i === current}
                onClick={() => setCurrent(i)}
                className="flex h-11 w-11 items-center rounded-md px-1"
              >
                <span className={cn("h-1 w-full rounded-full", i === current ? "bg-gold" : "bg-ink-foreground/35")} />
              </button>
            ))}
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? "Pause slideshow" : "Play slideshow"}
              className="ml-1 grid size-11 place-items-center rounded-full border border-ink-foreground/35 text-ink-foreground"
            >
              {playing ? <Pause className="size-4" aria-hidden="true" /> : <Play className="size-4" aria-hidden="true" />}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
