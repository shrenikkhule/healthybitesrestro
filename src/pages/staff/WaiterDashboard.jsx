import { useMemo, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { AnimatePresence, motion } from "framer-motion";
import { FiPlus, FiCheck, FiX, FiEdit2, FiSend, FiAlertCircle, FiCopy, FiClock } from "react-icons/fi";
import { LuConciergeBell, LuSparkles, LuClipboardList, LuNotebookPen } from "react-icons/lu";
import { useAuth } from "../../lib/auth";
import { api } from "../../lib/api";
import { useOrderFeed } from "../../lib/useOrderFeed";
import { useMenu } from "../../lib/useMenu";
import { useNow, fmtCountdown, fmtTime, timeAgo } from "../../lib/time";
import { identity, money, itemLabel, timerState, diffLines } from "../../lib/order";
import { chime, unlockAudio } from "../../lib/sound";
import StaffShell from "../../components/StaffShell";
import { DishImage, Modal, StatusPill, TimerRing, EmptyState, Spinner, useToast, spring } from "../../components/ui";
import { DiffList } from "../../components/OrderBuilder";
import OrderEditor from "./OrderEditor";

const TABS = [
  { id: "action", label: "Needs you" },
  { id: "kitchen", label: "In kitchen" },
  { id: "ready", label: "Ready" },
  { id: "done", label: "Done today" },
];

function needsAction(o) {
  return o.status === "draft" || Boolean(o.pendingEdit) || o.status === "ready";
}

function MiniTimer({ order, t }) {
  const ts = timerState(order, t);
  if (order.status !== "in_kitchen") return null;
  return (
    <TimerRing size={52} stroke={5} phase={ts.phase} progress={ts.progress} lockProgress={ts.lockProgress}>
      <span className={`font-mono text-[11px] font-bold ${ts.phase === "overdue" ? "text-red-600 dark:text-red-400" : ""}`}>
        {fmtCountdown(ts.remaining)}
      </span>
    </TimerRing>
  );
}

function OrderCard({ order, t, onOpen }) {
  const ts = timerState(order, t);
  const count = order.items.reduce((s, i) => s + i.quantity, 0);
  return (
    <motion.button
      layout
      initial={{ opacity: 0, y: 20, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
      transition={spring}
      whileTap={{ scale: 0.98 }}
      onClick={onOpen}
      className={`card w-full p-4 text-left transition-shadow hover:shadow-xl ${
        order.pendingEdit ? "ring-2 ring-sky-400" : order.status === "ready" ? "ring-2 ring-leaf-500" : ""
      }`}
    >
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-bold text-faint">#{order.orderNumber}</span>
            <StatusPill status={order.status} />
          </div>
          <p className="mt-1 truncate font-display text-lg font-bold leading-tight">{identity(order)}</p>
          <p className="mt-0.5 truncate text-xs text-muted">
            {count} items · {money(order.totalAmount)} · {timeAgo(order.createdAt, t)}
          </p>
        </div>
        <MiniTimer order={order} t={t} />
      </div>
      <p className="mt-2 line-clamp-2 text-sm text-muted">
        {order.items.map((i) => `${i.quantity}× ${itemLabel(i)}`).join(", ")}
      </p>
      {order.pendingEdit && (
        <p className="mt-3 flex items-center gap-1.5 rounded-lg bg-sky-500/10 px-2.5 py-1.5 text-xs font-bold text-sky-600 dark:text-sky-300">
          <FiAlertCircle /> Customer requested a change
        </p>
      )}
      {order.status === "ready" && (
        <p className="mt-3 flex items-center gap-1.5 rounded-lg bg-leaf-500/12 px-2.5 py-1.5 text-xs font-bold text-leaf-700 dark:text-leaf-300">
          <LuConciergeBell size={14} /> Ready: take it to the customer
        </p>
      )}
      {order.status === "draft" && (
        <p className="mt-3 flex items-center gap-1.5 rounded-lg bg-amber-400/15 px-2.5 py-1.5 text-xs font-bold text-amber-700 dark:text-amber-300">
          Not sent yet: approve to start cooking
        </p>
      )}
      {ts.phase === "overdue" && <p className="mt-2 text-xs font-bold text-red-600 dark:text-red-400">Running late by {fmtCountdown(-ts.remaining).slice(1)}</p>}
    </motion.button>
  );
}

export default function WaiterDashboard() {
  const { token } = useAuth();
  const toast = useToast();
  const t = useNow(1000);
  const { items: menu } = useMenu();
  const [sound, setSound] = useState(() => localStorage.getItem("hb_sound_waiter") === "1");
  const [tab, setTab] = useState("action");
  const [openId, setOpenId] = useState(null);
  const [editor, setEditor] = useState({ open: false, order: null });
  const [busy, setBusy] = useState("");

  const { orders, loading, connected, upsert } = useOrderFeed(token, {
    onEvent: (event, order) => {
      if (event === "edit_requested") {
        toast(`#${order.orderNumber} ${identity(order)}: customer wants a change`, "info");
        if (sound) chime("update");
      }
      if (event === "ready") {
        toast(`#${order.orderNumber} ${identity(order)} is ready!`, "success");
        if (sound) chime("ready");
      }
    },
  });

  const groups = useMemo(() => {
    const g = { action: [], kitchen: [], ready: [], done: [] };
    for (const o of orders) {
      if (needsAction(o)) g.action.push(o);
      if (o.status === "in_kitchen") g.kitchen.push(o);
      if (o.status === "ready") g.ready.push(o);
      if (["served", "cancelled"].includes(o.status)) g.done.push(o);
    }
    const byAge = (a, b) => new Date(a.createdAt) - new Date(b.createdAt);
    g.action.sort((a, b) => Number(Boolean(b.pendingEdit)) - Number(Boolean(a.pendingEdit)) || byAge(a, b));
    g.kitchen.sort((a, b) => new Date(a.dueAt) - new Date(b.dueAt));
    g.ready.sort((a, b) => new Date(a.readyAt) - new Date(b.readyAt));
    g.done.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
    return g;
  }, [orders]);

  const current = orders.find((o) => o._id === openId) || null;

  const act = async (label, path, body, okMsg) => {
    setBusy(label);
    try {
      const o = await api(path, { method: "POST", body: body || {}, token });
      upsert(o);
      if (okMsg) toast(okMsg, "success");
      return o;
    } catch (e) {
      toast(e.message, "error");
    } finally {
      setBusy("");
    }
  };

  const saveOrder = async ({ payload, approve }) => {
    const existing = editor.order;
    let o;
    if (!existing) {
      o = await api("/orders", { method: "POST", body: { ...payload, approve }, token });
      toast(approve ? `Order #${o.orderNumber} sent to the kitchen` : `Draft #${o.orderNumber} saved`, "success");
      setOpenId(o._id); // show the QR for the customer right away
    } else {
      o = await api(`/orders/${existing._id}`, { method: "PUT", body: payload, token });
      if (approve) {
        o = await api(`/orders/${existing._id}/approve`, { method: "POST", body: {}, token });
        toast(`Order #${o.orderNumber} sent to the kitchen`, "success");
      } else {
        toast(existing.status === "in_kitchen" ? "Update sent to the kitchen" : "Saved", "success");
      }
    }
    upsert(o);
  };

  const list = groups[tab];

  return (
    <StaffShell
      connected={connected}
      sound={sound}
      onToggleSound={() => {
        unlockAudio();
        const v = !sound;
        setSound(v);
        localStorage.setItem("hb_sound_waiter", v ? "1" : "0");
        if (v) chime("new");
      }}
    >
      <div className="mx-auto max-w-6xl px-3 pb-28 pt-4 sm:px-5">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="eyebrow">Waiter station</p>
            <h1 className="font-display text-2xl font-bold sm:text-3xl">Orders</h1>
          </div>
          <button className="btn-primary hidden px-5 py-3 sm:inline-flex" onClick={() => setEditor({ open: true, order: null })}>
            <FiPlus size={18} /> New order
          </button>
        </div>

        <div className="no-scrollbar mt-4 flex gap-1.5 overflow-x-auto rounded-2xl bg-surface p-1.5 ring-1 ring-line">
          {TABS.map((x) => (
            <button
              key={x.id}
              onClick={() => setTab(x.id)}
              className={`relative flex shrink-0 flex-1 items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-bold transition ${
                tab === x.id ? "text-bg" : "text-muted hover:text-fg"
              }`}
            >
              {tab === x.id && <motion.span layoutId="waiter-tab" transition={spring} className="absolute inset-0 rounded-xl bg-fg" />}
              <span className="relative">{x.label}</span>
              <span
                className={`relative grid h-5 min-w-5 place-items-center rounded-full px-1 text-[11px] ${
                  tab === x.id ? "bg-bg/20 text-bg" : x.id === "action" && groups.action.length ? "bg-ember-500 text-white" : "bg-surface-2"
                }`}
              >
                {groups[x.id].length}
              </span>
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-20 text-ember-500"><Spinner /></div>
        ) : list.length ? (
          <motion.div layout className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {list.map((o) => (
                <OrderCard key={o._id} order={o} t={t} onOpen={() => setOpenId(o._id)} />
              ))}
            </AnimatePresence>
          </motion.div>
        ) : (
          <EmptyState icon={tab === "action" ? LuSparkles : LuClipboardList} tone={tab === "action" ? "leaf" : "ember"} title={tab === "action" ? "All caught up" : "Nothing here"}>
            {tab === "action" ? "New drafts, customer change requests and ready orders show up here." : "Orders will appear here live."}
          </EmptyState>
        )}
      </div>

      {/* mobile FAB */}
      <button
        onClick={() => setEditor({ open: true, order: null })}
        className="btn-primary fixed inset-x-0 bottom-5 z-30 mx-auto w-fit rounded-full px-7 py-4 text-base shadow-2xl sm:hidden"
      >
        <FiPlus size={20} /> New order
      </button>

      {/* ORDER DETAIL */}
      <Modal
        open={Boolean(current)}
        onClose={() => setOpenId(null)}
        title={current ? identity(current) : ""}
        subtitle={current ? `Order #${current.orderNumber} · taken ${fmtTime(current.createdAt)} by ${current.createdByName || "waiter"}` : ""}
        footer={current && <DetailActions order={current} t={t} busy={busy} act={act} onEdit={() => setEditor({ open: true, order: current })} />}
      >
        {current && <OrderDetail order={current} t={t} busy={busy} act={act} />}
      </Modal>

      <OrderEditor
        open={editor.open}
        order={editor.order}
        menu={menu}
        onClose={() => setEditor({ open: false, order: null })}
        onSubmit={saveOrder}
      />
    </StaffShell>
  );
}

function OrderDetail({ order, t, busy, act }) {
  const toast = useToast();
  const ts = timerState(order, t);
  const link = `${window.location.origin}/order/${order.code}`;
  const [reason, setReason] = useState("");

  return (
    <div className="space-y-4 p-5">
      <div className="flex items-center gap-4">
        <StatusPill status={order.status} className="text-sm" />
        {order.status === "in_kitchen" && (
          <span className={`flex items-center gap-1.5 text-sm font-bold ${ts.phase === "overdue" ? "text-red-600 dark:text-red-400" : ts.phase === "locked" ? "text-amber-600" : "text-leaf-700 dark:text-leaf-300"}`}>
            <FiClock />
            {ts.phase === "editable" && `Editable for ${fmtCountdown(ts.untilLock)}`}
            {ts.phase === "locked" && `Locked · ${fmtCountdown(ts.remaining)} to go`}
            {ts.phase === "overdue" && `Late by ${fmtCountdown(-ts.remaining).slice(1)}`}
          </span>
        )}
      </div>

      {order.pendingEdit && (
        <div className="rounded-2xl bg-sky-500/10 p-4 ring-1 ring-sky-500/30">
          <p className="font-bold text-sky-800 dark:text-sky-200">Customer requested a change</p>
          <p className="mb-3 text-xs text-sky-600 dark:text-sky-300/80 dark:text-sky-200/70">
            {timeAgo(order.pendingEdit.requestedAt, t)} · the kitchen only sees it after you approve
          </p>
          <DiffList lines={diffLines(order.items, order.pendingEdit.items)} />
          {order.pendingEdit.notes !== order.notes && (
            <p className="mt-2 text-sm text-sky-800 dark:text-sky-200">New note: "{order.pendingEdit.notes || "(none)"}"</p>
          )}
          <p className="mt-2 text-sm font-semibold text-sky-800 dark:text-sky-200">
            New total {money(order.pendingEdit.totalAmount)} <span className="font-normal text-sky-600 dark:text-sky-300">(was {money(order.totalAmount)})</span>
          </p>
          <input className="input mt-3 py-2 text-sm" placeholder="Reason if declining (optional)" value={reason} onChange={(e) => setReason(e.target.value)} />
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button
              className="btn-danger"
              disabled={!!busy}
              onClick={() => act("reject", `/orders/${order._id}/edit-request/reject`, { reason }, "Change declined")}
            >
              {busy === "reject" ? <Spinner /> : <><FiX /> Decline</>}
            </button>
            <button
              className="btn-leaf"
              disabled={!!busy || !ts.canEdit}
              onClick={() =>
                act("approveEdit", `/orders/${order._id}/edit-request/approve`, {}, order.status === "in_kitchen" ? "Change sent to the kitchen" : "Change applied")
              }
            >
              {busy === "approveEdit" ? <Spinner /> : <><FiCheck /> Approve</>}
            </button>
          </div>
        </div>
      )}

      <div>
        <ul className="divide-y divide-line">
          {order.items.map((i, k) => (
            <li key={k} className="flex items-center gap-3 py-2.5">
              <span className="grid h-8 min-w-8 place-items-center rounded-lg bg-surface-2 font-mono text-sm font-bold">{i.quantity}×</span>
              <DishImage item={i} className="h-10 w-10" emojiSize="text-lg" rounded="rounded-xl" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold">{itemLabel(i)}</p>
                {i.note && <p className="text-xs italic text-ember-700 dark:text-ember-300">"{i.note}"</p>}
              </div>
              <span className="text-sm font-semibold">{money(i.price * i.quantity)}</span>
            </li>
          ))}
        </ul>
        {order.notes && <p className="mt-2 rounded-xl bg-amber-400/15 px-3 py-2 text-sm text-amber-800 dark:text-amber-200"><LuNotebookPen className="-mt-0.5 mr-1.5 inline" />{order.notes}</p>}
        <div className="mt-3 flex justify-between border-t border-line pt-3">
          <span className="font-bold">Total</span>
          <span className="font-display text-xl font-extrabold text-ember-600 dark:text-ember-400">{money(order.totalAmount)}</span>
        </div>
      </div>

      {!["served", "cancelled"].includes(order.status) && (
        <div className="flex items-center gap-4 rounded-2xl bg-surface-2 p-4 ring-1 ring-line">
          <div className="rounded-xl bg-white p-2 ring-1 ring-line">
            <QRCodeSVG value={link} size={104} />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-wider text-faint">Customer tracking</p>
            <p className="font-mono text-3xl font-bold tracking-[0.2em]">{order.code}</p>
            <p className="text-xs text-muted">Let the customer scan this, or tell them the code.</p>
            <button
              className="mt-2 flex items-center gap-1 text-xs font-bold text-ember-600 dark:text-ember-400"
              onClick={() => navigator.clipboard?.writeText(link).then(() => toast("Link copied"))}
            >
              <FiCopy /> Copy link
            </button>
          </div>
        </div>
      )}

      <details className="text-sm">
        <summary className="cursor-pointer font-bold text-muted">Activity ({order.history.length})</summary>
        <ol className="mt-2 space-y-1.5">
          {[...order.history].reverse().map((h, i) => (
            <li key={i} className="flex gap-2 text-xs">
              <span className="w-14 shrink-0 text-faint">{fmtTime(h.at)}</span>
              <span>{h.message}</span>
            </li>
          ))}
        </ol>
      </details>
    </div>
  );
}

function DetailActions({ order, t, busy, act, onEdit }) {
  const ts = timerState(order, t);
  const canChange = (order.status === "draft" || (order.status === "in_kitchen" && ts.canEdit)) && !order.pendingEdit;
  const canCancel = order.status === "draft" || (order.status === "in_kitchen" && ts.canEdit);

  return (
    <div className="flex flex-wrap gap-2">
      {canCancel && (
        <button
          className="btn-danger"
          disabled={!!busy}
          onClick={() => {
            if (window.confirm(`Cancel order #${order.orderNumber}?`)) act("cancel", `/orders/${order._id}/cancel`, {}, "Order cancelled");
          }}
        >
          {busy === "cancel" ? <Spinner /> : "Cancel order"}
        </button>
      )}
      <div className="flex flex-1 justify-end gap-2">
        {(canChange || order.status === "in_kitchen" || order.status === "draft") && (
          <button className="btn-ghost" onClick={onEdit} disabled={!!order.pendingEdit}>
            <FiEdit2 /> {canChange ? "Edit" : "Fix table/hint"}
          </button>
        )}
        {order.status === "draft" && (
          <button className="btn-leaf" disabled={!!busy || !!order.pendingEdit} onClick={() => act("approve", `/orders/${order._id}/approve`, {}, "Sent to the kitchen")}>
            {busy === "approve" ? <Spinner /> : <><FiSend /> Approve & send</>}
          </button>
        )}
        {order.status === "ready" && (
          <button className="btn-leaf" disabled={!!busy} onClick={() => act("served", `/orders/${order._id}/served`, {}, "Marked as served")}>
            {busy === "served" ? <Spinner /> : <><FiCheck /> Mark served</>}
          </button>
        )}
      </div>
    </div>
  );
}
