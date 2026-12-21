import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { FiArrowRight } from "react-icons/fi";
import { LuReceipt, LuConciergeBell, LuFlame, LuBellRing } from "react-icons/lu";
import { api } from "../lib/api";
import { PHOTOS } from "../lib/image";
import { Steam, Embers } from "../components/art";
import { Spinner } from "../components/ui";

const steps = [
  { icon: LuConciergeBell, t: "Waiter confirms", d: "Your order goes to the kitchen" },
  { icon: LuFlame, t: "On the tandoor", d: "Watch the live 15-minute timer" },
  { icon: LuBellRing, t: "Ready to eat", d: "This page tells you the moment it's done" },
];

export default function Track() {
  const nav = useNavigate();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [shake, setShake] = useState(0);

  const submit = async (e) => {
    e.preventDefault();
    const c = code.trim().toUpperCase();
    if (c.length < 4) {
      setShake((s) => s + 1);
      return setError("Enter the code your waiter gave you");
    }
    setBusy(true);
    setError("");
    try {
      await api(`/track/${c}`);
      nav(`/order/${c}`);
    } catch (err) {
      setError(err.message);
      setShake((s) => s + 1);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="dark relative -mt-16 -mb-24 flex min-h-[100svh] items-center overflow-hidden bg-[#0b0a09] pb-24 pt-28 text-fg">
      <img src={PHOTOS.platter.src} alt="" className="absolute inset-0 h-full w-full animate-ken object-cover opacity-70" />
      <div className="absolute inset-0 bg-gradient-to-b from-[#0b0a09]/70 via-[#0b0a09]/75 to-[#0b0a09]" />
      <div className="pointer-events-none absolute left-1/2 top-1/3 h-96 w-96 -translate-x-1/2 animate-glow rounded-full bg-ember-500/25 blur-[110px]" />
      <Steam className="absolute inset-x-[20%] top-0 h-[60%]" opacity={1.2} blur={22} />
      <Embers count={14} />

      <div className="relative mx-auto w-full max-w-md px-4">
        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="glass rounded-[2rem] p-6 text-center shadow-[0_40px_80px_-30px_rgb(0_0_0/0.8)] sm:p-8"
        >
          <motion.div
            initial={{ scale: 0, rotate: -20 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 18, delay: 0.2 }}
            className="mx-auto grid h-20 w-20 place-items-center rounded-[1.5rem] bg-gradient-to-br from-saffron via-ember-500 to-chilli text-white shadow-[0_24px_50px_-16px_rgb(232_93_12/0.9)]"
          >
            <LuReceipt size={36} strokeWidth={1.75} />
          </motion.div>
          <h1 className="mt-6 font-display text-4xl font-bold tracking-tight sm:text-5xl">
            Track your <span className="text-gradient pr-1">order</span>
          </h1>
          <p className="mt-3 text-sm text-muted">Enter the 6-character code from your waiter, or scan the QR code on their phone.</p>

          <form onSubmit={submit} className="mt-8">
            <motion.div key={shake} animate={shake ? { x: [0, -10, 10, -6, 6, 0] } : {}} transition={{ duration: 0.4 }}>
              <input
                className="input border-white/10 bg-black/40 py-4 text-center font-mono text-3xl font-bold uppercase tracking-[0.4em] text-white placeholder:tracking-[0.4em] placeholder:text-white/20 focus:border-saffron sm:text-4xl"
                placeholder="K7P2QX"
                maxLength={8}
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/[^a-z0-9]/gi, "").toUpperCase())}
                autoFocus
                autoComplete="off"
                aria-label="Order code"
              />
            </motion.div>
            <p className="mt-3 min-h-5 text-sm font-semibold text-red-400">{error}</p>
            <button className="btn-primary mt-2 w-full py-4 text-base" disabled={busy}>
              {busy ? <Spinner /> : <>See my order <FiArrowRight /></>}
            </button>
          </form>
        </motion.div>

        <ol className="mt-6 grid grid-cols-3 gap-2">
          {steps.map((s, i) => (
            <motion.li
              key={s.t}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 + i * 0.1, duration: 0.6 }}
              className="glass rounded-2xl p-3 text-center"
            >
              <span className="mx-auto grid h-9 w-9 place-items-center rounded-xl bg-white/10 text-saffron">
                <s.icon size={17} />
              </span>
              <p className="mt-2 text-xs font-bold text-white">{s.t}</p>
              <p className="mt-0.5 text-[10px] leading-snug text-white/55">{s.d}</p>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}
