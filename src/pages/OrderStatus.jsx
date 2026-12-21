import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { FiEdit2, FiLock, FiBell, FiBellOff, FiClock, FiCheck, FiArrowLeft, FiRotateCcw } from "react-icons/fi";
import { api } from "../lib/api";
import { getSocket } from "../lib/socket";
import { syncServerTime, useNow, fmtCountdown, fmtTime } from "../lib/time";
import { timerState, identity, money, itemLabel, toCart, cartPayload, diffLines } from "../lib/order";
import { useMenu } from "../lib/useMenu";
import { chime, unlockAudio } from "../lib/sound";
import { motion } from "framer-motion";
import { DishImage, Logo, Modal, Spinner, ThemeToggle, TimerRing, VegMark, useToast } from "../components/ui";
import { MenuPicker, CartLines, DiffList, cartTotal } from "../components/OrderBuilder";
import { Confetti, Embers, IconOrb, Steam } from "../components/art";
import { PHOTOS } from "../lib/image";
import { LuScanSearch, LuCircleX, LuHeartHandshake, LuConciergeBell, LuNotebookPen, LuFlame } from "react-icons/lu";

const STAGES = [
  { key: "draft", label: "Order taken" },
  { key: "in_kitchen", label: "Cooking" },
  { key: "ready", label: "Ready" },
  { key: "served", label: "Served" },
];

function Stages({ status }) {
  const idx = STAGES.findIndex((s) => s.key === status);
  return (
    <ol className="flex items-center">
      {STAGES.map((s, i) => {
        const done = i <= idx;
        return (
          <li key={s.key} className="flex flex-1 items-center last:flex-none">
            <div className="flex flex-col items-center gap-1.5">
              <span
                className={`grid h-8 w-8 place-items-center rounded-full text-xs font-extrabold transition ${
                  done ? "bg-ember-500 text-white" : "bg-surface-3 text-muted"
                } ${i === idx ? "ring-4 ring-ember-500/20" : ""}`}
              >
                {i < idx ? <FiCheck /> : i + 1}
              </span>
              <span className={`whitespace-nowrap text-[11px] font-bold ${done ? "text-fg" : "text-faint"}`}>{s.label}</span>
            </div>
            {i < STAGES.length - 1 && <span className={`mx-1 mb-5 h-1 flex-1 rounded-full ${i < idx ? "bg-ember-500" : "bg-surface-3"}`} />}
          </li>
        );
      })}
    </ol>
  );
}

