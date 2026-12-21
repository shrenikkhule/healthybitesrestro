import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { FiArrowRight, FiStar, FiClock, FiSmartphone, FiCheckCircle, FiUser } from "react-icons/fi";
import { GiCampfire } from "react-icons/gi";
import { restaurantInfo, testimonials } from "../data/MenuItem";
import { useMenu, catLabel } from "../lib/useMenu";
import { CatIcon, Stars, IconOrb } from "../components/art";
import { LuFlame, LuLeaf } from "react-icons/lu";
import { money } from "../lib/order";
import { DishImage, Reveal, VegMark, easeOut } from "../components/ui";

const steps = [
  { icon: FiUser, title: "Tell your waiter", text: "Order at your table. No app, no sign-up. We note your table or a quick hint." },
  { icon: GiCampfire, title: "Straight to the tandoor", text: "Your waiter approves it and it lands on the kitchen screen instantly." },
  { icon: FiSmartphone, title: "Track it live", text: "Scan the QR to watch a 15-minute timer, and tweak your order in the first 10 minutes." },
  { icon: FiCheckCircle, title: "Ready to eat!", text: "Your phone chimes the moment the chef marks it done. Dig in." },
];

const word = {
  hidden: { opacity: 0, y: 30, rotate: 2 },
  show: (i) => ({ opacity: 1, y: 0, rotate: 0, transition: { delay: 0.08 * i, duration: 0.7, ease: easeOut } }),
};

function priceText(m) {
  if (m.hasSizes && m.priceHalf && m.priceFull) return `${money(m.priceHalf)} · ${money(m.priceFull)}`;
  return money(m.priceFull || m.price);
}

