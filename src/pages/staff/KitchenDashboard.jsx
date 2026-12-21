import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FiCheck, FiAlertTriangle, FiZap, FiBell } from "react-icons/fi";
import { LuFlame, LuTriangleAlert, LuConciergeBell, LuCircleCheckBig, LuChefHat, LuPackage } from "react-icons/lu";
import { IconOrb, Steam } from "../../components/art";
import { useAuth } from "../../lib/auth";
import { api } from "../../lib/api";
import { useOrderFeed } from "../../lib/useOrderFeed";
import { useMenu, catLabel } from "../../lib/useMenu";
import { useNow, fmtCountdown, fmtTime } from "../../lib/time";
import { identity, timerState, SIZE_LABEL } from "../../lib/order";
import { PHOTOS } from "../../lib/image";
import { chime, unlockAudio } from "../../lib/sound";
import StaffShell, { StaffHero } from "../../components/StaffShell";
import { DishImage, Spinner, Switch, useToast, spring } from "../../components/ui";
import { DiffList } from "../../components/OrderBuilder";

const PHASE = {
  editable: {
    label: "On time",
    timer: "text-leaf-300",
    bar: "bg-gradient-to-r from-leaf-300 to-leaf-500",
    glow: "bg-leaf-500/25",
    chip: "bg-leaf-500/20 text-leaf-200 ring-leaf-400/30",
  },
  locked: {
    label: "Final minutes",
    timer: "text-amber-300",
    bar: "bg-gradient-to-r from-amber-300 to-amber-500",
    glow: "bg-amber-500/30",
    chip: "bg-amber-500/20 text-amber-200 ring-amber-400/30",
  },
  overdue: {
    label: "Overdue",
    timer: "text-red-400",
    bar: "bg-gradient-to-r from-red-400 to-red-600",
    glow: "bg-red-500/40",
    chip: "bg-red-500/25 text-red-200 ring-red-400/40",
  },
};

