import { useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import { FiArrowRight, FiStar, FiMapPin, FiClock, FiPhone } from "react-icons/fi";
import { LuLeaf, LuFlame, LuSprout } from "react-icons/lu";
import { Steam, Embers, Marquee } from "../components/art";
import { restaurantInfo } from "../data/MenuItem";
import { PHOTOS } from "../lib/image";
import { Reveal } from "../components/ui";

const values = [
  { icon: LuLeaf, t: "Pure vegetarian", d: "A 100% veg kitchen. Soya and paneer are our heroes, never an afterthought.", photo: PHOTOS.paneer },
  { icon: LuFlame, t: "Grilled to order", d: "Nothing waits under a heat lamp. Your chaap goes on the fire after you order it.", photo: PHOTOS.platter },
  { icon: LuSprout, t: "House marinades", d: "Malai, achari, afghani, pudina: every masala is ground and mixed in our own kitchen.", photo: PHOTOS.paratha },
];

const timeline = [
  { y: restaurantInfo.founded, t: "One tandoor, one street corner", d: "We started with a handful of marinades and a hot grill at Kranti Chowk." },
  { y: restaurantInfo.founded + 2, t: "The paneer menu arrives", d: "Guests kept asking, so paneer tikka joined the chaap in every flavour." },
  { y: restaurantInfo.founded + 5, t: "Ordering goes live", d: "Waiters take orders on their phones and guests watch them cook in real time." },
];

const ease = [0.16, 1, 0.3, 1];
const rise = (delay) => ({
  initial: { opacity: 0, y: 30, filter: "blur(10px)" },
  animate: { opacity: 1, y: 0, filter: "blur(0px)" },
  transition: { delay, duration: 0.8, ease },
});

export default function About() {
  const hero = useRef(null);
  const { scrollYProgress } = useScroll({ target: hero, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  return (
    <div>
      {/* HERO */}
      <section ref={hero} className="dark relative -mt-16 flex min-h-[88svh] items-end overflow-hidden bg-[#0b0a09] pb-16 pt-32 text-fg">
        <motion.div style={{ y }} className="absolute inset-0">
          <img src={PHOTOS.paneer.src} alt="" className="h-full w-full animate-ken object-cover" />
        </motion.div>
        <div className="absolute inset-0 bg-gradient-to-t from-[#0b0a09] via-[#0b0a09]/60 to-[#0b0a09]/20" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0b0a09]/85 to-transparent" />
        <Steam className="absolute inset-x-[30%] top-[5%] h-[70%]" opacity={1.3} blur={20} />
        <Embers count={16} />

        <motion.div style={{ opacity: fade }} className="relative mx-auto w-full max-w-6xl px-4 sm:px-6">
          <motion.p {...rise(0.05)} className="eyebrow">Our story</motion.p>
          <h1 className="mt-4 max-w-4xl font-display text-5xl font-bold leading-[0.95] tracking-tight sm:text-7xl">
            {["A", "street-food", "classic,"].map((w, i) => (
              <motion.span key={w} {...rise(0.15 + i * 0.1)} className="mr-[0.25em] inline-block">
                {w}
              </motion.span>
            ))}
            <motion.span {...rise(0.5)} className="text-gradient inline-block pr-3">
              made with care.
            </motion.span>
          </h1>
          <motion.p {...rise(0.7)} className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
            Vegetarian food never has to trade taste for health. We took Delhi's favourite street snack, soya chaap, and gave it
            the respect it deserves: clean kitchens, fresh marinades and a hot tandoor every evening.
          </motion.p>

          <motion.div {...rise(0.85)} className="mt-10 grid max-w-2xl grid-cols-3 gap-2 sm:gap-3">
            {[
              [restaurantInfo.happyCustomers, "Happy guests"],
              [`${restaurantInfo.yearsOfService}+ yrs`, "On the grill"],
              [
                <span key="r" className="inline-flex items-center gap-1.5">
                  {restaurantInfo.rating}
                  <FiStar size={18} className="fill-saffron text-saffron" />
                </span>,
                "Average rating",
              ],
            ].map(([n, l]) => (
              <div key={l} className="glass rounded-2xl p-3 sm:p-4">
                <p className="font-display text-xl font-bold sm:text-3xl">{n}</p>
                <p className="mt-0.5 text-[11px] font-semibold text-muted sm:text-xs">{l}</p>
              </div>
            ))}
          </motion.div>
        </motion.div>
      </section>

      <Marquee items={["Soya chaap", "Paneer tikka", "Lachha paratha", "House marinades", "Pure veg", "Grilled to order"]} />

      {/* VALUES */}
      <section className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
        <Reveal className="max-w-2xl">
          <p className="eyebrow">What we stand for</p>
          <h2 className="mt-3 font-display text-4xl font-bold tracking-tight sm:text-5xl">
            Three promises, <span className="text-gradient">every plate.</span>
          </h2>
        </Reveal>
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {values.map((v, i) => (
            <Reveal key={v.t} delay={i * 0.1}>
              <article className="dark group relative h-[26rem] overflow-hidden rounded-[2rem] bg-[#0b0a09] text-fg">
                <img
                  src={v.photo.sm}
                  alt=""
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition duration-[1.2s] group-hover:scale-110"
                  style={i === 1 ? { transform: "scaleX(-1)" } : undefined}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/55 to-black/5" />
                <div className="absolute inset-0 opacity-0 transition duration-700 group-hover:opacity-100">
                  <Steam density={4} blur={14} className="absolute inset-x-[15%] top-0 h-[60%]" />
                </div>
                <div className="absolute inset-x-0 bottom-0 p-7 text-white">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-saffron via-ember-500 to-chilli shadow-[0_12px_28px_-10px_rgb(232_93_12/0.9)] transition duration-500 group-hover:-rotate-6 group-hover:scale-110">
                    <v.icon size={22} />
                  </span>
                  <p className="mt-5 font-mono text-xs text-white/50">0{i + 1}</p>
                  <h3 className="mt-1 font-display text-2xl font-bold">{v.t}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-white/70">{v.d}</p>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      {/* TIMELINE */}
      <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 pb-24 sm:px-6 lg:grid-cols-2">
        <Reveal className="relative">
          <div className="dark relative aspect-[4/5] overflow-hidden rounded-[2.25rem] bg-[#0b0a09]">
            <img src={PHOTOS.platter.src} alt={PHOTOS.platter.alt} loading="lazy" className="h-full w-full animate-ken object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 to-transparent" />
            <Steam className="absolute inset-x-[15%] top-[5%] h-[60%]" opacity={1.2} blur={18} />
            <p className="serif absolute bottom-7 left-7 right-7 text-3xl leading-tight text-white">"Cooked fresh, served fast, tracked live."</p>
          </div>
          <div className="pointer-events-none absolute -bottom-6 -right-6 -z-10 h-40 w-40 rounded-full bg-ember-500/30 blur-3xl" />
        </Reveal>
        <div>
          <Reveal>
            <p className="eyebrow">How we got here</p>
            <h2 className="mt-3 font-display text-4xl font-bold tracking-tight sm:text-5xl">
              From one grill <span className="text-gradient">to your table.</span>
            </h2>
          </Reveal>
          <ol className="relative mt-10 space-y-9 border-l border-line pl-8">
            {timeline.map((s, i) => (
              <Reveal as="li" key={s.y} delay={i * 0.1} className="relative">
                <span className="absolute -left-[2.6rem] top-0.5 grid h-5 w-5 place-items-center rounded-full bg-bg ring-1 ring-line">
                  <span className="h-2 w-2 rounded-full bg-gradient-to-br from-saffron to-chilli" />
                </span>
                <p className="font-mono text-sm font-semibold text-ember-600 dark:text-ember-400">{s.y}</p>
                <h3 className="mt-1 font-display text-xl font-bold">{s.t}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted">{s.d}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* VISIT */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6">
        <Reveal>
          <div className="dark noise relative overflow-hidden rounded-[2.25rem] bg-[#0b0a09] px-8 py-14 text-fg sm:px-12">
            <img src={PHOTOS.paratha.sm} alt="" loading="lazy" className="absolute inset-y-0 right-0 hidden h-full w-3/5 object-cover md:block" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0b0a09] via-[#0b0a09]/90 to-[#0b0a09]/20" />
            <div className="pointer-events-none absolute -left-20 -top-20 h-72 w-72 animate-glow rounded-full bg-ember-500/30 blur-[90px]" />
            <Steam density={4} className="absolute right-[10%] top-0 hidden h-[80%] w-[35%] md:block" />
            <div className="relative max-w-lg">
              <p className="eyebrow">Come hungry</p>
              <h2 className="mt-3 font-display text-4xl font-bold tracking-tight">
                Eat well, <span className="text-gradient">live well.</span>
              </h2>
              <ul className="mt-6 space-y-3 text-sm text-muted">
                <li className="flex items-start gap-3"><FiMapPin className="mt-0.5 shrink-0 text-saffron" /> <span className="capitalize">{restaurantInfo.address}</span></li>
                <li className="flex items-center gap-3"><FiClock className="shrink-0 text-saffron" /> Every evening, {restaurantInfo.openTime} – {restaurantInfo.closeTime}</li>
                <li className="flex items-center gap-3"><FiPhone className="shrink-0 text-saffron" /> {restaurantInfo.phone}</li>
              </ul>
              <Link to="/menu" className="btn-primary mt-8">
                See what's cooking <FiArrowRight />
              </Link>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
