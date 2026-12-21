import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FiCheck, FiAlertTriangle, FiZap, FiBell } from "react-icons/fi";
import { LuFlame } from "react-icons/lu";
import { IconOrb } from "../../components/art";
import { useAuth } from "../../lib/auth";
import { api } from "../../lib/api";
import { useOrderFeed } from "../../lib/useOrderFeed";
import { useMenu, catLabel } from "../../lib/useMenu";
import { useNow, fmtCountdown, fmtTime } from "../../lib/time";
import { identity, timerState, SIZE_LABEL } from "../../lib/order";
import { chime, unlockAudio } from "../../lib/sound";
import StaffShell from "../../components/StaffShell";
import { DishImage, Spinner, Switch, useToast, spring } from "../../components/ui";
import { DiffList } from "../../components/OrderBuilder";

const PHASE_STYLE = {
  editable: { bar: "bg-leaf-500", text: "text-leaf-600 dark:text-leaf-400", label: "On time" },
  locked: { bar: "bg-amber-500", text: "text-amber-600 dark:text-amber-400", label: "Final minutes · locked" },
  overdue: { bar: "bg-red-500", text: "text-red-600 dark:text-red-400", label: "Overdue" },
};

function Ticket({ order, t, busy, onReady, onAck }) {
  const ts = timerState(order, t);
  const style = PHASE_STYLE[ts.phase] || PHASE_STYLE.editable;
  const updated = order.revision > order.kitchenSeenRevision;
  const elapsedMin = Math.floor(Math.max(0, ts.elapsed) / 60000);

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 30, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.85, y: -20, transition: { duration: 0.3 } }}
      transition={spring}
      className={`card flex flex-col overflow-hidden ${
        updated ? "animate-flash ring-2 ring-sky-400" : ts.phase === "overdue" ? "ring-2 ring-red-500" : ""
      }`}
    >
      <div className="h-1.5 bg-surface-3">
        <div className={`h-full ${style.bar}`} style={{ width: `${Math.max(4, ts.progress * 100)}%`, transition: "width 1s linear" }} />
      </div>
      <header className="flex items-start justify-between gap-3 border-b border-dashed border-line-strong px-4 pb-3 pt-3">
        <div className="min-w-0">
          <p className="font-mono text-sm font-bold text-faint">#{order.orderNumber}</p>
          <h3 className="truncate font-display text-2xl font-bold leading-tight">{identity(order)}</h3>
          <p className="text-xs text-muted">
            In at {fmtTime(order.approvedAt)} · {elapsedMin} min ago{order.createdByName ? ` · ${order.createdByName}` : ""}
          </p>
        </div>
        <div className="text-right">
          <p className={`font-mono text-3xl font-bold leading-none tabular-nums ${style.text}`}>{fmtCountdown(ts.remaining)}</p>
          <p className={`mt-1 text-[10px] font-bold uppercase tracking-wider ${style.text}`}>{style.label}</p>
        </div>
      </header>

      <AnimatePresence>
        {updated && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="mx-3 mt-3 rounded-2xl bg-sky-500/12 p-3 ring-1 ring-sky-500/40">
              <div className="mb-2 flex items-center justify-between gap-2">
                <p className="flex items-center gap-1.5 text-sm font-extrabold uppercase tracking-wide text-sky-600 dark:text-sky-300">
                  <FiZap /> Order updated
                </p>
                <button onClick={onAck} disabled={busy} className="rounded-lg bg-sky-500 px-3 py-1 text-xs font-extrabold text-white transition hover:bg-sky-600">
                  Got it
                </button>
              </div>
              <DiffList lines={order.lastChange?.lines} />
              {order.lastChange?.notesChanged && <p className="mt-1 text-xs font-semibold text-sky-600 dark:text-sky-300">Kitchen notes changed</p>}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <ul className="flex-1 space-y-2.5 px-4 py-3">
        {order.items.map((i, k) => (
          <li key={k} className="flex items-center gap-3">
            <span className="grid h-9 min-w-10 place-items-center rounded-xl bg-fg font-mono text-lg font-bold text-bg">{i.quantity}</span>
            <DishImage item={i} className="h-9 w-9" emojiSize="text-lg" rounded="rounded-lg" />
            <div className="min-w-0">
              <p className="text-[17px] font-bold leading-tight">
                {i.name}
                {i.size !== "single" && (
                  <span className={`ml-2 rounded px-1.5 py-0.5 align-middle text-[11px] font-extrabold uppercase ${i.size === "full" ? "bg-ember-500 text-white" : "bg-surface-3 text-fg"}`}>
                    {SIZE_LABEL[i.size]}
                  </span>
                )}
              </p>
              {i.note && <p className="text-sm font-semibold italic text-amber-600 dark:text-amber-300">→ {i.note}</p>}
            </div>
          </li>
        ))}
      </ul>
      {order.notes && (
        <p className="mx-4 mb-3 flex gap-2 rounded-xl bg-amber-400/15 px-3 py-2 text-sm font-semibold text-amber-800 dark:text-amber-200">
          <FiAlertTriangle className="mt-0.5 shrink-0" /> {order.notes}
        </p>
      )}
      <motion.button
        whileTap={{ scale: 0.97 }}
        onClick={onReady}
        disabled={busy}
        className="m-3 mt-auto flex items-center justify-center gap-2 rounded-2xl bg-leaf-600 py-4 text-base font-extrabold text-white shadow-[0_12px_24px_-12px_rgb(24_138_57/0.8)] transition hover:bg-leaf-500 disabled:opacity-50"
      >
        {busy ? <Spinner /> : <><FiCheck size={20} /> Order completed</>}
      </motion.button>
    </motion.article>
  );
}

