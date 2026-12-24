import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { ArrowLeft, X } from "lucide-react";

import { SITE, itemPhoto } from "@/config/site";
import type { OrderStore } from "@/hooks/use-order";
import {
  MESSAGES,
  ORDER_TYPES,
  belowDeliveryMinimum,
  buildOrderMessage,
  etaText,
  isOpenAt,
  normalizeIndianMobile,
  orderTypeLabel,
  paymentLabel,
  rupees,
  sendBlocker,
  validateDetails,
  whatsappOrderUrl,
  type DetailErrors,
  type PayMethod,
  type Totals,
} from "@/lib/order";
import { cn } from "@/lib/utils";
import { QtyControl, WhatsAppIcon, btn } from "./shared";

type Step = "cart" | "details" | "review";

const TITLES = {
  cart: "Your cart",
  details: "Your details",
  review: "Review your order",
  sent: "Almost done",
};

const FIELD =
  "w-full rounded-xl border-[1.5px] border-input bg-card px-3.5 py-3 text-base text-foreground placeholder:text-muted-foreground aria-invalid:border-primary";
const LABEL = "mt-3.5 mb-1.5 block text-sm font-semibold";

function Notice({ children, id }: { children: ReactNode; id?: string }) {
  return (
    <p id={id} role="status" className="my-2 rounded-xl bg-warn px-3 py-2.5 text-sm text-warn-foreground">
      {children}
    </p>
  );
}

function Summary({ totals, dineIn }: { totals: Totals; dineIn: boolean }) {
  return (
    <dl className="grid gap-1.5 py-3 text-[15px]">
      <div className="flex justify-between">
        <dt>Subtotal</dt>
        <dd>{rupees(totals.subtotal)}</dd>
      </div>
      <div className="flex justify-between">
        <dt>
          Packing{" "}
          <span className="text-muted-foreground">
            {dineIn ? "(not charged for dine-in)" : `(${rupees(SITE.packingPerItem)} per item)`}
          </span>
        </dt>
        <dd>{rupees(totals.packing)}</dd>
      </div>
      <div className="flex justify-between border-t-2 pt-2 font-display text-[19px] font-bold">
        <dt>Total</dt>
        <dd>{rupees(totals.total)}</dd>
      </div>
    </dl>
  );
}

