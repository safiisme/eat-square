import { SITE } from "@/config/site";
import { cn } from "@/lib/utils";
import { H2, KICKER, WRAP, btn } from "./shared";

const DIRECTIONS = `https://www.google.com/maps/dir/?api=1&destination=${SITE.mapLat},${SITE.mapLng}`;
const MAP_EMBED = `https://www.google.com/maps?q=${SITE.mapLat},${SITE.mapLng}&z=17&output=embed`;

export function About() {
  return (
    <section id="about" className="py-16" aria-labelledby="about-title">
      <div className={`${WRAP} grid items-center gap-10 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]`}>
        <div className="group pr-4 pb-4 [perspective:1000px] md:pr-7 md:pb-7">
          <div className="overflow-hidden rounded-[26px] shadow-[16px_16px_0_-4px_var(--gold),0_20px_40px_-20px_oklch(0_0_0/0.5)] transition-transform duration-500 [transform:rotateY(-6deg)_rotateX(3deg)] group-hover:[transform:none] md:shadow-[30px_30px_0_-6px_var(--gold),0_30px_50px_-20px_oklch(0_0_0/0.5)] motion-reduce:[transform:none]">
            <img src={`${import.meta.env.BASE_URL}img/broast.jpg`} alt="A bucket of crispy broasted chicken" loading="lazy" className="aspect-[4/3] w-full object-cover" />
          </div>
        </div>
        <div>
          <p className={`${KICKER} text-primary`}>OUR STORY</p>
          <h2 id="about-title" className={H2}>
            A family place for crispy cravings
          </h2>
          <p className="mt-4 text-[17px] text-muted-foreground">
            Eat Square started with one idea: broasted chicken that stays crunchy outside and juicy inside, served
            fast and fresh. Today our kitchen in Gudimalkapur also rolls loaded wraps, bakes pizzas and blends thick
            shakes, and our air-conditioned dining hall is made for families and late-night friends.
          </p>
          <dl className="mt-5 grid grid-cols-3 gap-2.5">
            {[
              ["7 days", "Open every day"],
              ["AC", "Family dine-in"],
              ["3 ways", "Delivery · Takeaway · Dine-in"],
            ].map(([big, small]) => (
              <div key={big} className="rounded-2xl border bg-card p-3 sm:p-3.5">
                <dt className="font-display text-xl font-extrabold text-primary sm:text-2xl">{big}</dt>
                <dd className="text-[13px] text-muted-foreground">{small}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

export function Contact() {
  return (
    <section id="contact" className="bg-ink py-[60px] text-ink-foreground" aria-labelledby="contact-title">
      <div className={`${WRAP} grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]`}>
        <div>
          <p className={`${KICKER} text-gold`}>FIND US</p>
          <h2 id="contact-title" className={H2}>
            Visit or call us
          </h2>
          <dl className="my-[22px] grid gap-4">
            <div>
              <dt className="text-[13px] text-ink-muted">Address</dt>
              <dd className="text-[17px]">{SITE.address}</dd>
            </div>
            <div>
              <dt className="text-[13px] text-ink-muted">Phone / WhatsApp</dt>
              <dd className="text-[17px]">{SITE.phoneDisplay}</dd>
            </div>
            <div>
              <dt className="text-[13px] text-ink-muted">Hours</dt>
              <dd className="text-[17px]">{SITE.hoursText}</dd>
            </div>
          </dl>
          <div className="flex flex-wrap gap-2.5">
            <a href={`tel:${SITE.phoneTel}`} className={btn.primary}>
              Call
            </a>
            <a href={`https://wa.me/${SITE.whatsappNumber}`} target="_blank" rel="noopener noreferrer" className={btn.whatsapp}>
              WhatsApp
            </a>
            <a href={DIRECTIONS} target="_blank" rel="noopener noreferrer" className={btn.gold}>
              Get directions
            </a>
          </div>
        </div>
        <div className={cn("relative min-h-[330px] overflow-hidden rounded-[22px] bg-ink-deep")}>
          <iframe
            title="Eat Square on Google Maps"
            src={MAP_EMBED}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="absolute inset-0 size-full border-0"
          />
        </div>
      </div>
    </section>
  );
}

export function Footer({ extraSpace }: { extraSpace: boolean }) {
  return (
    <footer className={cn("bg-ink-deep py-5 text-sm text-ink-muted", extraSpace && "pb-[100px]")}>
      <div className={`${WRAP} flex flex-wrap justify-between gap-x-6 gap-y-2`}>
        <span>© Eat Square, Gudimalkapur, Hyderabad</span>
        {SITE.fssaiNumber !== "" && <span>FSSAI Lic. No. {SITE.fssaiNumber}</span>}
        <span>Website by 2AM</span>
      </div>
    </footer>
  );
}
