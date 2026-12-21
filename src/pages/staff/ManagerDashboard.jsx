import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { FiPlus, FiSearch, FiEdit2, FiX, FiStar, FiExternalLink } from "react-icons/fi";
import { LuShoppingBag, LuIndianRupee, LuReceipt, LuFlame } from "react-icons/lu";
import { api } from "../../lib/api";
import { useAuth } from "../../lib/auth";
import { useMenu, catLabel } from "../../lib/useMenu";
import { useOrderFeed } from "../../lib/useOrderFeed";
import { useNow } from "../../lib/time";
import { PHOTOS } from "../../lib/image";
import { CatIcon, Steam } from "../../components/art";
import { SalesByHour, TopDishes, counts } from "../../components/ManagerCharts";
import { money } from "../../lib/order";
import StaffShell, { StaffHero } from "../../components/StaffShell";
import { DishImage, EmptyState, Switch, VegMark, useToast, spring } from "../../components/ui";
import DishForm from "./DishForm";

function priceLabel(m) {
  if (m.hasSizes) return [m.priceHalf && `H ${money(m.priceHalf)}`, m.priceFull && `F ${money(m.priceFull)}`].filter(Boolean).join(" · ");
  return money(m.price);
}

const SHOW = [
  ["all", "All"],
  ["on", "Available"],
  ["off", "Sold out"],
];

