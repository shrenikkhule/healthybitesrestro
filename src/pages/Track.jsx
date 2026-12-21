import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { FiArrowRight } from "react-icons/fi";
import { LuReceipt } from "react-icons/lu";
import { api } from "../lib/api";
import { Spinner } from "../components/ui";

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
    <section className="relative overflow-hidden">
      <div className="pointer-events-none absolute left-1/2 top-10 h-72 w-72 -translate-x-1/2 rounded-full bg-ember-500/20 blur-[90px]" />
      <div className="relative mx-auto flex max-w-md flex-col items-center px-4 py-16 text-center sm:py-24">
        <motion.div
          initial={{ scale: 0, rotate: -20 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 18 }}
          className="grid h-24 w-24 place-items-center rounded-[1.75rem] bg-gradient-to-br from-ember-400 to-ember-600 text-white shadow-[0_24px_50px_-16px_rgb(242_84_27/0.7)]"
        >
          <LuReceipt size={42} strokeWidth={1.75} />
        </motion.div>
        <h1 className="mt-7 font-display text-4xl font-extrabold sm:text-5xl">Track your order</h1>
        <p className="mt-3 text-muted">Enter the 6-character code from your waiter, or scan the QR code on their phone.</p>
        <form onSubmit={submit} className="mt-9 w-full">
          <motion.div key={shake} animate={shake ? { x: [0, -10, 10, -6, 6, 0] } : {}} transition={{ duration: 0.4 }}>
            <input
              className="input py-4 text-center font-mono text-3xl font-bold uppercase tracking-[0.45em] placeholder:tracking-[0.45em] sm:text-4xl"
              placeholder="K7P2QX"
              maxLength={8}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/[^a-z0-9]/gi, "").toUpperCase())}
              autoFocus
              autoComplete="off"
              aria-label="Order code"
            />
          </motion.div>
          {error && <p className="mt-3 text-sm font-semibold text-red-500">{error}</p>}
          <button className="btn-primary mt-5 w-full py-4 text-base" disabled={busy}>
            {busy ? <Spinner /> : <>See my order <FiArrowRight /></>}
          </button>
        </form>
      </div>
    </section>
  );
}
