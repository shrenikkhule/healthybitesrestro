import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FiTrendingUp, FiAward } from "react-icons/fi";
import { money } from "../lib/order";
import { DishImage } from "./ui";

// Orders that count as sales: sent to the kitchen or later (not drafts, not cancelled)
export const counts = (o) => !["draft", "cancelled"].includes(o.status);

const ease = [0.16, 1, 0.3, 1];

function compactMoney(v) {
  if (v >= 100000) return `₹${+(v / 100000).toFixed(1)}L`;
  if (v >= 1000) return `₹${+(v / 1000).toFixed(1)}K`;
  return `₹${Math.round(v)}`;
}

/** A clean axis: a round step (1, 2, 2.5 or 5 × 10^k) and a top that is a whole number of steps */
function niceAxis(v, count = 4) {
  if (v <= 0) return { max: 1000, step: 250 };
  const raw = v / count;
  const p = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * p).find((x) => x >= raw);
  return { max: Math.ceil(v / step) * step, step };
}

function hourLabel(h) {
  const hh = h % 12 || 12;
  return `${hh}${h < 12 || h === 24 ? "a" : "p"}`;
}
function hourRange(h) {
  const f = (x) => `${x % 12 || 12}${x < 12 || x === 24 ? " am" : " pm"}`;
  return `${f(h)} – ${f(h + 1)}`;
}

