// A small model of ShopSphere. No DOM in here, so it can be tested.
export const STEPS = ["lock", "outbox", "broker", "work", "done"];

export function createShop() {
  const shop = { orders: [], requests: 0, repeats: 0, plugged: true, declineNext: false };

  shop.place = () => {
    shop.requests++;
    const order = { id: shop.orders.length + 1, at: "lock", result: null, declined: shop.declineNext };
    shop.declineNext = false;
    shop.orders.push(order);
    return order;
  };

  // Same request, same idempotency key: hand back the order that already exists.
  shop.repeat = () => {
    const last = shop.orders.at(-1);
    if (!last) return null;
    shop.requests++;
    shop.repeats++;
    return last;
  };

  // Moves an order one step. Returns false when it has nowhere to go right now.
  shop.advance = order => {
    if (order.at === "done") return false;
    if (order.at === "outbox" && !shop.plugged) return false;
    order.at = STEPS[STEPS.indexOf(order.at) + 1];
    if (order.at === "done") order.result = order.declined ? "cancelled" : "confirmed";
    return true;
  };

  shop.count = result => shop.orders.filter(o => o.result === result).length;
  shop.waiting = () => shop.orders.filter(o => o.at === "outbox").length;
  return shop;
}