function DishCard({ m, sold, onEdit, onToggle }) {
  return (
    <motion.article
      layout
      initial={{ opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={spring}
      className="card group flex flex-col overflow-hidden transition-shadow duration-300 hover:shadow-[0_28px_56px_-28px_rgb(232_93_12/0.5)]"
    >
      <button className="relative block aspect-[4/3] overflow-hidden text-left" onClick={onEdit} aria-label={`Edit ${m.name}`}>
        <DishImage
          item={m}
          rounded="rounded-none"
          className={`absolute inset-0 h-full w-full transition duration-500 ${m.isAvailable ? "" : "grayscale"}`}
          emojiSize="text-6xl"
          large
          zoom
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-black/10" />
        {m.isAvailable && (
          <div className="absolute inset-0 opacity-0 transition duration-700 group-hover:opacity-100">
            <Steam density={4} blur={12} className="absolute inset-x-[10%] top-0 h-[70%]" />
          </div>
        )}

        <div className="absolute left-3 right-3 top-3 flex items-start justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {m.tag && <span className="chip glass text-white">{m.tag}</span>}
            {sold > 0 && (
              <span className="chip bg-gradient-to-br from-saffron to-chilli text-white shadow-[0_6px_14px_-6px_rgb(232_93_12/0.9)]">
                <LuFlame size={11} /> {sold} today
              </span>
            )}
          </div>
          {m.rating > 0 && (
            <span className="chip glass shrink-0 text-white">
              <FiStar size={11} className="fill-saffron text-saffron" /> {m.rating}
            </span>
          )}
        </div>

        {!m.isAvailable && (
          <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 -rotate-6 rounded-xl border-2 border-white/80 px-4 py-1.5 text-sm font-extrabold uppercase tracking-[0.25em] text-white backdrop-blur-sm">
            Sold out
          </span>
        )}

        <div className="absolute inset-x-0 bottom-0 p-4 text-white">
          <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-white/60">
            {m.veg && <VegMark size={10} />} {catLabel(m.category)}
          </p>
          <h3 className="mt-1 font-display text-xl font-bold leading-tight tracking-tight">{m.name}</h3>
        </div>
        <span className="absolute bottom-4 right-4 grid h-10 w-10 translate-y-2 place-items-center rounded-full bg-gradient-to-br from-saffron via-ember-500 to-chilli text-white opacity-0 shadow-lg transition duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          <FiEdit2 />
        </span>
      </button>

      <div className="flex flex-1 flex-col p-4">
        <p className="line-clamp-2 min-h-8 text-xs leading-relaxed text-muted">{m.desc || "No description yet"}</p>
        <p className="mt-2 font-display text-lg font-bold text-ember-600 dark:text-ember-400">{priceLabel(m)}</p>
        <div className="mt-auto flex items-center gap-2.5 border-t border-line pt-3">
          <Switch checked={m.isAvailable} onChange={onToggle} label={`${m.name} available`} />
          <span className={`text-xs font-semibold ${m.isAvailable ? "text-leaf-600 dark:text-leaf-400" : "text-red-500"}`}>
            {m.isAvailable ? "Available" : "Sold out"}
          </span>
          <button className="btn-soft ml-auto px-3 py-1.5 text-xs" onClick={onEdit}>
            <FiEdit2 /> Edit
          </button>
        </div>
      </div>
    </motion.article>
  );
}

function AddCard({ onClick }) {
  return (
    <motion.button
      layout
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className="group relative flex min-h-80 flex-col items-center justify-center gap-4 overflow-hidden rounded-3xl border-2 border-dashed border-line-strong bg-surface/40 p-6 text-center transition hover:border-ember-500/60 hover:bg-ember-500/5"
    >
      <span className="grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-saffron via-ember-500 to-chilli text-white shadow-[0_16px_32px_-12px_rgb(232_93_12/0.8)] transition duration-300 group-hover:rotate-90 group-hover:scale-110">
        <FiPlus size={28} />
      </span>
      <span>
        <span className="block font-display text-xl font-bold">Add a new dish</span>
        <span className="mt-1 block text-sm text-muted">Photo, prices, sizes and more</span>
      </span>
    </motion.button>
  );
}

export default function ManagerDashboard() {
  const { token } = useAuth();
  const toast = useToast();
  const t = useNow(30000);
  const { items, setItems, loading } = useMenu();
  const { orders, connected } = useOrderFeed(token, { scope: "today" });
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("all");
  const [show, setShow] = useState("all");
  const [form, setForm] = useState({ open: false, dish: null });

  const cats = useMemo(() => [...new Set(items.map((m) => m.category))], [items]);
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return items.filter(
      (m) =>
        (cat === "all" || m.category === cat) &&
        (show === "all" || (show === "on" ? m.isAvailable : !m.isAvailable)) &&
        (!s || m.name.toLowerCase().includes(s) || (m.desc || "").toLowerCase().includes(s)),
    );
  }, [items, q, cat, show]);

  const sold = useMemo(() => orders.filter(counts), [orders]);
  const revenue = sold.reduce((s, o) => s + o.totalAmount, 0);
  const live = orders.filter((o) => ["draft", "in_kitchen", "ready"].includes(o.status)).length;
  const soldOut = items.filter((m) => !m.isAvailable).length;
  const soldByDish = useMemo(() => {
    const map = {};
    for (const o of sold) for (const i of o.items) map[i.menuItemId] = (map[i.menuItemId] || 0) + i.quantity;
    return map;
  }, [sold]);

  const upsertLocal = (dish) =>
    setItems((prev) => {
      const exists = prev.some((m) => m._id === dish._id);
      return (exists ? prev.map((m) => (m._id === dish._id ? dish : m)) : [...prev, dish]).sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
    });

  const toggleStock = async (m) => {
    try {
      const updated = await api(`/menu/${m._id}/availability`, { method: "PATCH", body: { isAvailable: !m.isAvailable }, token });
      upsertLocal(updated);
      toast(`${m.name} ${updated.isAvailable ? "is back on the menu" : "marked sold out"}`, updated.isAvailable ? "success" : "info");
    } catch (e) {
      toast(e.message, "error");
    }
  };

  const openNew = () => setForm({ open: true, dish: null });

  return (
    <StaffShell connected={connected}>
      <div className="mx-auto max-w-7xl px-3 pb-28 pt-4 sm:px-5">
        <StaffHero
          photo={PHOTOS.paratha.src}
          eyebrow="Manager"
          stats={[
            { label: "Orders today", value: sold.length, icon: LuShoppingBag, tone: "bg-gradient-to-br from-saffron to-chilli text-white" },
            { label: "Sales today", value: money(revenue), icon: LuIndianRupee, tone: "bg-white/10 text-saffron" },
            { label: "Average order", value: sold.length ? money(Math.round(revenue / sold.length)) : "–", icon: LuReceipt, tone: "bg-white/10 text-white" },
            {
              label: soldOut ? `Live · ${soldOut} sold out` : "Live orders",
              value: live,
              icon: LuFlame,
              tone: "bg-leaf-500/20 text-leaf-300",
              onClick: soldOut ? () => setShow("off") : undefined,
            },
          ]}
          action={
            <div className="flex gap-2">
              <Link to="/menu" className="btn glass hidden px-4 py-3 text-white hover:bg-white/15 md:inline-flex">
                <FiExternalLink /> View menu
              </Link>
              <button className="btn-primary hidden px-5 py-3 sm:inline-flex" onClick={openNew}>
                <FiPlus size={18} /> Add dish
              </button>
            </div>
          }
        />

        {/* insights */}
        <div className="mt-6 grid gap-5 lg:grid-cols-[1.55fr_1fr]">
          <SalesByHour orders={orders} now={t} />
          <TopDishes orders={orders} />
        </div>

        {/* menu heading */}
        <div className="mt-12 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="eyebrow">Your menu</p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">
              {items.length} dishes, <span className="text-gradient">all yours</span>
            </h2>
          </div>
          <p className="max-w-xs text-sm text-muted">Tap a dish to change its name, photo, prices or anything else. Changes go live everywhere instantly.</p>
        </div>

        {/* toolbar */}
        <div className="relative z-20 -mx-3 mt-5 px-3 py-2 sm:-mx-5 sm:px-5 md:sticky md:top-16">
          <div className="card flex flex-col gap-3 bg-surface/85 p-3 backdrop-blur-2xl backdrop-saturate-150 lg:flex-row lg:items-center">
            <div className="relative lg:w-72">
              <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-faint" />
              <input className="input pl-10" placeholder="Search dishes…" value={q} onChange={(e) => setQ(e.target.value)} />
              {q && (
                <button className="absolute right-3 top-1/2 -translate-y-1/2 text-faint hover:text-fg" onClick={() => setQ("")} aria-label="Clear search">
                  <FiX />
                </button>
              )}
            </div>
            <div className="no-scrollbar flex min-w-0 flex-1 gap-2 overflow-x-auto">
              {["all", ...cats].map((c) => (
                <button
                  key={c}
                  onClick={() => setCat(c)}
                  className={`relative shrink-0 rounded-full px-3.5 py-2 text-sm font-bold transition ${cat === c ? "text-white" : "bg-surface-2 text-muted hover:text-fg"}`}
                >
                  {cat === c && (
                    <motion.span
                      layoutId="mgr-cat"
                      transition={spring}
                      className="absolute inset-0 rounded-full bg-gradient-to-br from-saffron via-ember-500 to-chilli shadow-[0_6px_16px_-6px_rgb(232_93_12/0.9)]"
                    />
                  )}
                  <span className="relative flex items-center gap-1.5">
                    {c !== "all" && <CatIcon category={c} size={14} />}
                    {c === "all" ? `All · ${items.length}` : catLabel(c)}
                  </span>
                </button>
              ))}
            </div>
            <div className="flex shrink-0 gap-1 rounded-xl bg-surface-2 p-1 ring-1 ring-line">
              {SHOW.map(([k, l]) => (
                <button key={k} onClick={() => setShow(k)} className={`relative flex-1 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-bold transition ${show === k ? "text-bg" : "text-muted hover:text-fg"}`}>
                  {show === k && <motion.span layoutId="mgr-show" transition={spring} className="absolute inset-0 rounded-lg bg-fg" />}
                  <span className="relative">
                    {l}
                    {k === "off" && soldOut > 0 ? ` · ${soldOut}` : ""}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {loading ? (
          <div className="mt-3 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => <div key={i} className="skeleton h-80 rounded-3xl" />)}
          </div>
        ) : list.length ? (
          <motion.div layout className="mt-3 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {!q && show !== "off" && <AddCard key="add" onClick={openNew} />}
            <AnimatePresence mode="popLayout">
              {list.map((m) => (
                <DishCard key={m._id} m={m} sold={soldByDish[m._id] || 0} onEdit={() => setForm({ open: true, dish: m })} onToggle={() => toggleStock(m)} />
              ))}
            </AnimatePresence>
          </motion.div>
        ) : (
          <EmptyState
            title={items.length ? "No dishes match" : "Your menu is empty"}
            action={
              items.length ? (
                <button
                  className="btn-ghost"
                  onClick={() => {
                    setQ("");
                    setCat("all");
                    setShow("all");
                  }}
                >
                  Clear filters
                </button>
              ) : (
                <button className="btn-primary" onClick={openNew}>
                  <FiPlus /> Add a dish
                </button>
              )
            }
          >
            {items.length ? "Try another search, category or filter." : "Add your first dish with a photo and price."}
          </EmptyState>
        )}
      </div>

      <motion.button
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ ...spring, delay: 0.3 }}
        onClick={openNew}
        className="btn-primary fixed inset-x-0 bottom-5 z-30 mx-auto w-fit rounded-full px-7 py-4 text-base shadow-2xl sm:hidden"
      >
        <FiPlus size={20} /> Add dish
      </motion.button>

      <DishForm
        open={form.open}
        dish={form.dish}
        categories={cats}
        onClose={() => setForm({ open: false, dish: null })}
        onSaved={upsertLocal}
        onDeleted={(id) => setItems((prev) => prev.filter((m) => m._id !== id))}
      />
    </StaffShell>
  );
}
