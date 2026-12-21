import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FiX, FiCheckCircle, FiAlertTriangle, FiInfo, FiSun, FiMoon } from "react-icons/fi";
import { STATUS } from "../lib/order";
import { useTheme } from "../lib/theme";
import { imgUrl, housePhoto } from "../lib/image";
import { DishArt, IconOrb, Steam } from "./art";
import { LuUtensilsCrossed } from "react-icons/lu";

export const spring = { type: "spring", stiffness: 380, damping: 32 };
export const easeOut = [0.16, 1, 0.3, 1];

// ── Page + reveal animations ───────────────────────────
export function Page({ children, className = "" }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: easeOut }}
    >
      {children}
    </motion.div>
  );
}

export function Reveal({ children, delay = 0, y = 22, className = "", as = "div" }) {
  const M = motion[as];
  return (
    <M
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.6, delay, ease: easeOut }}
    >
      {children}
    </M>
  );
}

// ── Toasts ─────────────────────────────────────────────
const ToastCtx = createContext(() => {});
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const push = useCallback((message, tone = "info") => {
    const id = Math.random().toString(36).slice(2);
    setToasts((t) => [...t.slice(-3), { id, message, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4200);
  }, []);
  const icon = { success: FiCheckCircle, error: FiAlertTriangle, info: FiInfo };
  const tone = {
    success: "bg-leaf-600 text-white",
    error: "bg-red-600 text-white",
    info: "bg-ink text-white ring-1 ring-white/10",
  };
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 top-3 z-[100] flex flex-col items-center gap-2 px-3">
        <AnimatePresence>
          {toasts.map((t) => {
            const Icon = icon[t.tone] || FiInfo;
            return (
              <motion.div
                key={t.id}
                layout
                initial={{ opacity: 0, y: -24, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -12, scale: 0.95 }}
                transition={spring}
                className={`pointer-events-auto flex max-w-md items-center gap-2.5 rounded-2xl px-4 py-3 text-sm font-semibold shadow-2xl ${tone[t.tone] || tone.info}`}
              >
                <Icon className="shrink-0" size={17} />
                <span>{t.message}</span>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastCtx.Provider>
  );
}

// ── Modal: bottom sheet on phones, centred dialog on desktop ──
export function Modal({ open, onClose, title, subtitle, children, footer, wide = false }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && onClose?.();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  const [isDesktop, setDesktop] = useState(() => window.matchMedia("(min-width: 640px)").matches);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 640px)");
    const on = (e) => setDesktop(e.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="modal"
          className="fixed inset-0 z-[90] flex items-end justify-center bg-black/55 backdrop-blur-sm sm:items-center sm:p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}
        >
          <motion.div
            initial={isDesktop ? { opacity: 0, scale: 0.94, y: 16 } : { y: "100%" }}
            animate={isDesktop ? { opacity: 1, scale: 1, y: 0 } : { y: 0 }}
            exit={isDesktop ? { opacity: 0, scale: 0.96, y: 10 } : { y: "100%" }}
            transition={spring}
            drag={isDesktop ? false : "y"}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.5 }}
            onDragEnd={(_, info) => info.offset.y > 120 && onClose?.()}
            className={`flex max-h-[94dvh] w-full flex-col overflow-hidden rounded-t-[1.75rem] bg-surface text-fg shadow-2xl ring-1 ring-line sm:rounded-[1.75rem] ${
              wide ? "sm:max-w-5xl" : "sm:max-w-lg"
            }`}
          >
            <div className="mx-auto mt-2.5 h-1.5 w-11 shrink-0 rounded-full bg-line-strong sm:hidden" />
            <div className="flex items-start justify-between gap-3 border-b border-line px-5 py-4">
              <div className="min-w-0">
                <h3 className="truncate font-display text-xl font-bold">{title}</h3>
                {subtitle && <p className="mt-0.5 text-sm text-muted">{subtitle}</p>}
              </div>
              <button onClick={onClose} className="rounded-xl p-2 text-muted transition hover:bg-surface-2 hover:text-fg" aria-label="Close">
                <FiX size={20} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto overscroll-contain">{children}</div>
            {footer && <div className="safe-bottom border-t border-line bg-surface-2/70 px-5 pt-4">{footer}</div>}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ── Theme toggle ───────────────────────────────────────
export function ThemeToggle({ className = "" }) {
  const { theme, toggle } = useTheme();
  const dark = theme === "dark";
  return (
    <button
      onClick={toggle}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      title={dark ? "Light mode" : "Dark mode"}
      className={`relative grid h-10 w-10 place-items-center overflow-hidden rounded-xl bg-surface-2 text-fg ring-1 ring-line transition hover:ring-ember-400 ${className}`}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={theme}
          initial={{ y: 18, rotate: -90, opacity: 0 }}
          animate={{ y: 0, rotate: 0, opacity: 1 }}
          exit={{ y: -18, rotate: 90, opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          {dark ? <FiMoon size={18} className="text-amber-300" /> : <FiSun size={18} className="text-ember-500" />}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}

// ── Dish picture (photo, or generated artwork) ──
export function DishImage({ item, className = "", emojiSize = "text-3xl", rounded = "rounded-2xl", steam = false, large = false, zoom = false }) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const own = imgUrl(item?.image);
  const house = !own || failed ? housePhoto(item) : null;
  const src = own && !failed ? own : house ? (large ? house.src : house.sm) : "";
  // Shared house photos get a per-dish crop (and sometimes a mirror) so neighbours don't look identical
  let houseStyle;
  if (house && src) {
    let h = 0;
    for (const ch of item?.name || "") h = (h * 31 + ch.charCodeAt(0)) | 0;
    h = Math.abs(h);
    houseStyle = { objectPosition: `${[50, 20, 80, 35, 65][h % 5]}% ${[50, 30, 70, 40][(h >> 3) % 4]}%`, transform: (h >> 5) % 2 ? "scaleX(-1)" : undefined };
  }
  return (
    <div className={`${/\b(absolute|fixed)\b/.test(className) ? "" : "relative"} grid shrink-0 place-items-center overflow-hidden bg-surface-3 ${rounded} ${className}`}>
      {src ? (
        <>
          <img
            src={src}
            alt={item?.name || house?.alt || ""}
            loading="lazy"
            decoding="async"
            onLoad={() => setLoaded(true)}
            onError={() => (own && !failed ? setFailed(true) : null)}
            style={houseStyle}
            className={`h-full w-full object-cover transition-[opacity,transform,filter] duration-700 ease-out ${loaded ? "opacity-100 blur-0" : "opacity-0 blur-md"} ${zoom ? "group-hover:scale-110" : ""}`}
          />
          {steam && (
            <>
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/10" />
              <Steam className="absolute inset-x-[6%] -top-[6%] h-[80%]" blur={large ? 16 : 10} />
            </>
          )}
        </>
      ) : (
        <DishArt item={item} size={emojiSize} />
      )}
    </div>
  );
}

// ── Small bits ─────────────────────────────────────────
export function StatusPill({ status, className = "" }) {
  const s = STATUS[status] || STATUS.draft;
  return <span className={`chip ring-1 ${s.tone} ${className}`}>{s.short}</span>;
}

export function VegMark({ size = 14 }) {
  return (
    <span
      className="inline-flex shrink-0 items-center justify-center rounded-[3px] border-2 border-leaf-500 bg-white/80 dark:bg-transparent"
      style={{ width: size, height: size }}
      title="Pure vegetarian"
    >
      <span className="rounded-full bg-leaf-500" style={{ width: size * 0.42, height: size * 0.42 }} />
    </span>
  );
}

export function Spinner({ className = "" }) {
  return <span className={`inline-block h-5 w-5 animate-spin rounded-full border-2 border-current border-t-transparent ${className}`} />;
}

export function Switch({ checked, onChange, label, disabled }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative h-7 w-12 shrink-0 rounded-full transition-colors duration-300 disabled:opacity-50 ${checked ? "bg-leaf-500" : "bg-surface-3 ring-1 ring-line-strong"}`}
    >
      <motion.span
        layout
        transition={spring}
        className="absolute top-1 h-5 w-5 rounded-full bg-white shadow"
        style={{ left: checked ? 24 : 4 }}
      />
    </button>
  );
}

export function Logo({ compact = false, light = false }) {
  return (
    <span className="group flex items-center gap-2.5">
      <span className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-xl bg-white ring-1 ring-line transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105">
        <img src="/healthy.png" alt="" className="h-full w-full object-cover" />
      </span>
      {!compact && (
        <span className="leading-none">
          <span className={`block font-display text-lg font-extrabold ${light ? "text-white" : "text-fg"}`}>Dhanvi's</span>
          <span className="block text-[9.5px] font-extrabold uppercase tracking-[0.22em] text-leaf-600 dark:text-leaf-400">
            Eat Healthy Bites
          </span>
        </span>
      )}
    </span>
  );
}

export function EmptyState({ icon = LuUtensilsCrossed, tone = "ember", title, children, action }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center px-6 py-16 text-center"
    >
      <IconOrb icon={icon} tone={tone} size={64} className="mb-5" />
      <p className="font-display text-xl font-bold">{title}</p>
      {children && <p className="mt-1 max-w-sm text-sm text-muted">{children}</p>}
      {action && <div className="mt-5">{action}</div>}
    </motion.div>
  );
}

/** Circular countdown: green while editable, amber when locked, red when overdue */
export function TimerRing({ progress = 0, lockProgress = 2 / 3, phase, size = 96, stroke = 8, children }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const color = phase === "overdue" ? "#ef4444" : phase === "locked" ? "#f59e0b" : phase === "editable" ? "#22a447" : "#a8a29e";
  const lockAngle = lockProgress * 360 - 90;
  const lx = size / 2 + r * Math.cos((lockAngle * Math.PI) / 180);
  const ly = size / 2 + r * Math.sin((lockAngle * Math.PI) / 180);
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="currentColor" strokeOpacity="0.12" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - (phase === "overdue" ? 1 : progress))}
          style={{ transition: "stroke-dashoffset 1s linear, stroke .4s", filter: `drop-shadow(0 0 6px ${color}66)` }}
        />
      </svg>
      {phase !== "done" && phase !== "draft" && (
        <span
          className="absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-500 ring-2 ring-surface"
          style={{ left: lx, top: ly }}
          title="Edit lock"
        />
      )}
      <div className="absolute inset-0 grid place-items-center text-center">{children}</div>
    </div>
  );
}
