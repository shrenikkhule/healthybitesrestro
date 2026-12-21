import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FiSearch, FiMinus, FiPlus, FiTrash2, FiEdit3, FiX } from "react-icons/fi";
import { catLabel } from "../lib/useMenu";
import { CatIcon } from "./art";
import { LuReceipt } from "react-icons/lu";
import { money, SIZE_LABEL } from "../lib/order";
import { DishImage, VegMark, spring } from "./ui";

export function addToCart(cart, item, size) {
  let price = item.price;
  if (size === "half") price = item.priceHalf || item.price;
  if (size === "full") price = item.priceFull || item.price;
  const key = `${item._id}|${size}|`;
  const found = cart.find((l) => l.key === key);
  if (found) return cart.map((l) => (l.key === key ? { ...l, quantity: Math.min(50, l.quantity + 1) } : l));
  return [
    ...cart,
    { key, menuItemId: item._id, name: item.name, img: item.img, image: item.image, size, price, quantity: 1, note: "" },
  ];
}

export function sizesFor(item) {
  if (!item.hasSizes) return [{ size: "single", price: item.price }];
  const out = [];
  if (item.priceHalf) out.push({ size: "half", price: item.priceHalf });
  if (item.priceFull) out.push({ size: "full", price: item.priceFull });
  return out.length ? out : [{ size: "single", price: item.price }];
}

