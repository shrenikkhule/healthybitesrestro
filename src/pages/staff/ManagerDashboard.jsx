import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FiPlus, FiSearch, FiEdit2, FiX, FiStar, FiTrendingUp, FiShoppingBag, FiSlash, FiGrid } from "react-icons/fi";
import { api } from "../../lib/api";
import { useAuth } from "../../lib/auth";
import { useMenu, catLabel } from "../../lib/useMenu";
import { CatIcon } from "../../components/art";
import { money } from "../../lib/order";
import StaffShell from "../../components/StaffShell";
import { DishImage, EmptyState, Switch, VegMark, useToast, spring } from "../../components/ui";
import DishForm from "./DishForm";

function Stat({ icon: Icon, label, value, tone, delay }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.45 }}
      className="card flex items-center gap-4 p-4"
    >
      <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl ${tone}`}>
        <Icon size={20} />
      </span>
      <div className="min-w-0">
        <p className="truncate font-display text-2xl font-extrabold">{value}</p>
        <p className="text-xs font-semibold text-muted">{label}</p>
      </div>
    </motion.div>
  );
}

function priceLabel(m) {
  if (m.hasSizes) return [m.priceHalf && `H ${money(m.priceHalf)}`, m.priceFull && `F ${money(m.priceFull)}`].filter(Boolean).join(" · ");
  return money(m.price);
}

export default function ManagerDashboard() {
  const { token } = useAuth();
  const toast = useToast();
  const { items, setItems, loading } = useMenu();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("all");
  const [form, setForm] = useState({ open: false, dish: null });
  const [today, setToday] = useState(null);

  useEffect(() => {
    api("/orders?scope=today", { token })
      .then(setToday)
      .catch(() => setToday([]));
  }, [token]);

  const cats = useMemo(() => [...new Set(items.map((m) => m.category))], [items]);
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return items.filter((m) => (cat === "all" || m.category === cat) && (!s || m.name.toLowerCase().includes(s)));
  }, [items, q, cat]);

  const served = (today || []).filter((o) => !["draft", "cancelled"].includes(o.status));
  const revenue = served.reduce((s, o) => s + o.totalAmount, 0);
  const soldOut = items.filter((m) => !m.isAvailable).length;

  const upsertLocal = (dish) =>
    setItems((prev) => {
      const exists = prev.some((m) => m._id === dish._id);
      return (exists ? prev.map((m) => (m._id === dish._id ? dish : m)) : [...prev, dish]).sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
    });

  const toggleStock = async (m) => {
    try {
      upsertLocal(await api(`/menu/${m._id}/availability`, { method: "PATCH", body: { isAvailable: !m.isAvailable }, token }));
    } catch (e) {
      toast(e.message, "error");
    }
  };

  return (
    <StaffShell>
      <div className="mx-auto max-w-7xl px-3 pb-28 pt-5 sm:px-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="eyebrow">Manager</p>
            <h1 className="font-display text-3xl font-bold sm:text-4xl">Menu & today</h1>
          </div>
          <button className="btn-primary hidden px-5 py-3 sm:inline-flex" onClick={() => setForm({ open: true, dish: null })}>
            <FiPlus size={18} /> Add dish
          </button>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Stat icon={FiShoppingBag} label="Orders today" value={today ? served.length : "…"} tone="bg-ember-500/12 text-ember-600 dark:text-ember-300" delay={0} />
          <Stat icon={FiTrendingUp} label="Sales today" value={today ? money(revenue) : "…"} tone="bg-leaf-500/12 text-leaf-600 dark:text-leaf-300" delay={0.06} />
          <Stat icon={FiGrid} label="Dishes on menu" value={items.length} tone="bg-sky-500/12 text-sky-600 dark:text-sky-300" delay={0.12} />
          <Stat icon={FiSlash} label="Sold out now" value={soldOut} tone="bg-red-500/12 text-red-600 dark:text-red-300" delay={0.18} />
        </div>

        {/* toolbar */}
        <div className="sticky top-16 z-20 -mx-3 mt-6 bg-bg/85 px-3 py-3 backdrop-blur-xl sm:-mx-5 sm:px-5">
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <div className="relative md:w-72">
              <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-faint" />
              <input className="input pl-10" placeholder="Search dishes…" value={q} onChange={(e) => setQ(e.target.value)} />
              {q && (
                <button className="absolute right-3 top-1/2 -translate-y-1/2 text-faint" onClick={() => setQ("")} aria-label="Clear">
                  <FiX />
                </button>
              )}
            </div>
            <div className="no-scrollbar flex gap-2 overflow-x-auto">
              {["all", ...cats].map((c) => (
                <button
                  key={c}
                  onClick={() => setCat(c)}
                  className={`relative shrink-0 rounded-full px-3.5 py-2 text-sm font-bold transition ${cat === c ? "text-white" : "bg-surface text-muted ring-1 ring-line hover:text-fg"}`}
                >
                  {cat === c && <motion.span layoutId="mgr-cat" transition={spring} className="absolute inset-0 rounded-full bg-ember-500" />}
                  <span className="relative">
                    {c === "all" ? `All · ${items.length}` : <span className="flex items-center gap-1.5"><CatIcon category={c} size={14} />{catLabel(c)}</span>}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {loading ? (
          <div className="mt-2 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => <div key={i} className="skeleton h-72" />)}
          </div>
        ) : list.length ? (
          <motion.div layout className="mt-2 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            <AnimatePresence mode="popLayout">
              {list.map((m) => (
                <motion.article
                  key={m._id}
                  layout
                  initial={{ opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={spring}
                  className="card group flex flex-col overflow-hidden"
                >
                  <button className="relative block overflow-hidden text-left" onClick={() => setForm({ open: true, dish: m })}>
                    <DishImage
                      item={m}
                      rounded="rounded-none"
                      className={`aspect-[4/3] w-full transition duration-500 group-hover:scale-105 ${m.isAvailable ? "" : "grayscale"}`}
                      emojiSize="text-6xl"
                    />
                    {m.tag && <span className="chip absolute left-3 top-3 bg-surface/90 text-fg backdrop-blur">{m.tag}</span>}
                    {!m.isAvailable && <span className="chip absolute right-3 top-3 bg-red-500 text-white">Sold out</span>}
                    <span className="absolute bottom-3 right-3 grid h-10 w-10 translate-y-2 place-items-center rounded-full bg-ember-500 text-white opacity-0 shadow-lg transition group-hover:translate-y-0 group-hover:opacity-100">
                      <FiEdit2 />
                    </span>
                  </button>
                  <div className="flex flex-1 flex-col p-4">
                    <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-faint">
                      {m.veg && <VegMark size={11} />} {catLabel(m.category)}
                      {m.rating > 0 && (
                        <span className="ml-auto flex items-center gap-0.5 normal-case tracking-normal text-muted">
                          <FiStar size={11} className="fill-amber-400 text-amber-400" /> {m.rating}
                        </span>
                      )}
                    </p>
                    <h3 className="mt-1 font-display text-lg font-bold leading-tight">{m.name}</h3>
                    <p className="mt-0.5 line-clamp-2 text-xs text-muted">{m.desc}</p>
                    <p className="mt-2 font-extrabold text-ember-600 dark:text-ember-400">{priceLabel(m)}</p>
                    <div className="mt-auto flex items-center gap-2 border-t border-line pt-3">
                      <Switch checked={m.isAvailable} onChange={() => toggleStock(m)} label={`${m.name} available`} />
                      <span className="text-xs font-semibold text-muted">{m.isAvailable ? "Available" : "Sold out"}</span>
                      <button className="btn-soft ml-auto px-3 py-1.5 text-xs" onClick={() => setForm({ open: true, dish: m })}>
                        <FiEdit2 /> Edit
                      </button>
                    </div>
                  </div>
                </motion.article>
              ))}
            </AnimatePresence>
          </motion.div>
        ) : (
          <EmptyState
            title={items.length ? "No dishes match" : "Your menu is empty"}
            action={
              <button className="btn-primary" onClick={() => setForm({ open: true, dish: null })}>
                <FiPlus /> Add a dish
              </button>
            }
          >
            {items.length ? "Try another search or category." : "Add your first dish with a photo and price."}
          </EmptyState>
        )}
      </div>

      <motion.button
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ ...spring, delay: 0.3 }}
        onClick={() => setForm({ open: true, dish: null })}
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
