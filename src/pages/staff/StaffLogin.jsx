import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { FiArrowLeft, FiDelete } from "react-icons/fi";
import { LuConciergeBell, LuChefHat, LuKeyRound } from "react-icons/lu";
import { useAuth, homeFor } from "../../lib/auth";
import { Logo, Spinner, ThemeToggle, spring } from "../../components/ui";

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

  const key = "h-14 rounded-2xl bg-surface text-2xl font-bold ring-1 ring-line transition hover:bg-surface-2 active:scale-95 sm:h-16";

  return (
    <div className="relative min-h-dvh overflow-hidden bg-bg">
      <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-ember-500/20 blur-[100px]" />
      <div className="pointer-events-none absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-leaf-500/15 blur-[100px]" />
      <div className="relative mx-auto flex min-h-dvh max-w-md flex-col px-5 py-5">
        <div className="flex items-center justify-between">
          <Logo />
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link to="/" className="btn-ghost px-3">
              <FiArrowLeft /> Site
            </Link>
          </div>
        </div>

        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mt-8">
          <h1 className="font-display text-4xl font-bold">Staff sign in</h1>
          <p className="mt-1 text-sm text-muted">Choose your station and enter your PIN.</p>
        </motion.div>

        <div className="mt-6 grid grid-cols-3 gap-2">
          {ROLES.map((r) => (
            <button
              key={r.id}
              onClick={() => {
                setRole(r.id);
                setPin("");
                setError("");
              }}
              className={`relative overflow-hidden rounded-2xl p-3 text-left ring-1 transition ${role === r.id ? "text-white ring-ember-500" : "bg-surface ring-line hover:ring-line-strong"}`}
            >
              {role === r.id && <motion.span layoutId="role" transition={spring} className="absolute inset-0 bg-gradient-to-br from-ember-500 to-ember-700" />}
              <span className={`relative grid h-9 w-9 place-items-center rounded-xl ${role === r.id ? "bg-white/20" : "bg-ember-500/12 text-ember-600 dark:text-ember-400"}`}><r.icon size={19} /></span>
              <span className="relative mt-1 block text-sm font-bold">{r.label}</span>
              <span className={`relative block text-[10px] leading-tight ${role === r.id ? "text-white/75" : "text-muted"}`}>{r.desc}</span>
            </button>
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
          className="mt-7"
        >
          <motion.div key={shake} animate={shake ? { x: [0, -12, 12, -8, 8, 0] } : {}} transition={{ duration: 0.4 }} className="flex justify-center gap-3">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <motion.span
                key={i}
                animate={{ scale: i < pin.length ? 1.15 : 1 }}
                className={`h-3.5 w-3.5 rounded-full transition-colors ${i < pin.length ? "bg-ember-500" : "bg-surface-3"} ${i >= 4 ? "opacity-60" : ""}`}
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
            <button type="button" onClick={() => setPin((p) => p.slice(0, -1))} className="grid h-14 place-items-center rounded-2xl text-muted hover:bg-surface-2 sm:h-16" aria-label="Delete">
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
  );
}