/** Searchable menu with quick-add buttons. */
export function MenuPicker({ menu, cart, setCart }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("all");

  const cats = useMemo(() => ["all", ...new Set(menu.map((m) => m.category))], [menu]);
  const qty = useMemo(() => {
    const m = {};
    cart.forEach((l) => (m[l.menuItemId] = (m[l.menuItemId] || 0) + l.quantity));
    return m;
  }, [cart]);

  const list = menu.filter((m) => {
    const s = q.trim().toLowerCase();
    return (cat === "all" || m.category === cat) && (!s || m.name.toLowerCase().includes(s) || m.desc?.toLowerCase().includes(s));
  });

  return (
    <div>
      <div className="sticky top-0 z-10 space-y-3 bg-surface/95 px-4 pb-3 pt-4 backdrop-blur">
        <div className="relative">
          <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-faint" />
          <input className="input pl-10" placeholder="Search dishes…" value={q} onChange={(e) => setQ(e.target.value)} />
          {q && (
            <button className="absolute right-3 top-1/2 -translate-y-1/2 text-faint hover:text-fg" onClick={() => setQ("")} aria-label="Clear">
              <FiX />
            </button>
          )}
        </div>
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
          {cats.map((c) => (
            <button
              key={c}
              onClick={() => setCat(c)}
              className={`relative shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${cat === c ? "text-white" : "bg-surface-2 text-muted hover:text-fg"}`}
            >
              {cat === c && <motion.span layoutId="picker-cat" transition={spring} className="absolute inset-0 rounded-full bg-ember-500" />}
              <span className="relative flex items-center gap-1.5">{c !== "all" && <CatIcon category={c} size={13} />}{c === "all" ? "All" : catLabel(c)}</span>
            </button>
          ))}
        </div>
      </div>

      <ul className="divide-y divide-line px-4 pb-4">
        {list.map((m) => (
          <li key={m._id} className={`flex items-center gap-3 py-3 ${!m.isAvailable ? "opacity-45" : ""}`}>
            <div className="relative">
              <DishImage item={m} className="h-14 w-14" emojiSize="text-2xl" />
              <AnimatePresence>
                {qty[m._id] > 0 && (
                  <motion.span
                    key={qty[m._id]}
                    initial={{ scale: 0.4 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    transition={spring}
                    className="absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-ember-500 px-1 text-[10px] font-extrabold text-white ring-2 ring-surface"
                  >
                    {qty[m._id]}
                  </motion.span>
                )}
              </AnimatePresence>
            </div>
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-1.5 truncate text-sm font-bold">
                <VegMark size={11} /> <span className="truncate">{m.name}</span>
              </p>
              <p className="truncate text-xs text-muted">{m.isAvailable ? m.desc : "Sold out today"}</p>
            </div>
            <div className="flex shrink-0 gap-1.5">
              {sizesFor(m).map((s) => (
                <motion.button
                  key={s.size}
                  whileTap={{ scale: 0.88 }}
                  disabled={!m.isAvailable}
                  onClick={() => setCart((c) => addToCart(c, m, s.size))}
                  className="flex min-w-14 flex-col items-center rounded-xl bg-ember-500/10 px-2.5 py-1.5 text-ember-700 ring-1 ring-ember-500/25 transition hover:bg-ember-500 hover:text-white disabled:pointer-events-none dark:text-ember-300"
                >
                  <span className="flex items-center gap-0.5 text-[11px] font-extrabold">
                    <FiPlus size={11} /> {SIZE_LABEL[s.size] || "Add"}
                  </span>
                  <span className="text-[10px] font-semibold opacity-80">{money(s.price)}</span>
                </motion.button>
              ))}
            </div>
          </li>
        ))}
        {!list.length && <li className="py-10 text-center text-sm text-faint">No dishes match "{q}"</li>}
      </ul>
    </div>
  );
}

/** Editable list of chosen items. */
export function CartLines({ cart, setCart, compact = false }) {
  const [noteFor, setNoteFor] = useState(null);
  const update = (key, patch) =>
    setCart((c) => c.map((l) => (l.key === key ? { ...l, ...patch } : l)).filter((l) => l.quantity > 0));

  if (!cart.length) {
    return (
      <div className="px-5 py-10 text-center">
        <div className="mx-auto mb-3 grid h-14 w-14 animate-float place-items-center rounded-2xl bg-surface-2 text-faint ring-1 ring-line"><LuReceipt size={24} /></div>
        <p className="text-sm font-semibold text-muted">No items yet</p>
        <p className="text-xs text-faint">Tap + on a dish to add it</p>
      </div>
    );
  }

  return (
    <ul>
      <AnimatePresence initial={false}>
        {cart.map((l) => (
          <motion.li
            key={l.key}
            layout
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0, x: 40 }}
            transition={{ duration: 0.25 }}
            className={`overflow-hidden border-b border-line last:border-0 ${compact ? "py-2.5" : "py-3"}`}
          >
            <div className="flex items-center gap-3">
              <DishImage item={l} className="h-10 w-10" emojiSize="text-lg" rounded="rounded-xl" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold">
                  {l.name}
                  {l.size !== "single" && <span className="ml-1 text-xs font-semibold text-muted">({SIZE_LABEL[l.size]})</span>}
                </p>
                <p className="text-xs text-muted">
                  {money(l.price)} × {l.quantity} = <b className="text-fg">{money(l.price * l.quantity)}</b>
                </p>
              </div>
              <div className="flex items-center rounded-xl bg-surface-2 p-0.5 ring-1 ring-line">
                <button className="grid h-8 w-8 place-items-center rounded-lg hover:bg-surface" onClick={() => update(l.key, { quantity: l.quantity - 1 })} aria-label="Less">
                  {l.quantity === 1 ? <FiTrash2 size={14} className="text-red-500" /> : <FiMinus size={14} />}
                </button>
                <motion.span key={l.quantity} initial={{ y: -6, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="w-7 text-center text-sm font-extrabold">
                  {l.quantity}
                </motion.span>
                <button className="grid h-8 w-8 place-items-center rounded-lg hover:bg-surface" onClick={() => update(l.key, { quantity: Math.min(50, l.quantity + 1) })} aria-label="More">
                  <FiPlus size={14} />
                </button>
              </div>
            </div>
            {noteFor === l.key ? (
              <input
                autoFocus
                className="input mt-2 py-2 text-xs"
                placeholder="e.g. less spicy, no onion"
                maxLength={140}
                defaultValue={l.note}
                onBlur={(e) => {
                  const note = e.target.value.trim();
                  setNoteFor(null);
                  setCart((c) => c.map((x) => (x.key === l.key ? { ...x, note } : x)));
                }}
                onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
              />
            ) : (
              <button onClick={() => setNoteFor(l.key)} className="ml-[52px] mt-1 flex items-center gap-1 text-xs font-semibold text-muted hover:text-ember-500">
                <FiEdit3 size={11} /> {l.note ? <span className="italic text-ember-600 dark:text-ember-300">"{l.note}"</span> : "Add note"}
              </button>
            )}
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}

export const cartTotal = (cart) => cart.reduce((s, l) => s + l.price * l.quantity, 0);
export const cartCount = (cart) => cart.reduce((s, l) => s + l.quantity, 0);

/** Shows what changed between two orders: green = added, red = removed */
export function DiffList({ lines }) {
  if (!lines?.length) return null;
  return (
    <ul className="space-y-1.5">
      {lines.map((l, i) => {
        const label = `${l.name}${l.size && l.size !== "single" ? ` (${SIZE_LABEL[l.size]})` : ""}`;
        const added = l.from === 0;
        const removed = l.to === 0;
        return (
          <motion.li key={i} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }} className="flex items-center gap-2 text-sm">
            <span
              className={`grid h-5 min-w-9 place-items-center rounded-md px-1 font-mono text-[11px] font-bold text-white ${
                added ? "bg-leaf-500" : removed ? "bg-red-500" : "bg-sky-500"
              }`}
            >
              {added ? `+${l.to}` : removed ? `−${l.from}` : `${l.from}→${l.to}`}
            </span>
            <span className={`font-semibold ${removed ? "line-through opacity-70" : ""}`}>{label}</span>
            {l.note && <span className="text-xs italic text-amber-600 dark:text-amber-300">"{l.note}"</span>}
          </motion.li>
        );
      })}
    </ul>
  );
}
