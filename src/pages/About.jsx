import { Link } from "react-router-dom";
import { FiArrowRight, FiStar } from "react-icons/fi";
import { LuLeaf, LuFlame, LuSprout } from "react-icons/lu";
import { IconOrb } from "../components/art";
import { restaurantInfo } from "../data/MenuItem";
import { Reveal } from "../components/ui";

const values = [
  { e: LuLeaf, tone: "leaf", t: "Pure vegetarian", d: "A 100% veg kitchen. Soya and paneer are our heroes, never an afterthought." },
  { e: LuFlame, tone: "ember", t: "Grilled to order", d: "Nothing waits under a heat lamp. Your chaap goes on the fire after you order it." },
  { e: LuSprout, tone: "amber", t: "House marinades", d: "Malai, achari, afghani, pudina: every masala is ground and mixed in our own kitchen." },
];

export default function About() {
  return (
    <div>
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute left-1/2 top-0 h-80 w-[40rem] -translate-x-1/2 rounded-full bg-ember-500/15 blur-[100px]" />
        <Reveal className="relative mx-auto max-w-3xl px-4 pb-12 pt-16 text-center sm:px-6">
          <p className="eyebrow">Our story</p>
          <h1 className="mt-3 font-display text-4xl font-extrabold leading-tight sm:text-6xl">
            A street-food classic, <span className="text-gradient pr-2 italic">made with care.</span>
          </h1>
          <p className="mt-6 text-lg leading-relaxed text-muted">
            Dhanvi's Eat Healthy Bites started with one belief: vegetarian food never has to trade taste for health. We took
            Delhi's favourite street snack, soya chaap, and gave it the respect it deserves: clean kitchens, fresh marinades
            and a hot tandoor every evening.
          </p>
        </Reveal>
      </section>

      <section className="mx-auto grid max-w-4xl gap-4 px-4 sm:grid-cols-3 sm:px-6">
        {[
          [restaurantInfo.happyCustomers, "Happy guests"],
          [`${restaurantInfo.yearsOfService}+ yrs`, "On the grill"],
          [<span key="r" className="inline-flex items-center gap-2">{restaurantInfo.rating}<FiStar size={28} className="fill-current" /></span>, "Average rating"],
        ].map(([n, l], i) => (
          <Reveal key={l} delay={i * 0.08}>
            <div className="card p-7 text-center">
              <p className="font-display text-4xl font-extrabold text-ember-500">{n}</p>
              <p className="mt-1 text-sm font-semibold text-muted">{l}</p>
            </div>
          </Reveal>
        ))}
      </section>

      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="grid gap-5 md:grid-cols-3">
          {values.map((v, i) => (
            <Reveal key={v.t} delay={i * 0.1}>
              <div className="group h-full rounded-[2rem] bg-surface-2 p-8 ring-1 ring-line transition hover:-translate-y-1">
                <div className="transition duration-300 group-hover:scale-110 group-hover:-rotate-6"><IconOrb icon={v.e} tone={v.tone} size={60} float={false} /></div>
                <h3 className="mt-5 font-display text-2xl font-bold">{v.t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{v.d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 sm:px-6">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2.25rem] bg-gradient-to-br from-leaf-600 to-leaf-800 px-8 py-14 text-white sm:px-12">
            <LuLeaf className="absolute -right-8 -top-8 animate-float text-white opacity-10" size={220} strokeWidth={1} />
            <p className="eyebrow relative text-amber-300">Our philosophy</p>
            <h2 className="relative mt-2 font-display text-4xl font-bold">Eat well, live well.</h2>
            <p className="relative mt-3 max-w-2xl text-white/85">
              No artificial colours, no shortcuts, no compromise. Just honest food, cooked fresh, served fast and tracked live
              from our kitchen to your table.
            </p>
            <Link to="/menu" className="btn relative mt-8 bg-white text-leaf-700 hover:bg-leaf-50">
              See what's cooking <FiArrowRight />
            </Link>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
