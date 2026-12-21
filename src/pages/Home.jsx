import { useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import { FiArrowRight, FiArrowUpRight, FiStar, FiClock, FiSmartphone, FiCheckCircle, FiUser } from "react-icons/fi";
import { LuFlame } from "react-icons/lu";
import { restaurantInfo, testimonials } from "../data/MenuItem";
import { useMenu, catLabel } from "../lib/useMenu";
import { PHOTOS, housePhoto } from "../lib/image";
import { Embers, Marquee, Stars, Steam } from "../components/art";
import { money } from "../lib/order";
import { DishImage, Reveal, VegMark, easeOut } from "../components/ui";

const steps = [
  { icon: FiUser, title: "Tell your waiter", text: "Order at your table. No app, no sign-up. We note your table or a quick hint." },
  { icon: LuFlame, title: "Straight to the tandoor", text: "Your waiter approves it and it lands on the kitchen screen instantly." },
  { icon: FiSmartphone, title: "Track it live", text: "Scan the QR to watch a 15-minute timer, and tweak your order in the first 10 minutes." },
  { icon: FiCheckCircle, title: "Ready to eat", text: "Your phone chimes the moment the chef marks it done. Dig in." },
];

const word = {
  hidden: { opacity: 0, y: "60%", filter: "blur(8px)" },
  show: (i) => ({ opacity: 1, y: "0%", filter: "blur(0px)", transition: { delay: 0.15 + 0.09 * i, duration: 0.9, ease: easeOut } }),
};

function priceText(m) {
  if (m.hasSizes && m.priceHalf && m.priceFull) return `${money(m.priceHalf)} / ${money(m.priceFull)}`;
  return money(m.priceFull || m.price);
}

/** Small "live order" card that floats on the hero */
function LiveTicket() {
  return (
    <div className="glass w-72 rounded-3xl p-5 text-white shadow-[0_30px_60px_-20px_rgb(0_0_0/0.8)]">
      <div className="flex items-center justify-between text-[11px]">
        <span className="font-mono text-white/55">ORDER #24 · TABLE 7</span>
        <span className="chip bg-ember-500/90 px-2 py-0.5 text-[10px] text-white">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" /> Cooking
        </span>
      </div>
      <div className="mt-4 flex items-center gap-4">
        <div className="relative grid h-16 w-16 shrink-0 place-items-center">
          <svg className="absolute inset-0 -rotate-90" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="42" fill="none" stroke="white" strokeOpacity=".12" strokeWidth="9" />
            <motion.circle
              cx="50" cy="50" r="42" fill="none" stroke="url(#tg)" strokeWidth="9" strokeLinecap="round" strokeDasharray="264"
              initial={{ strokeDashoffset: 264 }} animate={{ strokeDashoffset: 100 }} transition={{ duration: 2.4, delay: 1.1, ease: easeOut }}
            />
            <defs>
              <linearGradient id="tg" x1="0" x2="1">
                <stop offset="0" stopColor="#ffb53d" />
                <stop offset="1" stopColor="#ff7a1a" />
              </linearGradient>
            </defs>
          </svg>
          <span className="font-mono text-sm font-bold">11:42</span>
        </div>
        <div className="text-xs leading-relaxed text-white/70">
          <p className="text-sm font-bold text-white">On the tandoor</p>
          Edits open for 6 more minutes
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const { items, loading } = useMenu();
  const signature = [...items].filter((m) => m.isAvailable).sort((a, b) => b.rating - a.rating).slice(0, 6);
  const cats = [...new Set(items.map((m) => m.category))];

  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const photoY = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const textY = useTransform(scrollYProgress, [0, 1], ["0%", "-25%"]);
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  return (
    <>
      {/* ───────── HERO: full-bleed photo, steam and sparks ───────── */}
      <section ref={heroRef} className="dark relative -mt-16 flex min-h-[100svh] items-end overflow-hidden bg-[#0b0a09] text-fg">
        <motion.div style={{ y: photoY }} className="absolute inset-0">
          <motion.img
            src={PHOTOS.platter.src}
            alt={PHOTOS.platter.alt}
            fetchPriority="high"
            initial={{ opacity: 0, scale: 1.15 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.8, ease: easeOut }}
            className="h-full w-full object-cover object-[70%_center] md:object-center"
          />
        </motion.div>
        {/* Light falloff so text stays readable */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0b0a09] via-[#0b0a09]/75 to-transparent md:via-[#0b0a09]/55" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0b0a09] via-transparent to-[#0b0a09]/60" />
        <div className="pointer-events-none absolute bottom-0 right-[10%] h-[60%] w-[55%] animate-glow rounded-full bg-ember-500/25 blur-[120px]" />

        <Steam className="absolute right-[2%] top-[4%] h-[75%] w-[62%] md:right-[8%] md:w-[46%]" blur={20} speed={0.85} opacity={1.5} />
        <Embers className="absolute bottom-0 right-0 h-full w-full md:w-2/3" count={22} />

        <motion.div style={{ y: textY, opacity: fade }} className="relative mx-auto w-full max-w-6xl px-5 pb-16 pt-32 sm:px-6 md:pb-24">
          <motion.span
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="chip glass px-3 py-1.5 text-white/85"
          >
            <VegMark size={11} /> 100% pure veg · grilled since {restaurantInfo.founded}
          </motion.span>

          <h1 className="mt-6 max-w-3xl font-display text-[3.4rem] font-bold leading-[0.95] tracking-[-0.03em] text-white sm:text-7xl lg:text-[6.2rem]">
            {["Smoky", "chaap,"].map((w, i) => (
              <span key={w} className="mr-[0.22em] inline-block overflow-hidden pb-[0.08em] align-bottom">
                <motion.span custom={i} variants={word} initial="hidden" animate="show" className="inline-block">{w}</motion.span>
              </span>
            ))}
            <br />
            {["fresh", "off"].map((w, i) => (
              <span key={w} className="mr-[0.18em] inline-block overflow-hidden pb-[0.12em] align-bottom">
                <motion.span custom={i + 2} variants={word} initial="hidden" animate="show" className="text-gradient inline-block text-[1.08em]">{w}</motion.span>
              </span>
            ))}
            {["the", "fire."].map((w, i) => (
              <span key={w} className="mr-[0.22em] inline-block overflow-hidden pb-[0.08em] align-bottom">
                <motion.span custom={i + 4} variants={word} initial="hidden" animate="show" className="inline-block">{w}</motion.span>
              </span>
            ))}
          </h1>

          <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8, duration: 0.8 }} className="mt-6 max-w-md text-base leading-relaxed text-white/70 sm:text-lg">
            Delhi-style soya chaap and paneer tikka, marinated in-house and kissed by the tandoor. Order at your table, watch it cook live.
          </motion.p>

          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.95 }} className="mt-8 flex flex-wrap gap-3">
            <Link to="/menu" className="btn-primary px-6 py-3.5 text-base">
              Explore the menu <FiArrowRight />
            </Link>
            <Link to="/track" className="btn glass px-6 py-3.5 text-base text-white hover:bg-white/15">
              Track my order
            </Link>
          </motion.div>

          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.15 }} className="mt-12 flex flex-wrap items-end justify-between gap-8">
            <div className="flex gap-8 sm:gap-12">
              {[
                [<span key="r" className="inline-flex items-center gap-1.5">{restaurantInfo.rating}<FiStar className="fill-saffron text-saffron" size={18} /></span>, `${restaurantInfo.reviews.toLocaleString("en-IN")} reviews`],
                ["15 min", "table to plate"],
                [restaurantInfo.happyCustomers, "happy guests"],
              ].map(([a, b]) => (
                <div key={b}>
                  <p className="font-display text-2xl font-bold text-white sm:text-3xl">{a}</p>
                  <p className="mt-0.5 text-[11px] font-semibold uppercase tracking-wider text-white/45">{b}</p>
                </div>
              ))}
            </div>
            <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.3, duration: 0.9, ease: easeOut }} className="hidden animate-float lg:block">
              <LiveTicket />
            </motion.div>
          </motion.div>
        </motion.div>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2 }} className="absolute bottom-5 left-1/2 hidden -translate-x-1/2 md:block">
          <div className="flex h-9 w-5 justify-center rounded-full ring-1 ring-white/30">
            <motion.span animate={{ y: [4, 16, 4], opacity: [1, 0.2, 1] }} transition={{ duration: 2, repeat: Infinity }} className="mt-1 block h-1.5 w-1 rounded-full bg-white/80" />
          </div>
        </motion.div>
      </section>

      {/* ───────── TICKER ───────── */}
      <section className="border-y border-line bg-bg-2 py-5">
        <Marquee
          className="font-display text-xl font-semibold text-fg/80 sm:text-2xl"
          items={["Soya Malai Chaap", "Paneer Tikka", "Lachha Paratha", "Afghani Chaap", "Tandoori Chaap", "Mint Chutney", "Achari Paneer", "Butter Roti"]}
        />
      </section>

      {/* ───────── CATEGORIES as photo tiles ───────── */}
      {cats.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 pt-20 sm:px-6">
          <Reveal className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">The menu</p>
              <h2 className="mt-3 font-display text-4xl font-bold tracking-tight sm:text-5xl">
                Pick your <span className="text-gradient">craving</span>
              </h2>
            </div>
          </Reveal>
          <div className="no-scrollbar -mx-4 mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-4">
            {cats.map((c, i) => {
              const ph = housePhoto({ category: c });
              return (
                <Reveal key={c} delay={i * 0.06} className={`w-[70%] shrink-0 snap-start sm:w-auto ${i === 0 ? "lg:col-span-2 lg:row-span-2" : ""}`}>
                  <Link to={`/menu?cat=${encodeURIComponent(c)}`} className="group relative block h-full min-h-56 overflow-hidden rounded-3xl bg-surface-3 ring-1 ring-line">
                    {ph && (
                      <img
                        src={i === 0 ? ph.src : ph.sm}
                        alt=""
                        loading="lazy"
                        className="absolute inset-0 h-full w-full object-cover transition duration-[1.2s] ease-out group-hover:scale-110"
                        style={{ objectPosition: ["50% 50%", "20% 60%", "80% 40%", "60% 80%", "35% 30%"][i % 5] }}
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
                    <div className="absolute inset-0 opacity-0 transition duration-700 group-hover:opacity-100">
                      <Steam density={5} blur={14} />
                    </div>
                    <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5 text-white">
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-white/55">{items.filter((m) => m.category === c).length} dishes</p>
                        <p className={`mt-1 font-display font-bold leading-tight ${i === 0 ? "text-3xl sm:text-4xl" : "text-2xl"}`}>{catLabel(c)}</p>
                      </div>
                      <span className="glass grid h-10 w-10 shrink-0 place-items-center rounded-full transition duration-300 group-hover:rotate-45 group-hover:bg-ember-500">
                        <FiArrowUpRight />
                      </span>
                    </div>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </section>
      )}

      {/* ───────── STORY: paneer photo + live flow ───────── */}
      <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-24 sm:px-6 lg:grid-cols-2">
        <Reveal className="relative">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[2.5rem] ring-1 ring-line sm:aspect-[5/4] lg:aspect-[4/5]">
            <img src={PHOTOS.paneer.src} alt={PHOTOS.paneer.alt} loading="lazy" className="absolute inset-0 h-full w-full animate-ken object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
            <Steam className="absolute inset-x-[5%] top-[2%] h-[60%]" blur={18} />
            <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between text-white">
              <div>
                <p className="serif text-2xl">Paneer Tikka</p>
                <p className="text-xs text-white/65">Charred, smoky, straight off the skewer</p>
              </div>
              <span className="glass rounded-full px-3 py-1.5 text-xs font-bold">From {money(150)}</span>
            </div>
          </div>
          <div className="absolute -bottom-6 -right-3 hidden animate-float sm:block lg:-right-10">
            <div className="dark"><LiveTicket /></div>
          </div>
        </Reveal>

        <div>
          <Reveal>
            <p className="eyebrow">How it works</p>
            <h2 className="mt-3 font-display text-4xl font-bold tracking-tight sm:text-5xl">
              From your table to the <span className="text-gradient">tandoor</span>, live.
            </h2>
          </Reveal>
          <ol className="relative mt-10 space-y-7 before:absolute before:bottom-3 before:left-[22px] before:top-3 before:w-px before:bg-gradient-to-b before:from-ember-500 before:via-ember-500/40 before:to-transparent">
            {steps.map((s, i) => (
              <Reveal key={s.title} delay={i * 0.08}>
                <li className="group relative flex gap-5">
                  <span className="relative z-10 grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-surface text-ember-500 ring-1 ring-line-strong transition duration-300 group-hover:scale-110 group-hover:bg-ember-500 group-hover:text-white">
                    <s.icon size={19} />
                  </span>
                  <div className="pt-1">
                    <h3 className="flex items-baseline gap-2 text-lg font-bold">
                      <span className="font-mono text-xs text-faint">0{i + 1}</span> {s.title}
                    </h3>
                    <p className="mt-1 max-w-md text-sm leading-relaxed text-muted">{s.text}</p>
                  </div>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* ───────── SIGNATURE plates: editorial photo cards ───────── */}
      <section className="relative overflow-hidden bg-bg-2 py-24">
        <div className="pointer-events-none absolute -right-40 top-0 h-96 w-96 rounded-full bg-ember-500/10 blur-[120px]" />
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <Reveal className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Guest favourites</p>
              <h2 className="mt-3 font-display text-4xl font-bold tracking-tight sm:text-5xl">
                Signature <span className="text-gradient">plates</span>
              </h2>
            </div>
            <Link to="/menu" className="btn-ghost">
              Full menu <FiArrowRight />
            </Link>
          </Reveal>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {loading && Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton h-96 rounded-3xl" />)}
            {signature.map((m, i) => (
              <Reveal key={m._id} delay={(i % 3) * 0.08}>
                <article className="group relative h-96 overflow-hidden rounded-3xl bg-surface-3 shadow-[var(--shadow)] ring-1 ring-line transition duration-500 hover:-translate-y-1.5 hover:shadow-[0_30px_60px_-25px_rgb(232_93_12/0.45)]">
                  <DishImage item={m} rounded="rounded-none" className="absolute inset-0 h-full w-full" emojiSize="text-6xl" large zoom />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/5" />
                  <div className="absolute inset-0 opacity-60 transition duration-700 group-hover:opacity-100">
                    <Steam density={4} blur={14} className="absolute inset-x-[10%] top-0 h-[60%]" />
                  </div>
                  <div className="absolute left-4 right-4 top-4 flex items-center justify-between">
                    {m.tag ? <span className="chip glass text-white">{m.tag}</span> : <span />}
                    <span className="chip glass text-white">
                      <FiStar className="fill-saffron text-saffron" size={11} /> {m.rating}
                    </span>
                  </div>
                  <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                    <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-white/55">
                      <VegMark size={10} /> {catLabel(m.category)}
                    </p>
                    <h3 className="mt-1.5 font-display text-2xl font-bold leading-tight">{m.name}</h3>
                    <p className="mt-1 line-clamp-1 text-sm text-white/65">{m.desc}</p>
                    <div className="mt-4 flex items-center justify-between">
                      <p className="font-display text-lg font-bold text-saffron">{priceText(m)}</p>
                      <span className="text-xs font-semibold text-white/50 transition group-hover:text-white">Ask your waiter →</span>
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ───────── TESTIMONIALS ───────── */}
      <section className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
        <Reveal className="text-center">
          <p className="eyebrow">Kind words</p>
          <h2 className="mt-3 font-display text-4xl font-bold tracking-tight sm:text-5xl">
            Loved by <span className="text-gradient">regulars</span>
          </h2>
        </Reveal>
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {testimonials.slice(0, 3).map((t, i) => (
            <Reveal key={t.name} delay={i * 0.1}>
              <figure className="card relative h-full overflow-hidden p-7 transition duration-300 hover:-translate-y-1">
                <span className="serif pointer-events-none absolute -right-1 -top-8 text-[9rem] leading-none text-ember-500/10">"</span>
                <Stars value={t.rating} size={15} />
                <blockquote className="relative mt-4 text-[15px] leading-relaxed text-fg/80">{t.review}</blockquote>
                <figcaption className="mt-6 flex items-center gap-3 border-t border-line pt-5">
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-saffron to-chilli text-sm font-bold text-white">{t.avatar}</span>
                  <span>
                    <span className="block text-sm font-bold">{t.name}</span>
                    {t.location && <span className="block text-xs text-faint">{t.location}</span>}
                  </span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ───────── CTA with the paratha ───────── */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6">
        <Reveal>
          <div className="dark relative overflow-hidden rounded-[2.5rem] bg-[#0b0a09] text-white ring-1 ring-white/10">
            <img src={PHOTOS.paratha.src} alt={PHOTOS.paratha.alt} loading="lazy" className="absolute inset-y-0 right-0 h-full w-full animate-ken object-cover opacity-90 md:w-3/5" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0b0a09] via-[#0b0a09]/85 to-[#0b0a09]/10" />
            <Steam className="absolute right-[5%] top-0 h-[75%] w-1/2" blur={20} />
            <div className="relative px-7 py-14 sm:px-12 sm:py-20">
              <p className="eyebrow">Already ordered?</p>
              <h2 className="mt-3 max-w-lg font-display text-4xl font-bold tracking-tight sm:text-5xl">
                Watch it <span className="text-gradient">cook</span>.
              </h2>
              <p className="mt-4 max-w-md text-white/70">
                Enter the 6-letter code from your waiter to see your live timer, edit your order, and get pinged the moment it's ready.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-5">
                <Link to="/track" className="btn-primary px-6 py-3.5 text-base">
                  Track my order <FiArrowRight />
                </Link>
                <span className="flex items-center gap-2 text-sm text-white/60">
                  <FiClock /> Open daily {restaurantInfo.openTime} – {restaurantInfo.closeTime}
                </span>
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