export default function Home() {
  const { items, loading } = useMenu();
  const signature = [...items].filter((m) => m.isAvailable).sort((a, b) => b.rating - a.rating).slice(0, 6);
  const cats = [...new Set(items.map((m) => m.category))];

  return (
    <>
      {/* HERO */}
      <section className="relative -mt-16 overflow-hidden pt-16">
        <div className="grain pointer-events-none absolute inset-0 opacity-50" />
        <div className="pointer-events-none absolute -right-40 -top-32 h-[560px] w-[560px] rounded-full bg-ember-500/25 blur-[110px]" />
        <div className="pointer-events-none absolute -bottom-48 -left-32 h-[440px] w-[440px] rounded-full bg-leaf-500/20 blur-[110px]" />

        <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-4 pb-20 pt-10 sm:px-6 md:grid-cols-[1.1fr_0.9fr] md:pb-28 md:pt-16">
          <div>
            <motion.span initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="chip bg-surface text-leaf-700 ring-1 ring-line dark:text-leaf-300">
              <VegMark size={11} /> 100% pure veg · since {restaurantInfo.founded}
            </motion.span>
            <h1 className="mt-6 font-display text-[3.1rem] font-extrabold leading-[1] tracking-tight sm:text-6xl lg:text-7xl">
              {["Smoky", "chaap,"].map((w, i) => (
                <motion.span key={w} custom={i} variants={word} initial="hidden" animate="show" className="mr-3 inline-block">
                  {w}
                </motion.span>
              ))}
              <br />
              {["fresh", "off"].map((w, i) => (
                <motion.span key={w} custom={i + 2} variants={word} initial="hidden" animate="show" className="text-gradient mr-2 inline-block pr-2 italic">
                  {w}
                </motion.span>
              ))}
              {["the", "fire."].map((w, i) => (
                <motion.span key={w} custom={i + 4} variants={word} initial="hidden" animate="show" className="mr-3 inline-block">
                  {w}
                </motion.span>
              ))}
            </h1>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="mt-6 max-w-lg text-lg leading-relaxed text-muted">
              Delhi-style soya chaap and paneer tikka, marinated in-house and grilled to order. Sit down, tell your waiter,
              and watch your order cook live on your phone.
            </motion.p>
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }} className="mt-8 flex flex-wrap gap-3">
              <Link to="/menu" className="btn-primary px-6 py-3.5 text-base">
                Explore the menu <FiArrowRight />
              </Link>
              <Link to="/track" className="btn-ghost px-6 py-3.5 text-base">
                Track my order
              </Link>
            </motion.div>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.75 }} className="mt-10 grid max-w-md grid-cols-3 gap-4">
              {[
                [<span key="r" className="inline-flex items-center gap-1.5">{restaurantInfo.rating}<FiStar className="fill-amber-400 text-amber-400" size={20} /></span>, `${restaurantInfo.reviews.toLocaleString("en-IN")} reviews`],
                ["15 min", "table to plate"],
                [restaurantInfo.happyCustomers, "happy guests"],
              ].map(([a, b]) => (
                <div key={b}>
                  <p className="font-display text-2xl font-extrabold sm:text-3xl">{a}</p>
                  <p className="text-xs font-semibold text-muted">{b}</p>
                </div>
              ))}
            </motion.div>
          </div>

          {/* Hero visual: live ticket */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, rotate: -4 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ duration: 0.9, delay: 0.2, ease: easeOut }}
            className="relative mx-auto w-full max-w-sm"
          >
            <div className="absolute -inset-5 rotate-6 rounded-[2.5rem] bg-gradient-to-br from-ember-400 to-ember-700 opacity-90" />
            <IconOrb icon={LuFlame} size={68} tone="amber" className="absolute -left-7 -top-7 z-10" />
            <IconOrb icon={LuLeaf} size={56} tone="leaf" className="absolute -bottom-5 -right-5 z-10 [animation-delay:1.5s]" />
            <div className="relative rounded-[2rem] bg-[#16100c] p-6 text-white shadow-2xl ring-1 ring-white/10">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-white/50">ORDER #24 · TABLE 7</span>
                <span className="chip bg-ember-500 text-white">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" /> Cooking
                </span>
              </div>
              <div className="my-6 flex items-center gap-5">
                <div className="relative grid h-24 w-24 place-items-center">
                  <svg className="absolute inset-0 -rotate-90" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="44" fill="none" stroke="white" strokeOpacity=".1" strokeWidth="8" />
                    <motion.circle
                      cx="50" cy="50" r="44" fill="none" stroke="#22a447" strokeWidth="8" strokeLinecap="round"
                      strokeDasharray="276"
                      initial={{ strokeDashoffset: 276 }}
                      animate={{ strokeDashoffset: 110 }}
                      transition={{ duration: 2.2, delay: 0.6, ease: easeOut }}
                    />
                  </svg>
                  <span className="font-mono text-2xl font-bold">11:42</span>
                </div>
                <div className="text-sm text-white/70">
                  <p className="font-bold text-white">On the tandoor</p>
                  <p>You can still edit for 6 more minutes</p>
                </div>
              </div>
              <ul className="space-y-2 border-t border-dashed border-white/15 pt-4 text-sm">
                {["2 × Soya Malai Chaap (Full)", "1 × Paneer Tikka (Half)", "4 × Butter Roti"].map((x, i) => (
                  <motion.li key={x} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.9 + i * 0.12 }} className="flex items-center gap-2">
                    <VegMark size={10} /> {x}
                  </motion.li>
                ))}
              </ul>
            </div>
          </motion.div>
        </div>
      </section>

      {/* CATEGORY STRIP */}
      {cats.length > 0 && (
        <section className="border-y border-line bg-surface/60 py-5">
          <div className="no-scrollbar mx-auto flex max-w-6xl gap-3 overflow-x-auto px-4 sm:px-6">
            {cats.map((c, i) => (
              <Reveal key={c} delay={i * 0.05} className="shrink-0">
                <Link to={`/menu?cat=${encodeURIComponent(c)}`} className="flex items-center gap-2.5 rounded-2xl bg-surface px-4 py-2.5 font-bold ring-1 ring-line transition hover:-translate-y-0.5 hover:ring-ember-400">
                  <span className="grid h-8 w-8 place-items-center rounded-xl bg-gradient-to-br from-ember-400 to-ember-600 text-white shadow-[0_8px_18px_-8px_rgb(242_84_27/0.8)]"><CatIcon category={c} size={16} /></span> {catLabel(c)}
                </Link>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* HOW IT WORKS */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <Reveal>
          <p className="eyebrow">How it works</p>
          <h2 className="mt-2 max-w-xl font-display text-3xl font-bold sm:text-5xl">From your table to the tandoor, live.</h2>
        </Reveal>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <Reveal key={s.title} delay={i * 0.08}>
              <div className="card group relative h-full overflow-hidden p-6 transition duration-300 hover:-translate-y-1.5">
                <span className="absolute -right-2 -top-4 font-display text-8xl font-extrabold text-fg/[0.04]">{i + 1}</span>
                <span className="relative grid h-12 w-12 place-items-center rounded-2xl bg-ember-500/10 text-ember-500 transition group-hover:scale-110 group-hover:bg-ember-500 group-hover:text-white">
                  <s.icon size={22} />
                </span>
                <h3 className="relative mt-5 text-lg font-bold">{s.title}</h3>
                <p className="relative mt-1.5 text-sm leading-relaxed text-muted">{s.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* SIGNATURE */}
      <section className="relative overflow-hidden bg-bg-2 py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <Reveal className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Guest favourites</p>
              <h2 className="mt-2 font-display text-3xl font-bold sm:text-5xl">Signature plates</h2>
            </div>
            <Link to="/menu" className="btn-ghost">
              Full menu <FiArrowRight />
            </Link>
          </Reveal>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {loading &&
              Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton h-72" />)}
            {signature.map((m, i) => (
              <Reveal key={m._id} delay={(i % 3) * 0.08}>
                <article className="card group h-full overflow-hidden transition duration-300 hover:-translate-y-1.5">
                  <div className="relative overflow-hidden">
                    <DishImage item={m} rounded="rounded-none" className="aspect-[4/3] w-full transition duration-500 group-hover:scale-105" emojiSize="text-7xl" />
                    {m.tag && <span className="chip absolute left-3 top-3 bg-surface/90 text-fg shadow backdrop-blur">{m.tag}</span>}
                    <span className="chip absolute right-3 top-3 bg-surface/90 text-fg shadow backdrop-blur">
                      <FiStar className="fill-amber-400 text-amber-400" size={11} /> {m.rating}
                    </span>
                  </div>
                  <div className="p-5">
                    <div className="flex items-center gap-1.5">
                      <VegMark size={11} />
                      <span className="text-[11px] font-bold uppercase tracking-wide text-faint">{catLabel(m.category)}</span>
                    </div>
                    <h3 className="mt-1 font-display text-xl font-bold">{m.name}</h3>
                    <p className="mt-1 line-clamp-2 text-sm text-muted">{m.desc}</p>
                    <p className="mt-3 font-extrabold text-ember-600 dark:text-ember-400">{priceText(m)}</p>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <Reveal>
          <p className="eyebrow">Kind words</p>
          <h2 className="mt-2 font-display text-3xl font-bold sm:text-5xl">Loved by regulars</h2>
        </Reveal>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {testimonials.slice(0, 3).map((t, i) => (
            <Reveal key={t.name} delay={i * 0.1}>
              <figure className="card h-full p-6">
                <Stars value={t.rating} size={16} />
                <blockquote className="mt-3 text-[15px] leading-relaxed text-muted">"{t.review}"</blockquote>
                <figcaption className="mt-5 flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-leaf-500 to-leaf-700 text-sm font-bold text-white">{t.avatar}</span>
                  <span className="text-sm font-bold">{t.name}</span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2.25rem] bg-gradient-to-br from-ember-500 via-ember-600 to-ember-800 px-7 py-12 text-white sm:px-12 sm:py-16">
            <GiCampfire className="absolute -right-8 -top-8 animate-float text-white/10" size={240} />
            <h2 className="relative max-w-lg font-display text-3xl font-bold sm:text-5xl">Already ordered? Watch it cook.</h2>
            <p className="relative mt-3 max-w-md text-white/85">
              Enter the 6-letter code your waiter gave you to see your live timer, edit your order, and get pinged when it's ready.
            </p>
            <div className="relative mt-8 flex flex-wrap items-center gap-4">
              <Link to="/track" className="btn bg-white px-6 py-3.5 text-ember-700 hover:bg-ember-50">
                Track my order <FiArrowRight />
              </Link>
              <span className="flex items-center gap-2 text-sm text-white/85">
                <FiClock /> Open daily {restaurantInfo.openTime} – {restaurantInfo.closeTime}
              </span>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
