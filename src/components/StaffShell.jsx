import { Link, NavLink, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { FiLogOut, FiVolume2, FiVolumeX } from "react-icons/fi";
import { useAuth } from "../lib/auth";
import { useNow } from "../lib/time";
import { Embers, Steam } from "./art";
import { Logo, ThemeToggle, spring, easeOut } from "./ui";

const ADMIN_TABS = [
  { to: "/manager", label: "Manager" },
  { to: "/waiter", label: "Waiter" },
  { to: "/kitchen", label: "Kitchen" },
];

const ROLE_LABEL = { waiter: "Waiter", chef: "Kitchen", admin: "Manager" };

function AdminTabs({ className = "", id }) {
  const { pathname } = useLocation();
  return (
    <nav className={`flex gap-1 rounded-2xl bg-surface-2/80 p-1 ring-1 ring-line ${className}`}>
      {ADMIN_TABS.map((t) => {
        const active = pathname.startsWith(t.to);
        return (
          <NavLink key={t.to} to={t.to} className={`relative flex-1 rounded-xl px-3 py-1.5 text-center text-sm font-bold transition ${active ? "text-white" : "text-muted hover:text-fg"}`}>
            {active && (
              <motion.span
                layoutId={`staff-tab-${id}`}
                transition={spring}
                className="absolute inset-0 rounded-xl bg-gradient-to-br from-saffron via-ember-500 to-chilli shadow-[0_6px_16px_-6px_rgb(232_93_12/0.9)]"
              />
            )}
            <span className="relative">{t.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );
}

export default function StaffShell({ connected, sound, onToggleSound, actions, children }) {
  const { user, logout } = useAuth();
  const iconBtn = "grid h-10 w-10 place-items-center rounded-xl text-muted ring-1 ring-transparent transition hover:bg-surface-2 hover:text-fg hover:ring-line";
  const initials = (user?.name || ROLE_LABEL[user?.role] || "?")
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="relative min-h-dvh overflow-x-clip bg-bg">
      {/* ambient glow behind every staff screen */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full bg-ember-500/[0.09] blur-[120px]" />
        <div className="absolute -bottom-40 -left-40 h-[460px] w-[460px] rounded-full bg-leaf-500/[0.07] blur-[120px]" />
        <div className="grain absolute inset-0 opacity-40" />
      </div>

      <header className="sticky top-0 z-40 bg-bg/75 backdrop-blur-2xl backdrop-saturate-150">
        <div className="mx-auto flex h-16 max-w-[1600px] items-center gap-3 px-3 sm:px-5">
          <Link to="/" className="shrink-0" title="Website">
            <Logo compact />
          </Link>
          <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:flex-none">
            <span className="hidden h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-saffron to-chilli text-xs font-extrabold text-white shadow-[0_6px_14px_-6px_rgb(232_93_12/0.9)] sm:grid">
              {initials}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold leading-tight">{user?.name}</p>
              <p className="flex items-center gap-1.5 text-[11px] font-semibold text-muted">
                <span className="relative flex h-2 w-2">
                  {connected && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-leaf-400 opacity-60" />}
                  <span className={`relative inline-flex h-2 w-2 rounded-full ${connected === false ? "bg-red-500" : "bg-leaf-500"}`} />
                </span>
                {ROLE_LABEL[user?.role]} · {connected === undefined ? "Online" : connected ? "Live" : "Reconnecting…"}
              </p>
            </div>
          </div>
          {user?.role === "admin" && <AdminTabs id="desk" className="mx-auto hidden w-80 md:flex" />}
          <div className="ml-auto flex items-center gap-1">
            {actions}
            {onToggleSound && (
              <button onClick={onToggleSound} className={`${iconBtn} ${sound ? "text-leaf-600 dark:text-leaf-400" : ""}`} title={sound ? "Sound on" : "Sound off"} aria-label="Toggle sound">
                {sound ? <FiVolume2 size={18} /> : <FiVolumeX size={18} />}
              </button>
            )}
            <ThemeToggle />
            <button onClick={logout} className={iconBtn} title="Log out" aria-label="Log out">
              <FiLogOut size={18} />
            </button>
          </div>
        </div>
        {user?.role === "admin" && <AdminTabs id="mob" className="mx-3 mb-2 md:hidden" />}
        <div className="h-px bg-gradient-to-r from-transparent via-ember-500/50 to-transparent" />
      </header>
      <div className="relative">{children}</div>
    </div>
  );
}

function greeting(h) {
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

/** Photo banner with steam, live clock and stat tiles, shown at the top of the waiter and kitchen screens */
export function StaffHero({ photo, eyebrow, title, stats = [], action, children }) {
  const { user } = useAuth();
  const t = useNow(1000);
  const d = new Date(t);
  const first = (user?.name || "").split(/\s+/)[0];

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: easeOut }}
      className="dark relative overflow-hidden rounded-[2rem] bg-[#0b0a09] text-white ring-1 ring-white/10 shadow-[0_30px_60px_-30px_rgb(0_0_0/0.7)]"
    >
      {photo && <img src={photo} alt="" className="absolute inset-0 h-full w-full animate-ken object-cover opacity-70" />}
      <div className="absolute inset-0 bg-gradient-to-r from-[#0b0a09] via-[#0b0a09]/85 to-[#0b0a09]/25" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0b0a09]/90 via-transparent to-transparent" />
      <Steam className="absolute right-[4%] top-0 h-[90%] w-1/2" blur={18} opacity={1.2} />
      <Embers className="absolute inset-y-0 right-0 w-1/2" count={10} />

      <div className="relative p-5 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="eyebrow">{eyebrow}</p>
            <h1 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">
              {title || (
                <>
                  {greeting(d.getHours())}
                  {first ? (
                    <>
                      , <span className="text-gradient">{first}</span>
                    </>
                  ) : null}
                </>
              )}
            </h1>
            <p className="mt-1 text-sm text-white/55">
              {d.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}
              <span className="mx-2 text-white/25">·</span>
              <span className="font-mono tabular-nums text-white/80">{d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}</span>
            </p>
          </div>
          {action}
        </div>

        {stats.length > 0 && (
          <div className={`mt-6 grid grid-cols-2 gap-2.5 sm:gap-3 ${stats.length > 3 ? "lg:grid-cols-4" : "sm:grid-cols-3"}`}>
            {stats.map((s, i) => (
              <motion.button
                key={s.label}
                type="button"
                onClick={s.onClick}
                disabled={!s.onClick}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 + i * 0.06, duration: 0.5, ease: easeOut }}
                className={`glass group relative overflow-hidden rounded-2xl p-3.5 text-left transition sm:p-4 ${s.onClick ? "hover:bg-white/15" : "cursor-default"} ${s.active ? "ring-2 ring-white/40" : ""}`}
              >
                {s.alert && <span className="absolute inset-0 animate-pulse bg-red-500/20" />}
                <div className="relative flex items-center gap-3">
                  <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${s.tone || "bg-white/10 text-white"}`}>
                    <s.icon size={18} />
                  </span>
                  <div className="min-w-0">
                    <motion.p key={String(s.value)} initial={{ y: -8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="truncate font-sans text-2xl font-bold leading-none">
                      {s.value}
                    </motion.p>
                    <p className="mt-1 truncate text-[11px] font-semibold uppercase tracking-wider text-white/55">{s.label}</p>
                  </div>
                </div>
              </motion.button>
            ))}
          </div>
        )}
        {children}
      </div>
    </motion.section>
  );
}
