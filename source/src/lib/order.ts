// Ordering rules for Eat Square: opening hours (IST), phone check, charges,
// payment labels and the WhatsApp message. Pure functions, tested in src/test.
import { MENU, SITE, type MenuItem } from "@/config/site";

export type OrderType = "delivery" | "takeaway" | "dinein";
export type PayMethod = "cash" | "upi";
export type Cart = Record<string, number>;

export interface OrderDetails {
  name: string;
  phone: string;
  type: OrderType;
  address: string;
  notes: string;
  pay: PayMethod;
}

export const ORDER_TYPES: { id: OrderType; label: string }[] = [
  { id: "delivery", label: "Delivery" },
  { id: "takeaway", label: "Takeaway" },
  { id: "dinein", label: "Dine-in" },
];

const PAY_LABELS: Record<OrderType, Record<PayMethod, string>> = {
  delivery: { cash: "Cash on delivery", upi: "UPI on delivery" },
  takeaway: { cash: "Cash at pickup", upi: "UPI at pickup" },
  dinein: { cash: "Cash at the restaurant", upi: "UPI at the restaurant" },
};

export const paymentLabel = (type: OrderType, pay: PayMethod) => PAY_LABELS[type][pay];
export const orderTypeLabel = (type: OrderType) =>
  ORDER_TYPES.find((t) => t.id === type)?.label ?? "Delivery";

export const rupees = (n: number) => "₹" + n.toLocaleString("en-IN");

const BY_CODE = new Map(MENU.map((m) => [m.code, m]));
export const itemByCode = (code: string) => BY_CODE.get(code);

/* ---- opening hours, always in India time (UTC+5:30) ---- */
const IST_OFFSET_MIN = 330;

export function istMinutes(now: Date): number {
  return (now.getUTCHours() * 60 + now.getUTCMinutes() + IST_OFFSET_MIN) % 1440;
}

export function isOpenAt(now: Date): boolean {
  const m = istMinutes(now);
  const { openMinutes: open, closeMinutes: close } = SITE;
  return open <= close ? m >= open && m < close : m >= open || m < close;
}

/** 780 -> "1 PM", 30 -> "12:30 AM" */
export function clockLabel(minutes: number): string {
  const h = Math.floor(minutes / 60) % 24;
  const m = minutes % 60;
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}${m ? ":" + String(m).padStart(2, "0") : ""} ${h < 12 ? "AM" : "PM"}`;
}

export const opensAtLabel = () => clockLabel(SITE.openMinutes);

/* ---- phone ---- */
/** Returns the 10-digit Indian mobile, or null when it is not valid.
    Accepts an optional +91 / 91 or a leading 0, and spaces, dashes, brackets. */
export function normalizeIndianMobile(input: string): string | null {
  const compact = input.trim().replace(/[\s\-().]/g, "");
  const match = /^(?:\+?91|0)?([6-9]\d{9})$/.exec(compact);
  return match?.[1] ?? null;
}

/* ---- totals ---- */
export interface CartLine {
  item: MenuItem;
  qty: number;
}
export interface Totals {
  lines: CartLine[];
  count: number;
  subtotal: number;
  packing: number;
  total: number;
}

export function calcTotals(cart: Cart, type: OrderType): Totals {
  const lines: CartLine[] = [];
  for (const item of MENU) {
    const qty = cart[item.code] ?? 0;
    if (qty > 0 && !item.soldOut) lines.push({ item, qty });
  }
  const count = lines.reduce((a, l) => a + l.qty, 0);
  const subtotal = lines.reduce((a, l) => a + l.qty * l.item.price, 0);
  const packing = type === "dinein" ? 0 : count * SITE.packingPerItem;
  return { lines, count, subtotal, packing, total: subtotal + packing };
}

export const etaText = (type: OrderType) => `Estimated ${SITE.eta[type]} once confirmed`;

/* ---- what stops an order from being sent ---- */
export function belowDeliveryMinimum(totals: Totals, type: OrderType): boolean {
  return type === "delivery" && totals.subtotal < SITE.minDelivery;
}

export const MESSAGES = {
  paused: "Online ordering is paused at the moment. Please call us to order.",
  closed: () =>
    `We're closed right now. You can still browse and fill your cart – ordering opens at ${opensAtLabel()}.`,
  minDelivery: () =>
    `Minimum order for delivery is ${rupees(SITE.minDelivery)}. Add a bit more, or choose takeaway.`,
  deliveryNote: "Delivery area and any delivery charge will be confirmed on WhatsApp.",
};

/** Reason the order cannot be sent right now, or null when it can. */
export function sendBlocker(now: Date, totals: Totals, type: OrderType): string | null {
  if (SITE.orderingPaused) return MESSAGES.paused;
  if (!isOpenAt(now)) return MESSAGES.closed();
  if (totals.count === 0) return "Your cart is empty.";
  if (belowDeliveryMinimum(totals, type)) return MESSAGES.minDelivery();
  return null;
}

/* ---- customer details ---- */
export interface DetailErrors {
  name?: string;
  phone?: string;
  address?: string;
}

export function validateDetails(d: OrderDetails): DetailErrors {
  const errors: DetailErrors = {};
  if (!d.name.trim()) errors.name = "Please enter your name.";
  else if (d.name.trim().length > 60) errors.name = "Please keep the name under 60 characters.";
  if (!d.phone.trim()) errors.phone = "Please enter your mobile number.";
  else if (!normalizeIndianMobile(d.phone))
    errors.phone = "Enter a 10-digit Indian mobile number starting with 6, 7, 8 or 9.";
  if (d.type === "delivery" && !d.address.trim())
    errors.address = "Please enter your delivery address.";
  return errors;
}

/* ---- order number: ES-DDMM-123 (date in India time) ---- */
export function makeOrderNo(now: Date, random: number): string {
  const ist = new Date(now.getTime() + IST_OFFSET_MIN * 60_000);
  const p = (n: number) => String(n).padStart(2, "0");
  return `ES-${p(ist.getUTCDate())}${p(ist.getUTCMonth() + 1)}-${Math.floor(100 + random * 900)}`;
}

/* ---- WhatsApp message ---- */
export function buildOrderMessage(orderNo: string, d: OrderDetails, totals: Totals): string {
  const L: string[] = [
    `*New order – ${SITE.name}*`,
    `Order no: ${orderNo}`,
    "",
    `Name: ${d.name.trim()}`,
    `Phone: +91 ${normalizeIndianMobile(d.phone) ?? d.phone.trim()}`,
    `Order type: ${orderTypeLabel(d.type)}`,
  ];
  if (d.type === "delivery") L.push(`Address: ${d.address.trim()}`);
  L.push(`Payment: ${paymentLabel(d.type, d.pay)}`, "", "*Items*");
  for (const l of totals.lines) L.push(`${l.qty} × ${l.item.name} = ₹${l.qty * l.item.price}`);
  L.push(
    "",
    `Subtotal: ₹${totals.subtotal}`,
    `Packing: ₹${totals.packing}`,
    `*Total: ₹${totals.total}*`,
  );
  if (d.type === "delivery") L.push("(Delivery area and any delivery charge to be confirmed)");
  L.push("", `Notes: ${d.notes.trim() || "None"}`);
  return L.join("\n");
}

export const whatsappOrderUrl = (message: string) =>
  `https://wa.me/${SITE.whatsappNumber}?text=${encodeURIComponent(message)}`;
