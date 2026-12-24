import { useCallback, useEffect, useState } from "react";

import { itemByCode, makeOrderNo, type Cart, type OrderDetails } from "@/lib/order";

const STORAGE_KEY = "eatsquare-order-v1";

interface OrderState {
  cart: Cart;
  details: OrderDetails;
  /** Created when the customer reaches "Review your order". */
  orderNo: string | null;
  /** true after "Send order on WhatsApp" was tapped; the cart is kept. */
  sent: boolean;
}

const EMPTY: OrderState = {
  cart: {},
  details: { name: "", phone: "", type: "delivery", address: "", notes: "", pay: "cash" },
  orderNo: null,
  sent: false,
};

function readSaved(): OrderState {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null") as Partial<OrderState> | null;
    if (!raw || typeof raw !== "object") return EMPTY;
    const cart: Cart = {};
    for (const [code, qty] of Object.entries(raw.cart ?? {})) {
      const item = itemByCode(code);
      if (item && !item.soldOut && Number.isInteger(qty) && qty > 0) cart[code] = Math.min(qty, 50);
    }
    const d = { ...EMPTY.details, ...(raw.details ?? {}) };
    if (!["delivery", "takeaway", "dinein"].includes(d.type)) d.type = "delivery";
    if (d.pay !== "upi") d.pay = "cash";
    const hasItems = Object.keys(cart).length > 0;
    return {
      cart,
      details: d,
      orderNo: typeof raw.orderNo === "string" ? raw.orderNo : null,
      sent: raw.sent === true && hasItems,
    };
  } catch {
    return EMPTY;
  }
}

export function useOrder() {
  const [state, setState] = useState<OrderState>(EMPTY);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setState(readSaved());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // private browsing: the cart simply lasts for this visit
    }
  }, [state, ready]);

  const changeQty = useCallback((code: string, delta: number) => {
    setState((s) => {
      const qty = Math.max(0, Math.min(50, (s.cart[code] ?? 0) + delta));
      const cart = { ...s.cart };
      if (qty > 0) cart[code] = qty;
      else delete cart[code];
      // Changing items after tapping send means the message must be reviewed again.
      return { ...s, cart, sent: false };
    });
  }, []);

  const setDetails = useCallback((patch: Partial<OrderDetails>) => {
    setState((s) => ({ ...s, details: { ...s.details, ...patch } }));
  }, []);

  const prepareReview = useCallback(() => {
    setState((s) => (s.orderNo ? s : { ...s, orderNo: makeOrderNo(new Date(), Math.random()) }));
  }, []);

  const markSent = useCallback(() => setState((s) => ({ ...s, sent: true })), []);
  const editOrder = useCallback(() => setState((s) => ({ ...s, sent: false })), []);
  const startNew = useCallback(() => {
    setState((s) => ({ cart: {}, details: { ...s.details, notes: "" }, orderNo: null, sent: false }));
  }, []);

  return { ...state, ready, changeQty, setDetails, prepareReview, markSent, editOrder, startNew };
}

export type OrderStore = ReturnType<typeof useOrder>;

/** Current time, refreshed every 30 seconds. null until the page is running in the browser. */
export function useNow(): Date | null {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const id = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(id);
  }, []);
  return now;
}

export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(true);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return reduced;
}