export default function OrderStatus() {
  const { code } = useParams();
  const toast = useToast();
  const t = useNow(1000);
  const { items: menu } = useMenu();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(false);
  const [cart, setCart] = useState([]);
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);
  const [sound, setSound] = useState(false);
  const soundRef = useRef(sound);
  soundRef.current = sound;

  const load = useCallback(async () => {
    try {
      setOrder(await api(`/track/${code}`));
    } catch (e) {
      setError(e.message);
    }
  }, [code]);

  useEffect(() => {
    load();
    const s = getSocket();
    const join = () => {
      s.emit("track:join", code);
      load();
    };
    const onUpsert = ({ order: o, serverNow, event }) => {
      if (serverNow) syncServerTime(serverNow);
      setOrder(o);
      const msgs = {
        new_in_kitchen: ["Your order is in the kitchen!", "success"],
        edit_approved: ["Your change was approved and sent to the kitchen", "success"],
        edit_rejected: ["Your waiter couldn't accept that change", "error"],
        edit_expired: ["Your change request expired: the order is locked now", "error"],
        updated: ["Your order was updated by the waiter", "info"],
        cancelled: ["This order was cancelled", "error"],
      };
      if (msgs[event]) toast(...msgs[event]);
      if (event === "ready") {
        if (soundRef.current) chime("ready");
        else if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
      }
    };
    if (s.connected) join();
    s.on("connect", join);
    s.on("order:upsert", onUpsert);
    return () => {
      s.off("connect", join);
      s.off("order:upsert", onUpsert);
      s.emit("track:leave", code);
    };
  }, [code, load, toast]);

  useEffect(() => {
    if (!order) return;
    document.title = order.status === "ready" ? "Ready to eat! · Healthy Bites" : `Order #${order.orderNumber} · Healthy Bites`;
    return () => {
      document.title = "Dhanvi's Eat Healthy Bites";
    };
  }, [order]);

  if (error) {
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <IconOrb icon={LuScanSearch} tone="slate" size={72} className="mx-auto" />
        <p className="mt-4 font-display text-2xl font-bold">{error}</p>
        <Link to="/track" className="btn-primary mt-6">Try another code</Link>
      </div>
    );
  }
  if (!order) {
    return (
      <div className="grid min-h-dvh place-items-center text-ember-500">
        <Spinner />
      </div>
    );
  }

  const ts = timerState(order, t);
  const isReady = order.status === "ready";
  const canRequest = ts.canEdit && !order.pendingEdit;

  const openEditor = () => {
    setCart(toCart(order.items));
    setNotes(order.notes || "");
    setEditing(true);
  };

  const submitEdit = async () => {
    setBusy(true);
    try {
      const o = await api(`/track/${code}/edit`, { method: "POST", body: { items: cartPayload(cart), notes } });
      setOrder(o);
      setEditing(false);
      toast("Change sent to your waiter for approval", "success");
    } catch (e) {
      toast(e.message, "error");
    } finally {
      setBusy(false);
    }
  };

  const withdraw = async () => {
    try {
      setOrder(await api(`/track/${code}/edit`, { method: "DELETE" }));
      toast("Change request withdrawn");
    } catch (e) {
      toast(e.message, "error");
    }
  };

  const previewLines = editing ? diffLines(order.items, cart) : [];

  return (
    <div className="min-h-dvh bg-bg pb-16">
      <header className="mx-auto flex max-w-xl items-center justify-between px-4 py-4">
        <Link to="/"><Logo /></Link>
        <div className="flex items-center gap-2">
        <ThemeToggle />
        <button
          onClick={() => {
            unlockAudio();
            setSound((s) => !s);
            if (!sound) chime("new");
          }}
          className={`btn ${sound ? "bg-leaf-500/12 text-leaf-700 dark:text-leaf-300 ring-1 ring-leaf-500/30" : "btn-ghost"}`}
        >
          {sound ? <FiBell /> : <FiBellOff />} <span className="hidden sm:inline">{sound ? "Alerts on" : "Sound alerts"}</span>
        </button>
        </div>
      </header>

      <main className="mx-auto max-w-xl space-y-4 px-4">
        {/* STATUS HERO */}
        {isReady ? (
          <motion.section initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 260, damping: 16 }} className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-leaf-500 to-leaf-700 p-7 text-center text-white shadow-[0_24px_50px_-20px_rgb(91_150_29/0.8)]">
            <div className="absolute inset-0 grain opacity-30" />
            <Confetti />
            <motion.div
              initial={{ scale: 0, rotate: -30 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 220, damping: 12, delay: 0.15 }}
              className="relative mx-auto grid h-24 w-24 place-items-center"
            >
              <span className="absolute inset-0 animate-ping rounded-full bg-white/25 [animation-duration:2.2s]" />
              <span className="relative grid h-24 w-24 place-items-center rounded-full bg-white text-leaf-600 shadow-[0_18px_40px_-12px_rgb(0_0_0/0.45)]">
                <LuConciergeBell size={44} strokeWidth={1.75} />
              </span>
            </motion.div>
            <h1 className="relative mt-3 font-display text-4xl font-extrabold">Ready to eat!</h1>
            <p className="relative mt-2 text-white/85">
              Your order is coming to {order.tableNumber ? `table ${order.tableNumber}` : "you"} now. Enjoy your meal!
            </p>
            <p className="relative mt-3 text-xs text-white/70">Completed at {fmtTime(order.readyAt)}</p>
          </motion.section>
        ) : order.status === "cancelled" ? (
          <section className="card p-7 text-center">
            <IconOrb icon={LuCircleX} tone="slate" size={68} float={false} className="mx-auto" />
            <h1 className="mt-3 font-display text-3xl font-bold">Order cancelled</h1>
            <p className="mt-2 text-muted">Please talk to your waiter if this is unexpected.</p>
          </section>
        ) : order.status === "served" ? (
          <section className="card p-7 text-center">
            <IconOrb icon={LuHeartHandshake} tone="leaf" size={68} className="mx-auto" />
            <h1 className="mt-3 font-display text-3xl font-bold">Enjoy your meal!</h1>
            <p className="mt-2 text-muted">Served at {fmtTime(order.servedAt)}. Thanks for dining with us.</p>
          </section>
        ) : (
          <section className="dark relative overflow-hidden rounded-[2rem] bg-[#0b0a09] p-6 text-white shadow-2xl ring-1 ring-white/10">
            <img src={PHOTOS.platter.sm} alt="" className="absolute inset-y-0 right-0 h-full w-3/4 animate-ken object-cover opacity-55" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0b0a09] via-[#0b0a09]/85 to-[#0b0a09]/30" />
            <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 animate-glow rounded-full bg-ember-500/30 blur-3xl" />
            {order.status === "in_kitchen" && (
              <>
                <Steam className="absolute right-0 top-0 h-[85%] w-2/3" blur={16} />
                <Embers className="absolute inset-y-0 right-0 w-1/2" count={10} />
              </>
            )}
            <div className="relative flex items-center justify-between font-mono text-xs text-white/50">
              <span>ORDER #{order.orderNumber}</span>
              <span>{identity(order).toUpperCase()}</span>
            </div>
            <div className="relative mt-5 flex items-center gap-5">
              <TimerRing size={120} stroke={10} phase={ts.phase} progress={ts.progress} lockProgress={ts.lockProgress}>
                {order.status === "draft" ? (
                  <LuNotebookPen size={34} strokeWidth={1.75} className="text-white/80" />
                ) : (
                  <div>
                    <p className={`font-mono text-2xl font-bold ${ts.phase === "overdue" ? "text-red-400" : ""}`}>
                      {fmtCountdown(Math.max(0, ts.remaining))}
                    </p>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-white/50">left</p>
                  </div>
                )}
              </TimerRing>
              <div className="min-w-0">
                {order.status === "draft" ? (
                  <>
                    <p className="font-display text-2xl font-bold">Order taken</p>
                    <p className="mt-1 text-sm text-white/65">Your waiter will confirm it and send it to the kitchen shortly.</p>
                  </>
                ) : (
                  <>
                    <p className="font-display text-2xl font-bold">
                      {ts.phase === "overdue" ? "Almost there…" : <span className="inline-flex items-center gap-2">On the tandoor <LuFlame className="text-ember-400" /></span>}
                    </p>
                    <p className="mt-1 text-sm text-white/65">
                      {ts.phase === "editable" && <>You can change your order for <b className="text-leaf-500">{fmtCountdown(ts.untilLock)}</b> more.</>}
                      {ts.phase === "locked" && <>Final minutes: your order is locked and being plated.</>}
                      {ts.phase === "overdue" && <>Taking a little longer than usual. Thanks for your patience!</>}
                    </p>
                  </>
                )}
              </div>
            </div>
          </section>
        )}

        <section className="card p-5">
          <Stages status={order.status === "cancelled" ? "draft" : order.status} />
        </section>

        {/* PENDING EDIT */}
        {order.pendingEdit && (
          <section className="rounded-2xl bg-sky-500/10 p-5 ring-1 ring-sky-500/30">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="flex items-center gap-2 font-bold text-sky-800 dark:text-sky-200">
                  <Spinner className="h-4 w-4 text-sky-600" /> Waiting for your waiter to approve
                </p>
                <p className="mt-1 text-xs text-sky-600 dark:text-sky-300/80 dark:text-sky-200/70">
                  The kitchen keeps cooking your original order until your waiter approves this change.
                </p>
              </div>
              <button onClick={withdraw} className="btn shrink-0 bg-surface px-3 py-1.5 text-xs text-sky-600 dark:text-sky-300 ring-1 ring-sky-500/30">
                <FiRotateCcw /> Undo
              </button>
            </div>
            <div className="mt-3">
              <DiffList lines={diffLines(order.items, order.pendingEdit.items)} />
              {order.pendingEdit.notes !== order.notes && (
                <p className="mt-2 text-xs text-sky-800 dark:text-sky-200">Note: "{order.pendingEdit.notes || "(removed)"}"</p>
              )}
            </div>
          </section>
        )}

        {/* ITEMS */}
        <section className="card overflow-hidden">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <h2 className="font-display text-lg font-bold">Your order</h2>
            {["draft", "in_kitchen"].includes(order.status) &&
              (canRequest ? (
                <button onClick={openEditor} className="btn-primary px-3.5 py-2">
                  <FiEdit2 /> Edit order
                </button>
              ) : ts.phase === "locked" || ts.phase === "overdue" ? (
                <span className="chip bg-amber-400/15 text-amber-700 dark:text-amber-300 ring-1 ring-amber-400/30">
                  <FiLock /> Locked
                </span>
              ) : null)}
          </div>
          <ul className="divide-y divide-line px-5">
            {order.items.map((i, k) => (
              <li key={k} className="flex items-center gap-3 py-3">
                <DishImage item={i} className="h-12 w-12" emojiSize="text-2xl" rounded="rounded-xl" />
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-1.5 text-sm font-bold">
                    <VegMark size={10} /> {itemLabel(i)}
                  </p>
                  {i.note && <p className="text-xs italic text-ember-700 dark:text-ember-300">"{i.note}"</p>}
                </div>
                <span className="text-sm font-semibold text-muted">× {i.quantity}</span>
                <span className="w-16 text-right text-sm font-bold">{money(i.price * i.quantity)}</span>
              </li>
            ))}
          </ul>
          {order.notes && <p className="mx-5 mb-3 rounded-xl bg-amber-400/15 px-3 py-2 text-sm text-amber-800 dark:text-amber-200"><LuNotebookPen className="mr-1.5 inline -mt-0.5" />{order.notes}</p>}
          <div className="flex items-center justify-between bg-surface-2 px-5 py-4">
            <span className="font-bold">Total</span>
            <span className="font-display text-xl font-extrabold text-ember-600 dark:text-ember-400">{money(order.totalAmount)}</span>
          </div>
        </section>

        {/* ACTIVITY */}
        <section className="card p-5">
          <h2 className="mb-3 flex items-center gap-2 font-display text-lg font-bold"><FiClock /> Activity</h2>
          <ol className="space-y-3 border-l-2 border-line pl-4">
            {[...order.history].reverse().map((h, i) => (
              <li key={i} className="relative text-sm">
                <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-ember-400 ring-4 ring-surface" />
                <p className="font-semibold">{h.message}</p>
                <p className="text-xs text-faint">{fmtTime(h.at)}</p>
              </li>
            ))}
          </ol>
        </section>

        <p className="pt-2 text-center text-xs text-faint">
          Code <span className="font-mono font-bold text-muted">{order.code}</span> · keep this page open for live updates
        </p>
        <div className="text-center">
          <Link to="/menu" className="inline-flex items-center gap-1 text-sm font-bold text-ember-600 dark:text-ember-400"><FiArrowLeft /> Browse menu</Link>
        </div>
      </main>

      {/* EDIT MODAL */}
      <Modal
        open={editing}
        onClose={() => setEditing(false)}
        wide
        title="Edit your order"
        subtitle={
          ts.phase === "editable"
            ? `Your waiter approves changes before they reach the kitchen · ${fmtCountdown(ts.untilLock)} left to edit`
            : "Your waiter approves changes before they reach the kitchen"
        }
        footer={
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-sm">
              <span className="text-muted">New total </span>
              <b className="text-lg text-ember-600 dark:text-ember-400">{money(cartTotal(cart))}</b>
              {previewLines.length > 0 && <span className="ml-2 text-xs text-muted">({previewLines.length} change{previewLines.length > 1 ? "s" : ""})</span>}
            </div>
            <div className="flex gap-2">
              <button className="btn-ghost flex-1 sm:flex-none" onClick={() => setEditing(false)}>Cancel</button>
              <button
                className="btn-primary flex-1 sm:flex-none"
                disabled={busy || !cart.length || (!previewLines.length && notes === (order.notes || "")) || !ts.canEdit}
                onClick={submitEdit}
              >
                {busy ? <Spinner /> : "Send to waiter"}
              </button>
            </div>
          </div>
        }
      >
        <div className="grid md:grid-cols-[1fr_340px]">
          <div className="max-h-[50dvh] overflow-y-auto md:max-h-[62dvh]">
            <MenuPicker menu={menu} cart={cart} setCart={setCart} />
          </div>
          <div className="border-t border-line bg-surface-2/50 p-4 md:border-l md:border-t-0">
            <p className="mb-1 text-xs font-extrabold uppercase tracking-wider text-faint">Your items</p>
            <CartLines cart={cart} setCart={setCart} compact />
            <textarea
              className="input mt-3 min-h-16 text-sm"
              placeholder="Anything for the kitchen? (optional)"
              value={notes}
              maxLength={300}
              onChange={(e) => setNotes(e.target.value)}
            />
            {previewLines.length > 0 && (
              <div className="mt-3 rounded-xl bg-surface p-3 ring-1 ring-line">
                <p className="mb-2 text-xs font-bold text-muted">Changes</p>
                <DiffList lines={previewLines} />
              </div>
            )}
          </div>
        </div>
      </Modal>
    </div>
  );
}
