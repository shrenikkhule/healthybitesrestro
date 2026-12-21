import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useOutlet } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { HiMenuAlt3, HiX } from "react-icons/hi";
import { FiMapPin, FiPhone, FiClock, FiArrowRight, FiHome, FiBookOpen, FiSearch, FiInfo } from "react-icons/fi";
import { FaInstagram, FaWhatsapp } from "react-icons/fa";
import { restaurantInfo } from "../data/MenuItem";
import { Logo, ThemeToggle, spring } from "./ui";

const links = [
  { to: "/", label: "Home", icon: FiHome },
  { to: "/menu", label: "Menu", icon: FiBookOpen },
  { to: "/about", label: "Our Story", icon: FiInfo },
  { to: "/track", label: "Track", icon: FiSearch },
];

function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => {
    setOpen(false);
  }, [pathname]);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  // Pages with a full-bleed photo hero get a dark, see-through bar until you scroll
  const overHero = !scrolled && !open && (pathname === "/" || ["/menu", "/about", "/track"].some((p) => pathname.startsWith(p)));
  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-500 ${overHero ? "dark" : ""} ${
        scrolled ? "bg-bg/75 shadow-[0_10px_30px_-18px_rgb(0_0_0/0.45)] ring-1 ring-line backdrop-blur-2xl backdrop-saturate-150" : "bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link to="/" aria-label="Home">
          <Logo light={overHero} />
        </Link>
        <nav className="hidden items-center gap-1 rounded-full bg-surface/70 p-1 ring-1 ring-line backdrop-blur md:flex">
          {links.slice(0, 3).map((l) => {
            const active = l.to === "/" ? pathname === "/" : pathname.startsWith(l.to);
            return (
              <NavLink key={l.to} to={l.to} className={`relative rounded-full px-4 py-1.5 text-sm font-bold transition ${active ? "text-white" : "text-muted hover:text-fg"}`}>
                {active && <motion.span layoutId="nav-pill" transition={spring} className="absolute inset-0 rounded-full bg-gradient-to-br from-saffron via-ember-500 to-chilli shadow-[0_6px_16px_-6px_rgb(232_93_12/0.9)]" />}
                <span className="relative">{l.label}</span>
              </NavLink>
            );
          })}
        </nav>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link to="/track" className="btn-primary hidden sm:inline-flex">
            Track order <FiArrowRight />
          </Link>
          <button
            className="grid h-10 w-10 place-items-center rounded-xl bg-surface-2 ring-1 ring-line md:hidden"
            onClick={() => setOpen((o) => !o)}
            aria-label="Menu"
            aria-expanded={open}
          >
            {open ? <HiX size={22} /> : <HiMenuAlt3 size={22} />}
          </button>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden border-t border-line bg-bg/95 backdrop-blur-xl md:hidden"
          >
            <div className="space-y-1 px-4 pb-5 pt-2">
              {links.map((l, i) => (
                <motion.div key={l.to} initial={{ x: -16, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.04 * i }}>
                  <NavLink
                    to={l.to}
                    end
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-2xl px-4 py-3.5 font-bold transition ${isActive ? "bg-ember-500/10 text-ember-600 dark:text-ember-300" : "text-fg hover:bg-surface-2"}`
                    }
                  >
                    <l.icon /> {l.label}
                  </NavLink>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

function Footer() {
  return (
    <footer className="relative mt-24 overflow-hidden bg-[#0b0a09] text-white/70">
      <div className="h-px bg-gradient-to-r from-transparent via-ember-500/70 to-transparent" />
      <div className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-ember-500/15 blur-3xl" />
      <div className="relative mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:grid-cols-2 sm:px-6 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo light />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/50">
            {restaurantInfo.tagline}. Fresh, smoky and 100% vegetarian, grilled to order every evening.
          </p>
          <div className="mt-5 flex gap-2">
            {[FaInstagram, FaWhatsapp].map((Icon, i) => (
              <a key={i} href="#" aria-label={i ? "WhatsApp" : "Instagram"} className="grid h-10 w-10 place-items-center rounded-full bg-white/5 ring-1 ring-white/10 transition hover:-translate-y-0.5 hover:bg-ember-500">
                <Icon size={16} />
              </a>
            ))}
          </div>
        </div>
        <div>
          <p className="mb-4 text-sm font-bold text-white">Visit us</p>
          <ul className="space-y-3 text-sm text-white/55">
            <li className="flex gap-2.5">
              <FiMapPin className="mt-0.5 shrink-0 text-ember-400" />
              <span className="capitalize">{restaurantInfo.address}</span>
            </li>
            <li className="flex gap-2.5">
              <FiClock className="mt-0.5 shrink-0 text-ember-400" />
              {restaurantInfo.openTime} – {restaurantInfo.closeTime}
            </li>
            <li className="flex gap-2.5">
              <FiPhone className="mt-0.5 shrink-0 text-ember-400" />
              <a href={`tel:${restaurantInfo.phone.replace(/\s/g, "")}`} className="hover:text-white">{restaurantInfo.phone}</a>
            </li>
          </ul>
        </div>
        <div>
          <p className="mb-4 text-sm font-bold text-white">Explore</p>
          <ul className="space-y-2.5 text-sm">
            {[["/menu", "Full menu"], ["/track", "Track your order"], ["/about", "Our story"], ["/staff", "Staff login"]].map(([to, l]) => (
              <li key={to}>
                <Link className="inline-block transition hover:translate-x-1 hover:text-ember-400" to={to}>{l}</Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="relative border-t border-white/10 py-5 text-center text-xs text-white/35">
        © {new Date().getFullYear()} Dhanvi's Eat Healthy Bites · Pure Veg
      </div>
    </footer>
  );
}

export default function SiteLayout() {
  const { pathname } = useLocation();
  const outlet = useOutlet();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);
  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip">
      <Navbar />
      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          >
            {outlet}
          </motion.div>
        </AnimatePresence>
      </main>
      <Footer />
    </div>
  );
}
