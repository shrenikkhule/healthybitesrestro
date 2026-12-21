import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { FiSearch, FiStar, FiX } from "react-icons/fi";
import { useMenu, catLabel } from "../lib/useMenu";
import { CatIcon } from "../components/art";
import { LuSparkles } from "react-icons/lu";
import { money } from "../lib/order";
import { DishImage, VegMark, Reveal, spring } from "../components/ui";

function DishCard({ m }) {
  return (
    <motion.article
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.3 }}
      className={`card group flex overflow-hidden transition-shadow hover:shadow-xl ${!m.isAvailable ? "opacity-55 grayscale" : ""}`}
    >
      <DishImage item={m} rounded="rounded-none" className="w-28 self-stretch transition duration-500 group-hover:scale-105 sm:w-32" emojiSize="text-4xl" />
      <div className="min-w-0 flex-1 p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="flex items-start gap-1.5 font-bold leading-tight">
            <span className="mt-1"><VegMark size={11} /></span> {m.name}
          </h3>
          {m.tag && <span className="chip shrink-0 bg-amber-400/15 text-[10px] text-amber-700 ring-1 ring-amber-400/30 dark:text-amber-300">{m.tag}</span>}
        </div>
        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted">{m.desc}</p>
        <div className="mt-3 flex items-end justify-between gap-2">
          <div className="flex flex-wrap gap-x-3 text-sm font-extrabold text-ember-600 dark:text-ember-400">
            {m.hasSizes && m.priceHalf && <span><span className="text-[10px] font-bold text-faint">HALF </span>{money(m.priceHalf)}</span>}
            {m.hasSizes && m.priceFull && <span><span className="text-[10px] font-bold text-faint">FULL </span>{money(m.priceFull)}</span>}
            {(!m.hasSizes || (!m.priceHalf && !m.priceFull)) && <span>{money(m.price)}</span>}
          </div>
          {m.isAvailable ? (
            m.rating > 0 && (
              <span className="flex items-center gap-1 text-xs font-bold text-muted">
                <FiStar size={11} className="fill-amber-400 text-amber-400" /> {m.rating}
              </span>
            )
          ) : (
            <span className="text-xs font-bold text-red-500">Sold out</span>
          )}
        </div>
      </div>
    </motion.article>
  );
}

export default function Menu() {
  const { items, loading, error, reload } = useMenu();
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState("");
  const cat = params.get("cat") || "all";
  const setCat = (c) => setParams(c === "all" ? {} : { cat: c }, { replace: true });

  const cats = useMemo(() => [...new Set(items.map((m) => m.category))], [items]);
  const groups = useMemo(() => {
    const s = q.trim().toLowerCase();
    const list = items.filter(
      (m) => (cat === "all" || m.category === cat) && (!s || m.name.toLowerCase().includes(s) || (m.desc || "").toLowerCase().includes(s)),
    );
    const g = new Map();
    list.forEach((m) => g.set(m.category, [...(g.get(m.category) || []), m]));
    return [...g.entries()];
  }, [items, q, cat]);

  return (
    <div>
      <section className="relative -mt-16 overflow-hidden bg-[#16100c] pt-16 text-white">
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-ember-500/40 blur-[100px]" />
        <div className="pointer-events-none absolute bottom-0 left-1/3 h-64 w-64 rounded-full bg-leaf-500/20 blur-[100px]" />
        <div className="relative mx-auto max-w-6xl px-4 pb-28 pt-12 sm:px-6">
          <Reveal>
            <p className="eyebrow text-ember-400">Our menu</p>
            <h1 className="mt-2 font-display text-5xl font-extrabold sm:text-6xl">
              Fresh off the <span className="text-gradient pr-2 italic">tawa</span>
            </h1>
            <p className="mt-4 max-w-md text-white/70">
              Every dish is vegetarian and grilled to order. Tell your waiter what you'd like. Half and full plates on most chaaps.
            </p>
          </Reveal>
        </div>
      </section>

      <div className="sticky top-16 z-30 mx-auto -mt-16 max-w-6xl px-3 sm:px-6">
        <div className="card p-3 sm:p-4">
          <div className="relative">
            <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-faint" />
            <input className="input py-3 pl-10" placeholder="Search malai, tandoori, roti…" value={q} onChange={(e) => setQ(e.target.value)} />
            {q && (
              <button className="absolute right-3 top-1/2 -translate-y-1/2 text-faint hover:text-fg" onClick={() => setQ("")} aria-label="Clear">
                <FiX />
              </button>
            )}
          </div>
          <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto">
            {["all", ...cats].map((c) => (
              <button
                key={c}
                onClick={() => setCat(c)}
                className={`relative shrink-0 rounded-full px-4 py-2 text-sm font-bold transition ${cat === c ? "text-white" : "bg-surface-2 text-muted hover:text-fg"}`}
              >
                {cat === c && <motion.span layoutId="menu-cat" transition={spring} className="absolute inset-0 rounded-full bg-ember-500" />}
                <span className="relative flex items-center gap-1.5">{c === "all" ? <LuSparkles size={14} /> : <CatIcon category={c} size={14} />}{c === "all" ? "Everything" : catLabel(c)}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 pt-10 sm:px-6">
        {loading && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 9 }).map((_, i) => <div key={i} className="skeleton h-32" />)}
          </div>
        )}
        {error && (
          <div className="card mx-auto max-w-md p-6 text-center">
            <p className="font-bold">Couldn't load the menu</p>
            <p className="mt-1 text-sm text-muted">{error}</p>
            <button className="btn-primary mt-4" onClick={reload}>Try again</button>
          </div>
        )}
        {!loading && !error && !groups.length && <p className="py-16 text-center text-muted">Nothing matches "{q}".</p>}

        {groups.map(([c, list]) => (
          <section key={c} className="mb-14">
            <Reveal>
              <h2 className="mb-5 flex items-center gap-3 font-display text-2xl font-bold sm:text-3xl">
                <span className="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-ember-400 to-ember-600 text-white shadow-[0_10px_24px_-10px_rgb(242_84_27/0.8)]"><CatIcon category={c} size={20} /></span> {catLabel(c)}
                <span className="text-sm font-semibold text-faint">{list.length}</span>
                <span className="h-px flex-1 bg-line" />
              </h2>
            </Reveal>
            <motion.div layout className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <AnimatePresence mode="popLayout">
                {list.map((m) => <DishCard key={m._id} m={m} />)}
              </AnimatePresence>
            </motion.div>
          </section>
        ))}
      </div>
    </div>
  );
}
