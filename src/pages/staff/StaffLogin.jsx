import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { FiArrowLeft, FiDelete } from "react-icons/fi";
import { LuConciergeBell, LuChefHat, LuKeyRound } from "react-icons/lu";
import { useAuth, homeFor } from "../../lib/auth";
import { Logo, Spinner, ThemeToggle, spring } from "../../components/ui";
import { Steam, Embers } from "../../components/art";
import { PHOTOS } from "../../lib/image";
import { useNow } from "../../lib/time";

const ROLES = [
  { id: "waiter", label: "Waiter", icon: LuConciergeBell, desc: "Take & approve orders" },
  { id: "chef", label: "Kitchen", icon: LuChefHat, desc: "Cook & complete" },
  { id: "admin", label: "Manager", icon: LuKeyRound, desc: "Menu & everything" },
];

export default function StaffLogin() {
  const { user, login } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();
  const [role, setRole] = useState("waiter");
  const [name, setName] = useState(() => localStorage.getItem("hb_staff_name") || "");
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [shake, setShake] = useState(0);
  const now = useNow(30000);

  if (user) return <Navigate to={loc.state?.from || homeFor(user.role)} replace />;

  const submit = async () => {
    if (pin.length < 4) return;
    setBusy(true);
    setError("");
    try {
      if (name) localStorage.setItem("hb_staff_name", name);
      const u = await login({ role, pin, name });
      nav(loc.state?.from || homeFor(u.role), { replace: true });
    } catch (e) {
      setError(e.message);
      setPin("");
      setShake((s) => s + 1);
    } finally {
      setBusy(false);
    }
  };

  const press = (d) => {
    if (busy) return;
    setError("");
    setPin((p) => (p + d).slice(0, 6));
  };

  const key = "h-14 rounded-2xl bg-surface text-2xl font-semibold shadow-[0_1px_0_rgb(0_0_0/0.04)] ring-1 ring-line transition hover:bg-surface-2 hover:ring-line-strong active:scale-95 sm:h-16";
  const current = ROLES.find((r) => r.id === role);

  return (
    <div className="relative min-h-dvh overflow-hidden bg-bg lg:grid lg:grid-cols-[1.1fr_1fr]">
      {/* photo panel */}
      <aside className="dark relative hidden overflow-hidden bg-[#0b0a09] text-fg lg:block">
        <img src={PHOTOS.platter.src} alt="" className="absolute inset-0 h-full w-full animate-ken object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0b0a09] via-[#0b0a09]/40 to-[#0b0a09]/30" />
        <div className="absolute inset-0 bg-gradient-to-r from-transparent to-[#0b0a09]/60" />
        <Steam className="absolute inset-x-[20%] top-[5%] h-[60%]" opacity={1.3} blur={20} />
        <Embers count={16} />
        <div className="relative flex h-full flex-col justify-between p-10 xl:p-14">
          <Logo light />
          <div>
            <p className="eyebrow">Staff only</p>
            <h2 className="mt-4 max-w-md font-display text-5xl font-bold leading-[0.95] tracking-tight xl:text-6xl">
              One kitchen, <span className="text-gradient pr-2">every order.</span>
            </h2>
            <p className="mt-5 max-w-sm text-muted">Waiters, kitchen and manager share one live board. Orders, edits and ready alerts arrive instantly.</p>
            <div className="mt-8 flex gap-3">
              {ROLES.map((r) => (
                <span key={r.id} className={`glass flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-bold transition ${role === r.id ? "text-saffron" : "text-white/70"}`}>
                  <r.icon size={14} /> {r.label}
                </span>
              ))}
            </div>
          </div>
          <p className="font-mono text-xs text-white/40">
            {new Date(now).toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" })} · {new Date(now).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
          </p>
        </div>
      </aside>

      <div className="relative">
      <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 animate-glow rounded-full bg-ember-500/20 blur-[100px]" />
      <div className="pointer-events-none absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-saffron/10 blur-[100px]" />

      {/* mobile photo band */}
      <div className="dark relative h-44 overflow-hidden bg-[#0b0a09] lg:hidden">
        <img src={PHOTOS.platter.sm} alt="" className="absolute inset-0 h-full w-full animate-ken object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0b0a09]/50 to-bg" />
        <Steam density={4} className="absolute inset-x-[20%] top-0 h-full" />
      </div>

      <div className="relative mx-auto -mt-28 flex min-h-dvh max-w-md flex-col px-5 py-5 lg:mt-0 lg:justify-center">
        <div className="flex items-center justify-between lg:absolute lg:inset-x-5 lg:top-5">
          <span className="lg:invisible"><Logo light /></span>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link to="/" className="btn-ghost px-3">
              <FiArrowLeft /> Site
            </Link>
          </div>
        </div>

        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mt-12 lg:mt-0">
          <h1 className="font-display text-4xl font-bold tracking-tight">
            Staff <span className="text-gradient pr-1">sign in</span>
          </h1>
          <p className="mt-1 text-sm text-muted">Choose your station and enter your PIN.</p>
        </motion.div>

        <div className="mt-6 grid grid-cols-3 gap-2">
          {ROLES.map((r, i) => (
            <motion.button
              key={r.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08 * i }}
              whileTap={{ scale: 0.96 }}
              onClick={() => {
                setRole(r.id);
                setPin("");
                setError("");
              }}
              className={`relative overflow-hidden rounded-2xl p-3 text-left ring-1 transition ${role === r.id ? "text-white ring-transparent shadow-[0_14px_30px_-14px_rgb(232_93_12/0.9)]" : "bg-surface ring-line hover:ring-line-strong"}`}
            >
              {role === r.id && <motion.span layoutId="role" transition={spring} className="absolute inset-0 bg-gradient-to-br from-saffron via-ember-500 to-chilli" />}
              <span className={`relative grid h-9 w-9 place-items-center rounded-xl ${role === r.id ? "bg-white/20" : "bg-ember-500/12 text-ember-600 dark:text-ember-400"}`}><r.icon size={19} /></span>
              <span className="relative mt-2 block text-sm font-bold">{r.label}</span>
              <span className={`relative block text-[10px] leading-tight ${role === r.id ? "text-white/80" : "text-muted"}`}>{r.desc}</span>
            </motion.button>
          ))}
        </div>

        <input
          className="input mt-4"
          placeholder="Your name (shown on orders)"
          value={name}
          maxLength={30}
          onChange={(e) => setName(e.target.value)}
        />

        <form
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
          className="card mt-5 p-4 sm:p-5"
        >
          <p className="text-center text-xs font-semibold text-faint">{current.label} PIN</p>
          <motion.div key={shake} animate={shake ? { x: [0, -12, 12, -8, 8, 0] } : {}} transition={{ duration: 0.4 }} className="mt-3 flex justify-center gap-3">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <motion.span
                key={i}
                animate={{ scale: i < pin.length ? 1.2 : 1 }}
                transition={spring}
                className={`h-3.5 w-3.5 rounded-full transition-colors ${i < pin.length ? "bg-gradient-to-br from-saffron to-chilli shadow-[0_0_12px_rgb(255_122_26/0.7)]" : "bg-surface-3"} ${i >= 4 && i >= pin.length ? "opacity-50" : ""}`}
              />
            ))}
          </motion.div>
          <input
            className="sr-only"
            autoFocus
            inputMode="numeric"
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 6))}
            aria-label="PIN"
          />
          <p className="mt-3 h-5 text-center text-sm font-semibold text-red-500">{error}</p>

          <div className="mt-2 grid grid-cols-3 gap-2.5 sm:gap-3">
            {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => (
              <button type="button" key={d} onClick={() => press(d)} className={key}>
                {d}
              </button>
            ))}
            <button type="button" onClick={() => setPin((p) => p.slice(0, -1))} className="grid h-14 place-items-center rounded-2xl text-muted transition hover:bg-surface-2 active:scale-95 sm:h-16" aria-label="Delete">
              <FiDelete size={22} />
            </button>
            <button type="button" onClick={() => press("0")} className={key}>
              0
            </button>
            <button type="submit" disabled={pin.length < 4 || busy} className="btn-primary h-14 rounded-2xl text-sm sm:h-16">
              {busy ? <Spinner /> : "Enter"}
            </button>
          </div>
        </form>
      </div>
      </div>
    </div>
  );
}
