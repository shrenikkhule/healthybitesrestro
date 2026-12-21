import { useEffect, useState } from "react";
import { FiSend, FiSave, FiLock } from "react-icons/fi";
import { Modal, Spinner } from "../../components/ui";
import { MenuPicker, CartLines, DiffList, cartTotal, cartCount } from "../../components/OrderBuilder";
import { money, toCart, cartPayload, diffLines, timerState } from "../../lib/order";
import { useNow, fmtCountdown } from "../../lib/time";

const TABLES = Array.from({ length: 12 }, (_, i) => String(i + 1));
const HINTS = ["White shirt", "Red t-shirt", "Blue jacket", "Family of 4", "Couple by window", "Car no. ", "Bike no. ", "Takeaway"];

/**
 * Waiter's order form: new order (order = null) or edit an existing one.
 * onSubmit({ payload, approve }) must return a promise.
 */
export default function OrderEditor({ open, onClose, order, menu, onSubmit }) {
  const t = useNow(1000);
  const [tableNumber, setTable] = useState("");
  const [customerHint, setHint] = useState("");
  const [customerName, setName] = useState("");
  const [notes, setNotes] = useState("");
  const [cart, setCart] = useState([]);
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState("");
  const [mobileTab, setMobileTab] = useState("menu");

  useEffect(() => {
    if (!open) return;
    setTable(order?.tableNumber || "");
    setHint(order?.customerHint || "");
    setName(order?.customerName || "");
    setNotes(order?.notes || "");
    setCart(order ? toCart(order.items) : []);
    setError("");
    setMobileTab(order ? "cart" : "menu");
  }, [open, order]);

  const isNew = !order;
  const ts = order ? timerState(order, t) : { canEdit: true, phase: "draft" };
  const itemsLocked = !isNew && !ts.canEdit;
  const changes = !isNew && order.status === "in_kitchen" ? diffLines(order.items, cart) : [];

  const submit = async (approve) => {
    setError("");
    if (!tableNumber.trim() && !customerHint.trim()) {
      setMobileTab("cart");
      return setError("Add a table number or a hint so we can find the customer");
    }
    if (!cart.length) return setError("Add at least one item");
    setBusy(approve ? "approve" : "save");
    try {
      const payload = { tableNumber, customerHint, customerName };
      if (!itemsLocked) {
        payload.items = cartPayload(cart);
        payload.notes = notes;
      }
      await onSubmit({ payload, approve });
      onClose();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(null);
    }
  };

  const details = (
    <div className="space-y-4 p-4">
      <div>
        <p className="mb-2 text-xs font-extrabold uppercase tracking-wider text-faint">Table</p>
        <div className="flex flex-wrap gap-1.5">
          {TABLES.map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setTable(tableNumber === n ? "" : n)}
              className={`h-9 w-9 rounded-xl text-sm font-extrabold transition ${
                tableNumber === n ? "bg-gradient-to-br from-saffron via-ember-500 to-chilli text-white shadow-[0_6px_14px_-6px_rgb(232_93_12/0.9)]" : "bg-surface ring-1 ring-line hover:ring-ember-300"
              }`}
            >
              {n}
            </button>
          ))}
          <input
            className="input h-9 w-24 py-1"
            placeholder="Other"
            value={TABLES.includes(tableNumber) ? "" : tableNumber}
            maxLength={20}
            onChange={(e) => setTable(e.target.value)}
          />
        </div>
      </div>
      <div>
        <p className="mb-2 text-xs font-extrabold uppercase tracking-wider text-faint">Or a hint to find them</p>
        <input
          className="input"
          placeholder='e.g. "white shirt guy", "car 9232"'
          value={customerHint}
          maxLength={80}
          onChange={(e) => setHint(e.target.value)}
        />
        <div className="no-scrollbar mt-2 flex gap-1.5 overflow-x-auto">
          {HINTS.map((h) => (
            <button
              key={h}
              type="button"
              onClick={() => setHint(h)}
              className="shrink-0 rounded-full bg-surface-2 px-3 py-1 text-xs font-semibold text-muted hover:bg-ember-500/10 hover:text-ember-600"
            >
              {h}
            </button>
          ))}
        </div>
      </div>
      <input className="input" placeholder="Customer name (optional)" value={customerName} maxLength={60} onChange={(e) => setName(e.target.value)} />

      <div>
        <div className="mb-1 flex items-center justify-between">
          <p className="text-xs font-extrabold uppercase tracking-wider text-faint">Items · {cartCount(cart)}</p>
          {itemsLocked && <span className="chip bg-amber-400/15 text-amber-700 dark:text-amber-300 ring-1 ring-amber-400/30"><FiLock size={11} /> Locked</span>}
        </div>
        {itemsLocked ? (
          <p className="rounded-xl bg-amber-400/15 p-3 text-sm text-amber-800 dark:text-amber-200">
            Items can't be changed in the last 5 minutes. You can still fix the table or hint.
          </p>
        ) : (
          <CartLines cart={cart} setCart={setCart} compact />
        )}
      </div>
      {!itemsLocked && (
        <textarea
          className="input min-h-16"
          placeholder="Kitchen notes (allergies, spice level…)"
          value={notes}
          maxLength={300}
          onChange={(e) => setNotes(e.target.value)}
        />
      )}
      {changes.length > 0 && (
        <div className="rounded-xl bg-sky-500/10 p-3 ring-1 ring-sky-500/30">
          <p className="mb-2 text-xs font-bold text-sky-800 dark:text-sky-200">The kitchen will see these changes:</p>
          <DiffList lines={changes} />
        </div>
      )}
    </div>
  );

  return (
    <Modal
      open={open}
      onClose={onClose}
      wide
      title={isNew ? "New order" : `Edit order #${order.orderNumber}`}
      subtitle={
        isNew
          ? "Pick a table or describe the customer, then add dishes"
          : order.status === "in_kitchen"
            ? ts.canEdit
              ? `Changes go straight to the kitchen · ${fmtCountdown(ts.untilLock)} left to edit`
              : "Order is locked for the final minutes"
            : "Draft: not sent to the kitchen yet"
      }
      footer={
        <div className="space-y-2">
          {error && <p className="rounded-lg bg-red-500/10 px-3 py-2 text-sm font-semibold text-red-600 dark:text-red-400">{error}</p>}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm">
              <span className="text-muted">{cartCount(cart)} items · </span>
              <b className="text-lg text-ember-600 dark:text-ember-400">{money(cartTotal(cart))}</b>
            </p>
            <div className="flex flex-1 justify-end gap-2 sm:flex-none">
              {(isNew || order.status === "draft") && (
                <button className="btn-ghost" disabled={!!busy} onClick={() => submit(false)}>
                  {busy === "save" ? <Spinner /> : <><FiSave /> Save draft</>}
                </button>
              )}
              {isNew || order.status === "draft" ? (
                <button className="btn-leaf flex-1 sm:flex-none" disabled={!!busy} onClick={() => submit(true)}>
                  {busy === "approve" ? <Spinner /> : <><FiSend /> Approve & send to kitchen</>}
                </button>
              ) : (
                <button className="btn-primary flex-1 sm:flex-none" disabled={!!busy} onClick={() => submit(false)}>
                  {busy ? <Spinner /> : <><FiSave /> Save changes</>}
                </button>
              )}
            </div>
          </div>
        </div>
      }
    >
      {/* mobile tab switch */}
      <div className="sticky top-0 z-20 grid grid-cols-2 gap-1 border-b border-line bg-surface p-2 md:hidden">
        {[
          ["menu", "Add dishes"],
          ["cart", `Order (${cartCount(cart)})`],
        ].map(([k, l]) => (
          <button
            key={k}
            onClick={() => setMobileTab(k)}
            className={`rounded-xl py-2 text-sm font-bold ${mobileTab === k ? "bg-fg text-bg" : "text-muted"}`}
          >
            {l}
          </button>
        ))}
      </div>
      <div className="md:grid md:grid-cols-[1fr_380px]">
        <div className={`${mobileTab === "menu" ? "block" : "hidden"} md:block md:max-h-[66dvh] md:overflow-y-auto`}>
          {itemsLocked ? (
            <p className="flex items-center justify-center gap-2 p-8 text-center text-sm text-muted"><FiLock /> Menu is locked: this order is in its final minutes.</p>
          ) : (
            <MenuPicker menu={menu} cart={cart} setCart={setCart} />
          )}
        </div>
        <div className={`${mobileTab === "cart" ? "block" : "hidden"} bg-surface-2/60 md:block md:max-h-[66dvh] md:overflow-y-auto md:border-l md:border-line`}>
          {details}
        </div>
      </div>
    </Modal>
  );
}