function Segmented<T extends string>({
  legend,
  name,
  value,
  options,
  onChange,
}: {
  legend: string;
  name: string;
  value: T;
  options: { id: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <fieldset className="mt-3.5">
      <legend className="mb-1.5 text-sm font-semibold">{legend}</legend>
      <div className={cn("grid gap-2", options.length === 3 ? "grid-cols-3" : "grid-cols-2")}>
        {options.map((o) => (
          <label
            key={o.id}
            className="relative grid min-h-12 cursor-pointer place-items-center rounded-xl border-[1.5px] border-input bg-card p-1 text-center text-[15px] leading-tight font-semibold has-checked:border-primary has-checked:bg-secondary has-checked:text-primary has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-foreground"
          >
            <input
              type="radio"
              name={name}
              value={o.id}
              checked={value === o.id}
              onChange={() => onChange(o.id)}
              className="absolute inset-0 cursor-pointer opacity-0"
            />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Recap({ order, totals }: { order: OrderStore; totals: Totals }) {
  const d = order.details;
  return (
    <div className="rounded-2xl border bg-card px-3.5 py-3 text-[15px]">
      <ul className="grid gap-1">
        {totals.lines.map((l) => (
          <li key={l.item.code} className="flex justify-between gap-3">
            <span>
              {l.qty} × {l.item.name}
            </span>
            <span>{rupees(l.qty * l.item.price)}</span>
          </li>
        ))}
      </ul>
      <Summary totals={totals} dineIn={d.type === "dinein"} />
      <dl className="grid gap-1 border-t pt-3 text-sm">
        {(
          [
            ["Name", d.name.trim()],
            ["Phone", `+91 ${normalizeIndianMobile(d.phone) ?? d.phone}`],
            ["Order type", orderTypeLabel(d.type)],
            ...(d.type === "delivery" ? [["Address", d.address.trim()]] : []),
            ["Payment", paymentLabel(d.type, d.pay)],
            ["Notes", d.notes.trim() || "None"],
          ] as [string, string][]
        ).map(([k, v]) => (
          <div key={k} className="grid grid-cols-[88px_minmax(0,1fr)] gap-2">
            <dt className="text-muted-foreground">{k}</dt>
            <dd className="break-words whitespace-pre-wrap">{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export function OrderDrawer({
  open,
  onOpenChange,
  order,
  totals,
  now,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  order: OrderStore;
  totals: Totals;
  now: Date | null;
}) {
  const [step, setStep] = useState<Step>("cart");
  const [errors, setErrors] = useState<DetailErrors>({});
  const titleRef = useRef<HTMLHeadingElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const uid = useId();
  const d = order.details;

  const empty = totals.count === 0;
  const view = empty ? "cart" : order.sent ? "sent" : step;

  // Move keyboard focus and scroll to the top of each new step.
  useEffect(() => {
    if (!open) return;
    titleRef.current?.focus();
    if (bodyRef.current) bodyRef.current.scrollTop = 0;
  }, [view, open]);

  const blocker = now ? sendBlocker(now, totals, d.type) : "Checking opening hours…";
  const closedNotice = SITE.orderingPaused ? MESSAGES.paused : now && !isOpenAt(now) ? MESSAGES.closed() : null;
  const minNotice = belowDeliveryMinimum(totals, d.type) ? MESSAGES.minDelivery() : null;
  const waUrl = order.orderNo ? whatsappOrderUrl(buildOrderMessage(order.orderNo, d, totals)) : "";

  const goReview = () => {
    const found = validateDetails(d);
    setErrors(found);
    const first = (["name", "phone", "address"] as const).find((k) => found[k]);
    if (first) {
      document.getElementById(`${uid}-${first}`)?.focus();
      return;
    }
    order.prepareReview();
    setStep("review");
  };

  const back = view === "details" ? () => setStep("cart") : view === "review" ? () => setStep("details") : null;

  const sendButton = (label: string) =>
    blocker || !waUrl ? (
      <button type="button" disabled aria-describedby={`${uid}-blocker`} className={cn(btn.whatsapp, "w-full")}>
        <WhatsAppIcon className="size-6" />
        {label}
      </button>
    ) : (
      <a href={waUrl} target="_blank" rel="noopener noreferrer" onClick={order.markSent} className={cn(btn.whatsapp, "w-full")}>
        <WhatsAppIcon className="size-6" />
        {label}
      </a>
    );

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-ink-deep/60 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <Dialog.Content
          aria-describedby={undefined}
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            titleRef.current?.focus();
          }}
          className="fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[92dvh] w-full max-w-[560px] flex-col rounded-t-3xl bg-background shadow-lg duration-300 data-[state=closed]:animate-out data-[state=closed]:slide-out-to-bottom data-[state=open]:animate-in data-[state=open]:slide-in-from-bottom"
        >
          <div className="flex items-center gap-2.5 border-b px-[18px] pt-4 pb-2.5">
            {back && (
              <button type="button" onClick={back} aria-label="Back" className="grid size-11 shrink-0 place-items-center rounded-full bg-secondary text-foreground">
                <ArrowLeft className="size-5" aria-hidden="true" />
              </button>
            )}
            <Dialog.Title ref={titleRef} tabIndex={-1} className="flex-1 font-display text-xl font-bold outline-hidden">
              {TITLES[view]}
            </Dialog.Title>
            <Dialog.Close aria-label="Close" className="grid size-11 shrink-0 place-items-center rounded-full bg-secondary text-foreground">
              <X className="size-5" aria-hidden="true" />
            </Dialog.Close>
          </div>

          <div ref={bodyRef} className="flex-1 overflow-y-auto px-[18px] py-3.5">
            {view === "cart" &&
              (empty ? (
                <p className="py-10 text-center text-muted-foreground">Your cart is empty. Add something tasty!</p>
              ) : (
                <>
                  <ul>
                    {totals.lines.map((l) => (
                      <li key={l.item.code} className="flex items-center gap-3 border-b border-dashed py-2.5">
                        <img src={itemPhoto(l.item.code)} alt="" width={52} height={52} className="size-[52px] shrink-0 rounded-xl object-cover" />
                        <div className="flex-1 font-semibold">
                          {l.item.name}
                          <span className="block text-sm font-normal text-muted-foreground">{rupees(l.item.price)} each</span>
                        </div>
                        <QtyControl item={l.item} qty={l.qty} onChange={order.changeQty} />
                      </li>
                    ))}
                  </ul>
                  <Summary totals={totals} dineIn={d.type === "dinein"} />
                  {closedNotice && <Notice>{closedNotice}</Notice>}
                </>
              ))}

            {view === "details" && (
              <form
                id={`${uid}-form`}
                noValidate
                onSubmit={(e) => {
                  e.preventDefault();
                  goReview();
                }}
              >
                <label htmlFor={`${uid}-name`} className={cn(LABEL, "mt-0")}>
                  Your name
                </label>
                <input
                  id={`${uid}-name`}
                  autoComplete="name"
                  maxLength={60}
                  value={d.name}
                  onChange={(e) => order.setDetails({ name: e.target.value })}
                  aria-invalid={errors.name ? true : undefined}
                  aria-describedby={errors.name ? `${uid}-name-err` : undefined}
                  className={FIELD}
                />
                {errors.name && (
                  <p id={`${uid}-name-err`} role="alert" className="mt-1 text-[13px] font-medium text-primary">
                    {errors.name}
                  </p>
                )}

                <label htmlFor={`${uid}-phone`} className={LABEL}>
                  Mobile number
                </label>
                <input
                  id={`${uid}-phone`}
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  maxLength={20}
                  placeholder="10-digit mobile number"
                  value={d.phone}
                  onChange={(e) => order.setDetails({ phone: e.target.value })}
                  onBlur={() => {
                    const found = d.phone.trim() ? validateDetails(d).phone : undefined;
                    setErrors((prev) => {
                      const next = { ...prev };
                      if (found) next.phone = found;
                      else delete next.phone;
                      return next;
                    });
                  }}
                  aria-invalid={errors.phone ? true : undefined}
                  aria-describedby={errors.phone ? `${uid}-phone-err` : undefined}
                  className={FIELD}
                />
                {errors.phone && (
                  <p id={`${uid}-phone-err`} role="alert" className="mt-1 text-[13px] font-medium text-primary">
                    {errors.phone}
                  </p>
                )}

                <Segmented legend="Order type" name={`${uid}-type`} value={d.type} options={ORDER_TYPES} onChange={(type) => order.setDetails({ type })} />
                <p className="mt-2 text-sm text-muted-foreground">{etaText(d.type)}</p>

                {d.type === "delivery" && (
                  <>
                    <label htmlFor={`${uid}-address`} className={LABEL}>
                      Delivery address
                    </label>
                    <textarea
                      id={`${uid}-address`}
                      rows={3}
                      maxLength={300}
                      autoComplete="street-address"
                      placeholder="House no., street, landmark, area"
                      value={d.address}
                      onChange={(e) => order.setDetails({ address: e.target.value })}
                      aria-invalid={errors.address ? true : undefined}
                      aria-describedby={`${uid}-delivery-note${errors.address ? ` ${uid}-address-err` : ""}`}
                      className={FIELD}
                    />
                    {errors.address && (
                      <p id={`${uid}-address-err`} role="alert" className="mt-1 text-[13px] font-medium text-primary">
                        {errors.address}
                      </p>
                    )}
                    <p id={`${uid}-delivery-note`} className="mt-1.5 text-sm text-muted-foreground">
                      {MESSAGES.deliveryNote}
                    </p>
                  </>
                )}

                <label htmlFor={`${uid}-notes`} className={LABEL}>
                  Notes (optional)
                </label>
                <textarea
                  id={`${uid}-notes`}
                  rows={2}
                  maxLength={300}
                  placeholder="Less spicy, extra mayo, table for 4…"
                  value={d.notes}
                  onChange={(e) => order.setDetails({ notes: e.target.value })}
                  className={FIELD}
                />

                <Segmented<PayMethod>
                  legend="Payment"
                  name={`${uid}-pay`}
                  value={d.pay}
                  options={[
                    { id: "cash", label: paymentLabel(d.type, "cash") },
                    { id: "upi", label: paymentLabel(d.type, "upi") },
                  ]}
                  onChange={(pay) => order.setDetails({ pay })}
                />

                <div className="mt-3 border-t">
                  <Summary totals={totals} dineIn={d.type === "dinein"} />
                </div>
                {closedNotice && <Notice>{closedNotice}</Notice>}
                {minNotice && <Notice>{minNotice}</Notice>}
              </form>
            )}

            {(view === "review" || view === "sent") && (
              <>
                {view === "sent" && (
                  <p className="mb-3 rounded-2xl bg-secondary px-4 py-3.5 font-display text-lg leading-snug font-semibold">
                    Almost done – press send in WhatsApp. The restaurant will reply to confirm.
                  </p>
                )}
                <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1.5">
                  <span className="font-display text-xl font-extrabold text-primary">{order.orderNo}</span>
                  <span className="rounded-full bg-secondary px-3.5 py-1.5 text-sm font-semibold">
                    {orderTypeLabel(d.type)} · {etaText(d.type)}
                  </span>
                </div>
                {view === "review" && (
                  <p className="mb-3 text-sm text-muted-foreground">
                    Check everything below. Your order is sent to the restaurant as a WhatsApp message.
                  </p>
                )}
                <Recap order={order} totals={totals} />
                {d.type === "delivery" && <p className="mt-2.5 text-sm text-muted-foreground">{MESSAGES.deliveryNote}</p>}
              </>
            )}
          </div>

          <div className="grid gap-2 border-t px-[18px] pt-3 pb-[calc(14px+env(safe-area-inset-bottom))]">
            {view === "cart" &&
              (empty ? (
                <Dialog.Close className={cn(btn.primary, "w-full")}>Browse the menu</Dialog.Close>
              ) : (
                <button type="button" onClick={() => setStep("details")} className={cn(btn.primary, "w-full text-[17px]")}>
                  Continue · {rupees(totals.total)}
                </button>
              ))}
            {view === "details" && (
              <button type="submit" form={`${uid}-form`} className={cn(btn.primary, "w-full text-[17px]")}>
                Review order · {rupees(totals.total)}
              </button>
            )}
            {(view === "review" || view === "sent") && blocker && <Notice id={`${uid}-blocker`}>{blocker}</Notice>}
            {view === "review" && sendButton("Send order on WhatsApp")}
            {view === "sent" && (
              <>
                {sendButton("Open WhatsApp again")}
                <button
                  type="button"
                  onClick={() => {
                    order.editOrder();
                    setStep("cart");
                  }}
                  className={cn(btn.soft, "w-full")}
                >
                  Edit order
                </button>
                <button
                  type="button"
                  onClick={() => {
                    order.startNew();
                    setStep("cart");
                    onOpenChange(false);
                  }}
                  className={cn(btn.outline, "w-full")}
                >
                  I've sent it – start new order
                </button>
              </>
            )}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