function Ticket({ order, t, busy, onReady, onAck }) {
  const ts = timerState(order, t);
  const ph = PHASE[ts.phase] || PHASE.editable;
  const updated = order.revision > order.kitchenSeenRevision;
  const elapsedMin = Math.floor(Math.max(0, ts.elapsed) / 60000);
  const qty = order.items.reduce((s, i) => s + i.quantity, 0);

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 30, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.85, y: -20, transition: { duration: 0.35 } }}
      transition={spring}
      className={`card flex flex-col overflow-hidden ${
        updated ? "animate-flash ring-2 ring-sky-400" : ts.phase === "overdue" ? "ring-2 ring-red-500/80" : ""
      }`}
    >
      {/* Dark header band: dish photo, steam and the countdown */}
      <header className="dark relative overflow-hidden bg-[#0b0a09] px-4 pb-4 pt-4 text-white">
        <DishImage item={order.items[0]} rounded="rounded-none" className="absolute inset-0 h-full w-full opacity-45" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0b0a09] via-[#0b0a09]/80 to-[#0b0a09]/30" />
        <div className={`pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full blur-3xl ${ph.glow} ${ts.phase === "overdue" ? "animate-pulse" : "animate-glow"}`} />
        <Steam density={3} blur={10} className="absolute right-0 top-0 h-full w-1/2" />

        <div className="relative flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-white/10 px-1.5 py-0.5 font-mono text-[11px] font-bold text-white/70 ring-1 ring-white/10">#{order.orderNumber}</span>
              <span className={`chip px-2 py-0.5 text-[10px] uppercase tracking-wider ring-1 ${ph.chip}`}>{ph.label}</span>
            </div>
            <h3 className="mt-2 truncate font-display text-2xl font-bold leading-tight tracking-tight">{identity(order)}</h3>
            <p className="mt-0.5 text-xs text-white/55">
              In at {fmtTime(order.approvedAt)} · {elapsedMin} min ago{order.createdByName ? ` · ${order.createdByName}` : ""}
            </p>
          </div>
          <div className="glass shrink-0 rounded-2xl px-3 py-2 text-right">
            <p className={`font-mono text-3xl font-bold leading-none tabular-nums ${ph.timer}`}>{fmtCountdown(ts.remaining)}</p>
            <p className="mt-1 text-[10px] font-bold uppercase tracking-wider text-white/50">{qty} items</p>
          </div>
        </div>
      </header>
      <div className="h-1.5 bg-surface-3">
        <div className={`h-full ${ph.bar}`} style={{ width: `${Math.max(4, ts.progress * 100)}%`, transition: "width 1s linear" }} />
      </div>

      <AnimatePresence>
        {updated && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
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

      <ul className="flex-1 divide-y divide-line px-4 py-1">
        {order.items.map((i, k) => (
          <li key={k} className="flex items-center gap-3 py-2.5">
            <span className="grid h-10 min-w-10 place-items-center rounded-xl bg-gradient-to-br from-saffron via-ember-500 to-chilli font-mono text-lg font-bold text-white shadow-[0_6px_14px_-6px_rgb(232_93_12/0.8)]">
              {i.quantity}
            </span>
            <DishImage item={i} className="h-10 w-10" emojiSize="text-lg" rounded="rounded-xl" />
            <div className="min-w-0 flex-1">
              <p className="text-[17px] font-bold leading-tight">
                {i.name}
                {i.size !== "single" && (
                  <span
                    className={`ml-2 rounded-md px-1.5 py-0.5 align-middle text-[11px] font-extrabold uppercase ${
                      i.size === "full" ? "bg-fg text-bg" : "bg-surface-3 text-fg ring-1 ring-line-strong"
                    }`}
                  >
                    {SIZE_LABEL[i.size]}
                  </span>
                )}
              </p>
              {i.note && <p className="mt-0.5 text-sm font-semibold italic text-amber-600 dark:text-amber-300">→ {i.note}</p>}
            </div>
          </li>
        ))}
      </ul>
      {order.notes && (
        <p className="mx-4 mb-3 flex gap-2 rounded-xl bg-amber-400/12 px-3 py-2 text-sm font-semibold text-amber-800 ring-1 ring-amber-400/25 dark:text-amber-200">
          <FiAlertTriangle className="mt-0.5 shrink-0" /> {order.notes}
        </p>
      )}
      <motion.button
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.97 }}
        onClick={onReady}
        disabled={busy}
        className="group relative m-3 mt-auto flex items-center justify-center gap-2 overflow-hidden rounded-2xl bg-gradient-to-br from-leaf-400 via-leaf-500 to-leaf-700 py-4 text-base font-extrabold text-white shadow-[0_14px_28px_-14px_rgb(91_150_29/0.9),inset_0_1px_0_rgb(255_255_255/0.25)] transition disabled:opacity-50"
      >
        <span className="absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 bg-white/25 blur-md transition-all duration-700 group-hover:left-[120%]" />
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
    <div className="space-y-7">
      <p className="text-sm text-muted">Sold-out dishes can't be added by waiters or customers until you switch them back on.</p>
      {groups.map(([cat, list]) => (
        <section key={cat}>
          <h3 className="label">{catLabel(cat)}</h3>
          <div className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
            {list.map((m) => (
              <motion.div layout key={m._id} className={`card flex items-center gap-3 p-2.5 pr-4 transition ${m.isAvailable ? "" : "opacity-70"}`}>
                <DishImage item={m} className={`h-14 w-14 ${m.isAvailable ? "" : "grayscale"}`} emojiSize="text-xl" rounded="rounded-2xl" />
                <div className="min-w-0 flex-1">
                  <p className={`truncate font-bold ${m.isAvailable ? "" : "text-faint line-through"}`}>{m.name}</p>
                  <p className={`text-xs font-semibold ${m.isAvailable ? "text-leaf-600 dark:text-leaf-400" : "text-red-500"}`}>{m.isAvailable ? "In stock" : "Sold out"}</p>
                </div>
                <Switch checked={m.isAvailable} onChange={() => toggle(m)} label={`${m.name} in stock`} />
              </motion.div>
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
        .sort((a, b) => new Date(b.readyAt) - new Date(a.readyAt)),
    [orders],
  );
  const overdue = queue.filter((o) => timerState(o, t).phase === "overdue").length;
  const awaiting = done.filter((o) => o.status === "ready").length;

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
    <div className="glass flex w-full gap-1 rounded-2xl p-1 sm:w-64">
      {[["tickets", `Tickets${queue.length ? ` · ${queue.length}` : ""}`], ["stock", "Stock"]].map(([k, l]) => (
        <button key={k} onClick={() => setView(k)} className={`relative flex-1 rounded-xl px-3 py-2 text-sm font-bold transition ${view === k ? "text-white" : "text-white/60 hover:text-white"}`}>
          {view === k && (
            <motion.span
              layoutId="kds-tab"
              transition={spring}
              className="absolute inset-0 rounded-xl bg-gradient-to-br from-saffron via-ember-500 to-chilli shadow-[0_6px_16px_-6px_rgb(232_93_12/0.9)]"
            />
          )}
          <span className="relative">{l}</span>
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
            className="block w-full overflow-hidden bg-gradient-to-r from-saffron to-ember-500 text-center text-sm font-extrabold text-ink"
          >
            <span className="flex items-center justify-center gap-2 py-2"><FiBell /> Tap to turn on sound alerts for new orders</span>
          </motion.button>
        )}
      </AnimatePresence>

      <div className="mx-auto max-w-[1600px] p-3 sm:p-5">
        <StaffHero
          photo={PHOTOS.paneer.src}
          eyebrow="Kitchen display"
          title={
            <span className="flex items-center gap-3">
              <LuChefHat className="text-saffron" /> The <span className="text-gradient">pass</span>
            </span>
          }
          action={viewTabs}
          stats={[
            { label: "Cooking now", value: queue.length, icon: LuFlame, tone: "bg-gradient-to-br from-saffron to-chilli text-white" },
            { label: "Overdue", value: overdue, icon: LuTriangleAlert, tone: overdue ? "bg-red-500 text-white" : "bg-white/10 text-white/60", alert: overdue > 0 },
            { label: "Awaiting pickup", value: awaiting, icon: LuConciergeBell, tone: "bg-leaf-500/20 text-leaf-300" },
            { label: "Completed today", value: done.length, icon: LuCircleCheckBig, tone: "bg-white/10 text-saffron" },
          ]}
        />

        <div className="mt-6">
          {view === "stock" ? (
            <StockPanel />
          ) : loading ? (
            <div className="flex justify-center py-24 text-ember-500"><Spinner /></div>
          ) : (
            <>
              {queue.length ? (
                <motion.div layout className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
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
                <div className="card flex flex-col items-center border-2 border-dashed border-line-strong bg-transparent py-20 text-center shadow-none">
                  <IconOrb icon={LuFlame} size={76} />
                  <p className="mt-5 font-display text-2xl font-bold">Grill's clear</p>
                  <p className="mt-1 text-sm text-muted">Approved orders appear here instantly, with a sound if it's on.</p>
                </div>
              )}

              {done.length > 0 && (
                <section className="mt-10">
                  <h2 className="label flex items-center gap-2"><LuPackage /> Recently completed</h2>
                  <div className="no-scrollbar flex gap-3 overflow-x-auto pb-2">
                    {done.slice(0, 12).map((o) => (
                      <motion.div layout key={o._id} className="card flex w-64 shrink-0 items-center gap-3 p-3">
                        <DishImage item={o.items[0]} className="h-12 w-12" emojiSize="text-lg" rounded="rounded-xl" />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="font-mono font-bold text-faint">#{o.orderNumber}</span>
                            <span className={o.status === "ready" ? "font-bold text-leaf-600 dark:text-leaf-400" : "text-faint"}>
                              {o.status === "ready" ? "Awaiting pickup" : "Served"}
                            </span>
                          </div>
                          <p className="truncate font-bold">{identity(o)}</p>
                          <p className="text-xs text-muted">Done {fmtTime(o.readyAt)}</p>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </section>
              )}
            </>
          )}
        </div>
      </div>
    </StaffShell>
  );
}
