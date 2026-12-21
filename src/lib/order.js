// Shared order rules + display helpers (mirrors backend/lib/orderLogic.js)

export const STATUS = {
  draft: { label: "Not sent yet", short: "Draft", tone: "bg-stone-500/12 text-stone-700 ring-stone-500/25 dark:text-stone-300" },
  in_kitchen: { label: "Cooking", short: "Cooking", tone: "bg-ember-500/12 text-ember-700 ring-ember-500/30 dark:text-ember-300" },
  ready: { label: "Ready to eat", short: "Ready", tone: "bg-leaf-500/12 text-leaf-700 ring-leaf-500/30 dark:text-leaf-300" },
  served: { label: "Served", short: "Served", tone: "bg-sky-500/12 text-sky-700 ring-sky-500/30 dark:text-sky-300" },
  cancelled: { label: "Cancelled", short: "Cancelled", tone: "bg-red-500/12 text-red-700 ring-red-500/30 dark:text-red-300" },
};

export const SIZE_LABEL = { half: "Half", full: "Full", single: "" };

export function identity(o) {
  const parts = [];
  if (o.tableNumber) parts.push(`Table ${o.tableNumber}`);
  if (o.customerHint) parts.push(o.customerHint);
  return parts.join(" · ") || "Walk-in";
}

/**
 * Where an order is on its 15-minute clock.
 * phase: draft | editable | locked | overdue | done
 */
export function timerState(o, t) {
  if (o.status === "draft") return { phase: "draft", canEdit: true };
  if (o.status !== "in_kitchen" || !o.approvedAt) return { phase: "done", canEdit: false };
  const start = new Date(o.approvedAt).getTime();
  const lock = new Date(o.editLockAt).getTime();
  const due = new Date(o.dueAt).getTime();
  const total = due - start;
  const elapsed = t - start;
  const remaining = due - t;
  const untilLock = lock - t;
  const phase = remaining < 0 ? "overdue" : untilLock <= 0 ? "locked" : "editable";
  return {
    phase,
    canEdit: phase === "editable",
    remaining,
    untilLock,
    elapsed,
    progress: Math.min(1, Math.max(0, elapsed / total)),
    lockProgress: (lock - start) / total,
  };
}

export const money = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;

export function itemLabel(i) {
  return `${i.name}${i.size && i.size !== "single" ? ` (${SIZE_LABEL[i.size]})` : ""}`;
}

/** Convert server order items into editable cart lines */
export function toCart(items = []) {
  return items.map((i) => ({
    key: `${i.menuItem}|${i.size}|${i.note || ""}`,
    menuItemId: String(i.menuItem),
    name: i.name,
    img: i.img,
    image: i.image,
    size: i.size,
    price: i.price,
    quantity: i.quantity,
    note: i.note || "",
  }));
}

export function cartPayload(cart) {
  return cart.map(({ menuItemId, size, quantity, note }) => ({ menuItemId, size, quantity, note }));
}

/** Client-side diff for previews (same semantics as backend diffItems) */
export function diffLines(before = [], after = []) {
  const k = (i) => `${String(i.menuItem || i.menuItemId)}|${i.size}|${(i.note || "").toLowerCase()}`;
  const a = new Map(before.map((i) => [k(i), i]));
  const b = new Map(after.map((i) => [k(i), i]));
  const lines = [];
  for (const [key, it] of b) {
    const from = a.get(key)?.quantity || 0;
    if (from !== it.quantity) lines.push({ name: it.name, size: it.size, from, to: it.quantity, note: it.note });
  }
  for (const [key, it] of a) if (!b.has(key)) lines.push({ name: it.name, size: it.size, from: it.quantity, to: 0, note: it.note });
  return lines;
}