function StockPanel() {
  const { token } = useAuth();
  const toast = useToast();
  const { items, setItems } = useMenu();
  const groups = useMemo(() => {
    const g = new Map();
    items.forEach((m) => g.set(m.category, [...(g.get(m.category) || []), m]));
    return [...g.entries()];
  }, [items]);

  const toggle = async (m) => {
    try {
      const updated = await api(`/menu/${m._id}/availability`, { method: "PATCH", body: { isAvailable: !m.isAvailable }, token });
      setItems((prev) => prev.map((x) => (x._id === updated._id ? updated : x)));
      toast(`${m.name} ${updated.isAvailable ? "back in stock" : "marked sold out"}`, updated.isAvailable ? "success" : "info");
    } catch (e) {
      toast(e.message, "error");
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-4">
      <p className="text-sm text-muted">Sold-out dishes can't be added by waiters or customers until you switch them back on.</p>
      {groups.map(([cat, list]) => (
        <section key={cat}>
          <h3 className="label">{catLabel(cat)}</h3>
          <div className="grid gap-2 sm:grid-cols-2">
            {list.map((m) => (
              <div key={m._id} className="card flex items-center gap-3 px-3 py-2.5">
                <DishImage item={m} className="h-11 w-11" emojiSize="text-xl" rounded="rounded-xl" />
                <span className={`flex-1 font-semibold ${m.isAvailable ? "" : "text-faint line-through"}`}>{m.name}</span>
                <Switch checked={m.isAvailable} onChange={() => toggle(m)} label={`${m.name} in stock`} />
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

export default function KitchenDashboard() {
  const { token } = useAuth();
  const toast = useToast();
  const t = useNow(1000);
  const [view, setView] = useState("tickets");
  const [busyId, setBusyId] = useState(null);
  const [sound, setSound] = useState(() => localStorage.getItem("hb_sound_kitchen") === "1");

  const { orders, loading, connected, upsert } = useOrderFeed(token, {
    onEvent: (event, order) => {
      if (event === "new_in_kitchen") {
        toast(`New order #${order.orderNumber} · ${identity(order)}`, "info");
        if (sound) chime("new");
      } else if (["edit_approved", "updated"].includes(event) && order.revision > order.kitchenSeenRevision) {
        toast(`Order #${order.orderNumber} was UPDATED`, "info");
        if (sound) chime("update");
      } else if (event === "cancelled") {
        toast(`Order #${order.orderNumber} was cancelled`, "error");
        if (sound) chime("alert");
      }
    },
  });

  const queue = useMemo(
    () => orders.filter((o) => o.status === "in_kitchen").sort((a, b) => new Date(a.dueAt) - new Date(b.dueAt)),
    [orders],
  );
  const done = useMemo(
    () =>
      orders
        .filter((o) => o.status === "ready" || o.status === "served")
        .sort((a, b) => new Date(b.readyAt) - new Date(a.readyAt))
        .slice(0, 12),
    [orders],
  );
  const overdue = queue.filter((o) => timerState(o, t).phase === "overdue").length;

  const call = async (order, path, msg) => {
    setBusyId(order._id);
    try {
      const o = await api(`/orders/${order._id}/${path}`, { method: "POST", body: {}, token });
      upsert(o);
      if (msg) toast(msg, "success");
    } catch (e) {
      toast(e.message, "error");
    } finally {
      setBusyId(null);
    }
  };

  const enableSound = () => {
    unlockAudio();
    const v = !sound;
    setSound(v);
    localStorage.setItem("hb_sound_kitchen", v ? "1" : "0");
    if (v) chime("new");
  };

  const viewTabs = (
    <div className="flex gap-1 rounded-xl bg-surface-2 p-1 ring-1 ring-line">
      {[["tickets", `Tickets${queue.length ? ` · ${queue.length}` : ""}`], ["stock", "Stock"]].map(([k, l]) => (
        <button key={k} onClick={() => setView(k)} className={`relative flex-1 rounded-lg px-3 py-1.5 text-sm font-bold ${view === k ? "text-white" : "text-muted"}`}>
          {view === k && <motion.span layoutId="kds-tab" transition={spring} className="absolute inset-0 rounded-lg bg-fg" />}
          <span className={`relative ${view === k ? "text-bg" : ""}`}>{l}</span>
        </button>
      ))}
    </div>
  );

  return (
    <StaffShell connected={connected} sound={sound} onToggleSound={enableSound}>
      <AnimatePresence>
        {!sound && (
          <motion.button
            initial={{ height: 0 }}
            animate={{ height: "auto" }}
            exit={{ height: 0 }}
            onClick={enableSound}
            className="block w-full overflow-hidden bg-amber-400 text-center text-sm font-extrabold text-ink"
          >
            <span className="flex items-center justify-center gap-2 py-2"><FiBell /> Tap to turn on sound alerts for new orders</span>
          </motion.button>
        )}
      </AnimatePresence>

      <div className="mx-auto max-w-[1600px] p-3 sm:p-5">
        <div className="mb-5 flex flex-wrap items-center gap-3">
          <h1 className="font-display text-3xl font-bold">Kitchen</h1>
          <span className="chip bg-ember-500/12 text-ember-700 ring-1 ring-ember-500/30 dark:text-ember-300">{queue.length} cooking</span>
          {overdue > 0 && <span className="chip animate-pulse bg-red-500 text-white">{overdue} overdue</span>}
          <span className="chip bg-leaf-500/12 text-leaf-700 ring-1 ring-leaf-500/30 dark:text-leaf-300">
            {done.filter((o) => o.status === "ready").length} awaiting pickup
          </span>
          <div className="ml-auto w-full sm:w-56">{viewTabs}</div>
        </div>

        {view === "stock" ? (
          <StockPanel />
        ) : loading ? (
          <div className="flex justify-center py-24 text-ember-500"><Spinner /></div>
        ) : (
          <>
            {queue.length ? (
              <motion.div layout className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                <AnimatePresence mode="popLayout">
                  {queue.map((o) => (
                    <Ticket
                      key={o._id}
                      order={o}
                      t={t}
                      busy={busyId === o._id}
                      onReady={() => call(o, "ready", `#${o.orderNumber} completed: waiter & customer notified`)}
                      onAck={() => call(o, "ack")}
                    />
                  ))}
                </AnimatePresence>
              </motion.div>
            ) : (
              <div className="flex flex-col items-center rounded-[2rem] border-2 border-dashed border-line-strong py-24 text-center">
                <IconOrb icon={LuFlame} size={72} />
                <p className="mt-4 font-display text-2xl font-bold">Grill's clear</p>
                <p className="mt-1 text-sm text-muted">Approved orders appear here instantly.</p>
              </div>
            )}

            {done.length > 0 && (
              <section className="mt-10">
                <h2 className="label">Recently completed</h2>
                <div className="no-scrollbar flex gap-3 overflow-x-auto pb-2">
                  {done.map((o) => (
                    <motion.div layout key={o._id} className="w-56 shrink-0 rounded-2xl bg-surface p-3 ring-1 ring-line">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-mono font-bold text-faint">#{o.orderNumber}</span>
                        <span className={o.status === "ready" ? "font-bold text-leaf-600 dark:text-leaf-400" : "text-faint"}>
                          {o.status === "ready" ? "Awaiting pickup" : "Served"}
                        </span>
                      </div>
                      <p className="mt-1 truncate font-bold">{identity(o)}</p>
                      <p className="text-xs text-muted">Done {fmtTime(o.readyAt)}</p>
                    </motion.div>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </div>
    </StaffShell>
  );
}