function TableView({ head, rows }) {
  return (
    <details className="group mt-3 text-xs">
      <summary className="cursor-pointer select-none font-semibold text-faint transition hover:text-fg">View as table</summary>
      <div className="mt-2 overflow-hidden rounded-xl ring-1 ring-line">
        <table className="w-full text-left">
          <thead className="bg-surface-2 text-muted">
            <tr>{head.map((h, i) => <th key={h} className={`px-3 py-2 font-semibold ${i ? "text-right" : ""}`}>{h}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((r, k) => (
              <tr key={k}>{r.map((c, i) => <td key={i} className={`px-3 py-1.5 ${i ? "text-right tabular-nums" : ""}`}>{c}</td>)}</tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}

/** Column chart: today's sales in each hour */
export function SalesByHour({ orders, now, openHour = 17, closeHour = 23 }) {
  const [active, setActive] = useState(null);
  const { bins, max, step, total, peak } = useMemo(() => {
    const sold = orders.filter(counts);
    const hourOf = (o) => new Date(o.approvedAt || o.createdAt).getHours();
    const nowH = new Date(now).getHours();
    let start = Math.min(openHour, ...sold.map(hourOf));
    let end = Math.max(Math.min(closeHour, Math.max(nowH, openHour)), ...sold.map(hourOf));
    if (end - start < 5) start = Math.max(0, end - 5);
    const bins = [];
    for (let h = start; h <= end; h++) bins.push({ h, sales: 0, orders: 0, future: h > nowH });
    for (const o of sold) {
      const b = bins[hourOf(o) - start];
      if (b) {
        b.sales += o.totalAmount;
        b.orders += 1;
      }
    }
    const top = Math.max(0, ...bins.map((b) => b.sales));
    const axis = niceAxis(top);
    return {
      bins,
      max: axis.max,
      step: axis.step,
      total: bins.reduce((s, b) => s + b.sales, 0),
      peak: top > 0 ? bins.findIndex((b) => b.sales === top) : -1,
    };
  }, [orders, now, openHour, closeHour]);

  const ticks = Array.from({ length: Math.round(max / step) + 1 }, (_, i) => i * step);
  const thin = bins.length > 9;

  return (
    <section className="card relative overflow-hidden p-5 sm:p-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="flex items-center gap-2 text-sm font-bold"><FiTrendingUp className="text-ember-500" /> Sales by hour</p>
          <p className="mt-0.5 text-xs text-muted">Today, from orders sent to the kitchen</p>
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold leading-none">{money(total)}</p>
          <p className="mt-1 text-[11px] font-semibold uppercase tracking-wider text-faint">total so far</p>
        </div>
      </header>

      <div className="mt-6 flex h-56 gap-2" role="img" aria-label={`Sales by hour today, ${money(total)} total`}>
        {/* y axis */}
        <div className="relative w-10 shrink-0 text-[10px] tabular-nums text-faint">
          {ticks.map((v) => (
            <span key={v} className="absolute right-0 translate-y-1/2" style={{ bottom: `${(v / max) * 100}%` }}>
              {compactMoney(v)}
            </span>
          ))}
        </div>
        <div className="relative flex-1">
          {/* hairline grid */}
          {ticks.map((v) => (
            <span key={v} className="absolute inset-x-0 h-px" style={{ bottom: `${(v / max) * 100}%`, background: "var(--grid)" }} />
          ))}
          <div className="absolute inset-0 flex items-end">
            {bins.map((b, i) => {
              const pct = (b.sales / max) * 100;
              const on = active === i;
              return (
                <button
                  key={b.h}
                  type="button"
                  onPointerEnter={() => setActive(i)}
                  onPointerLeave={() => setActive((a) => (a === i ? null : a))}
                  onFocus={() => setActive(i)}
                  onBlur={() => setActive(null)}
                  aria-label={`${hourRange(b.h)}: ${money(b.sales)} from ${b.orders} orders`}
                  className="relative flex h-full flex-1 cursor-default items-end justify-center px-[1px] outline-none"
                >
                  {b.sales > 0 && (
                    <motion.span
                      initial={{ height: 0 }}
                      animate={{ height: `${pct}%` }}
                      transition={{ duration: 0.9, delay: 0.05 * i, ease }}
                      className="block w-full max-w-6 rounded-t-[4px] transition-colors"
                      style={{ background: on ? "var(--chart-hover)" : "var(--chart)" }}
                    />
                  )}
                  {/* the peak gets a direct label; the rest live in the tooltip and table */}
                  {i === peak && !on && (
                    <motion.span
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.9 }}
                      className="absolute whitespace-nowrap text-[11px] font-bold text-fg"
                      style={{ bottom: `calc(${pct}% + 6px)` }}
                    >
                      {compactMoney(b.sales)}
                    </motion.span>
                  )}
                  <AnimatePresence>
                    {on && (
                      <motion.span
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.15 }}
                        className="pointer-events-none absolute z-10 whitespace-nowrap rounded-xl bg-fg px-3 py-2 text-left text-bg shadow-xl"
                        style={{ bottom: `calc(${Math.max(pct, 8)}% + 10px)` }}
                      >
                        <span className="block text-sm font-bold">{money(b.sales)}</span>
                        <span className="block text-[11px] opacity-70">
                          {hourRange(b.h)} · {b.orders} {b.orders === 1 ? "order" : "orders"}
                        </span>
                      </motion.span>
                    )}
                  </AnimatePresence>
                </button>
              );
            })}
          </div>
          {total === 0 && (
            <div className="absolute inset-0 grid place-items-center">
              <p className="rounded-full bg-surface-2 px-3 py-1.5 text-xs font-semibold text-muted ring-1 ring-line">No sales yet today</p>
            </div>
          )}
        </div>
      </div>
      {/* x axis */}
      <div className="ml-12 mt-2 flex text-[10px] text-faint">
        {bins.map((b, i) => (
          <span key={b.h} className={`flex-1 text-center ${b.h === new Date(now).getHours() ? "font-bold text-fg" : ""}`}>
            {thin && i % 2 ? "" : hourLabel(b.h)}
          </span>
        ))}
      </div>
      <TableView head={["Hour", "Orders", "Sales"]} rows={bins.filter((b) => !b.future || b.sales).map((b) => [hourRange(b.h), b.orders, money(b.sales)])} />
    </section>
  );
}

/** Ranked bars: the dishes ordered most today */
export function TopDishes({ orders, limit = 5 }) {
  const [active, setActive] = useState(null);
  const rows = useMemo(() => {
    const map = new Map();
    for (const o of orders.filter(counts)) {
      for (const i of o.items) {
        const key = i.menuItemId || i.name;
        const r = map.get(key) || { key, name: i.name, item: i, qty: 0, revenue: 0 };
        r.qty += i.quantity;
        r.revenue += i.price * i.quantity;
        map.set(key, r);
      }
    }
    return [...map.values()].sort((a, b) => b.qty - a.qty || b.revenue - a.revenue).slice(0, limit);
  }, [orders, limit]);
  const max = Math.max(1, ...rows.map((r) => r.qty));

  return (
    <section className="card p-5 sm:p-6">
      <header>
        <p className="flex items-center gap-2 text-sm font-bold"><FiAward className="text-ember-500" /> Top dishes today</p>
        <p className="mt-0.5 text-xs text-muted">Plates ordered, all sizes together</p>
      </header>
      {rows.length ? (
        <>
          <ol className="mt-5 space-y-3.5">
            {rows.map((r, i) => (
              <li
                key={r.key}
                tabIndex={0}
                onPointerEnter={() => setActive(i)}
                onPointerLeave={() => setActive(null)}
                onFocus={() => setActive(i)}
                onBlur={() => setActive(null)}
                aria-label={`${r.name}: ${r.qty} plates, ${money(r.revenue)}`}
                className="relative flex items-center gap-3 rounded-xl outline-none"
              >
                <span className="w-4 shrink-0 text-center text-xs font-bold text-faint">{i + 1}</span>
                <DishImage item={r.item} className="h-10 w-10" rounded="rounded-xl" emojiSize="text-lg" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{r.name}</p>
                  <div className="mt-1.5 flex items-center gap-2">
                    <div className="h-2.5 flex-1">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${(r.qty / max) * 100}%` }}
                        transition={{ duration: 0.9, delay: 0.08 * i, ease }}
                        className="h-full rounded-r-[4px] transition-colors"
                        style={{ background: active === i ? "var(--chart-hover)" : "var(--chart)" }}
                      />
                    </div>
                    <span className="w-6 shrink-0 text-right text-xs font-bold">{r.qty}</span>
                  </div>
                </div>
                <AnimatePresence>
                  {active === i && (
                    <motion.span
                      initial={{ opacity: 0, x: 4 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.15 }}
                      className="pointer-events-none absolute -top-9 right-0 z-10 whitespace-nowrap rounded-xl bg-fg px-3 py-1.5 text-bg shadow-xl"
                    >
                      <span className="text-sm font-bold">{money(r.revenue)}</span>
                      <span className="ml-1.5 text-[11px] opacity-70">from {r.qty} plates</span>
                    </motion.span>
                  )}
                </AnimatePresence>
              </li>
            ))}
          </ol>
          <TableView head={["Dish", "Plates", "Sales"]} rows={rows.map((r) => [r.name, r.qty, money(r.revenue)])} />
        </>
      ) : (
        <div className="mt-6 grid h-48 place-items-center rounded-2xl border border-dashed border-line-strong text-center">
          <p className="px-6 text-sm text-muted">Your best sellers show up here after the first order.</p>
        </div>
      )}
    </section>
  );
}
