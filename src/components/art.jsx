import { motion } from "framer-motion";
import { LuFlame, LuLayers, LuLayoutGrid, LuSparkles, LuWheat, LuUtensilsCrossed, LuStar, LuMilk, LuLeaf, LuDroplet, LuSoup, LuZap, LuCookingPot, LuCroissant } from "react-icons/lu";

// ── Category icons (line icons instead of emoji) ──
const CAT_ICON = {
  soya: LuFlame,
  paneer: LuLayers,
  mix: LuLayoutGrid,
  "healthy bites special": LuSparkles,
  roti: LuWheat,
};
export const catIconFor = (c) => CAT_ICON[c] || LuUtensilsCrossed;

export function CatIcon({ category, size = 16, className = "" }) {
  const Icon = catIconFor(category);
  return <Icon size={size} className={className} strokeWidth={2} />;
}

// Pick an icon from the dish's flavour words, so covers in one category still differ
const FLAVOUR_ICON = [
  [/malai|cream|afgan|afghan|white|kesar/i, LuMilk],
  [/pudina|mint|hariyali|green|haryali/i, LuLeaf],
  [/achar|tangy|lemon|nimbu/i, LuDroplet],
  [/masala|spicy|chilli|chili|peri|lal/i, LuZap],
  [/gravy|curry|butter|makhani|kadhai|kadai/i, LuSoup],
  [/irani|special|royal|shahi/i, LuSparkles],
  [/naan|kulcha|lachha|paratha/i, LuCroissant],
  [/roti|tandoori roti|rumali/i, LuWheat],
  [/tandoor|tikka|grill/i, LuFlame],
  [/handi|pot|biryani/i, LuCookingPot],
];
export function iconForDish(item) {
  const hit = FLAVOUR_ICON.find(([re]) => re.test(item?.name || ""));
  return hit ? hit[1] : catIconFor(item?.category);
}

// ── Generated dish artwork, used when a dish has no photo ──
const PALETTES = [
  ["#ff8a4c", "#c2370f", "#ffd2b0"], // ember
  ["#f7b941", "#d4620c", "#ffe6a8"], // saffron
  ["#47c574", "#0f6b3a", "#c9f2d6"], // leaf
  ["#d4527a", "#6d1d42", "#ffd0de"], // beet
  ["#38b2ac", "#134e5e", "#c7f1ee"], // mint
  ["#b77a4a", "#4b2617", "#f2d7c0"], // cocoa
];

function hash(s = "") {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

export function paletteFor(item) {
  return PALETTES[hash(item?.name || item?.category || "") % PALETTES.length];
}

const ICON_PX = { "text-lg": 16, "text-xl": 18, "text-2xl": 20, "text-3xl": 26, "text-4xl": 30, "text-5xl": 38, "text-6xl": 46 };

/** Abstract plate artwork: gradient, light, concentric rings, grain and the category icon. */
export function DishArt({ item, size = "text-3xl" }) {
  const [a, b, c] = paletteFor(item);
  const px = ICON_PX[size] || 26;
  const large = px >= 38;
  const angle = hash(item?.name) % 360;
  const Icon = iconForDish(item);
  return (
    <div className="absolute inset-0 overflow-hidden" style={{ background: `linear-gradient(${135 + (angle % 60)}deg, ${a}, ${b})` }}>
      <div className="absolute inset-0" style={{ background: `radial-gradient(120% 90% at 20% 10%, ${c}66, transparent 55%)` }} />
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden>
        <g fill="none" stroke="#fff" strokeOpacity="0.16">
          <circle cx="50" cy="50" r="22" strokeWidth="0.8" />
          <circle cx="50" cy="50" r="32" strokeWidth="0.5" />
          {large && <circle cx="50" cy="50" r="44" strokeWidth="0.4" strokeDasharray="1.5 2.5" />}
        </g>
        {large && (
          <g fill="#fff" fillOpacity="0.22">
            {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
              const t = ((angle + i * 45) * Math.PI) / 180;
              return <circle key={i} cx={50 + Math.cos(t) * 38} cy={50 + Math.sin(t) * 38} r={i % 2 ? 0.9 : 1.5} />;
            })}
          </g>
        )}
      </svg>
      <div className="absolute inset-0 grid place-items-center">
        <span
          className="grid place-items-center rounded-full bg-white/15 text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.35),0_10px_30px_-10px_rgb(0_0_0/0.45)] ring-1 ring-white/25 backdrop-blur-[2px]"
          style={{ width: px * 1.9, height: px * 1.9 }}
        >
          <Icon size={px} strokeWidth={1.75} />
        </span>
      </div>
      <div className="grain absolute inset-0 opacity-30 mix-blend-overlay" />
    </div>
  );
}

// ── Rating stars ──
export function Stars({ value = 5, size = 14, className = "" }) {
  return (
    <span className={`inline-flex gap-0.5 ${className}`} aria-label={`${value} out of 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <LuStar key={i} size={size} className={i <= Math.round(value) ? "fill-amber-400 text-amber-400" : "text-line-strong"} />
      ))}
    </span>
  );
}

// ── Glowing icon tile for empty states and heroes ──
export function IconOrb({ icon: Icon, size = 64, tone = "ember", float = true, className = "" }) {
  const tones = {
    ember: "from-ember-400 to-ember-700 shadow-[0_20px_50px_-15px_rgb(232_93_12/0.7)]",
    leaf: "from-leaf-400 to-leaf-700 shadow-[0_20px_50px_-15px_rgb(34_164_71/0.7)]",
    amber: "from-amber-300 to-amber-600 shadow-[0_20px_50px_-15px_rgb(245_158_11/0.7)]",
    slate: "from-stone-400 to-stone-700 shadow-[0_20px_50px_-15px_rgb(68_64_60/0.6)]",
  };
  return (
    <div className={`${/\babsolute\b/.test(className) ? "" : "relative"} ${float ? "animate-float" : ""} ${className}`} style={{ width: size, height: size }}>
      <div className={`absolute inset-0 rounded-[30%] bg-gradient-to-br ${tones[tone] || tones.ember}`} />
      <div className="absolute inset-[1px] rounded-[30%] bg-gradient-to-b from-white/30 to-transparent" />
      <div className="absolute inset-0 grid place-items-center text-white">
        <Icon size={size * 0.44} strokeWidth={1.9} />
      </div>
    </div>
  );
}

// ── Celebration burst made of shapes, not emoji ──
const BURST = ["#ff6a2b", "#ffc247", "#3ccf6e", "#ffffff", "#ff9fb8"];
export function Confetti({ count = 26 }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {Array.from({ length: count }).map((_, k) => {
        const left = (k * 37) % 100;
        const w = k % 3 === 0 ? 6 : 8;
        const h = k % 3 === 0 ? 6 : k % 2 ? 14 : 4;
        return (
          <motion.span
            key={k}
            className="absolute top-0 block"
            style={{ left: `${left}%`, width: w, height: h, background: BURST[k % BURST.length], borderRadius: k % 3 === 0 ? 999 : 2 }}
            initial={{ y: -30, opacity: 0, rotate: 0 }}
            animate={{ y: [-30, 360], opacity: [0, 1, 1, 0], rotate: (k % 2 ? 1 : -1) * 540, x: [(k % 5) * 6 - 12, (k % 7) * -5 + 15] }}
            transition={{ duration: 2.6 + (k % 5) * 0.35, delay: (k % 9) * 0.18, repeat: Infinity, repeatDelay: 0.8, ease: "easeIn" }}
          />
        );
      })}
    </div>
  );
}

// ── Rising steam: soft blurred wisps that drift up, sway and fade ──
const WISPS = [
  { l: 18, w: 16, d: 0, t: 5.6, x: 14, o: 0.5 },
  { l: 34, w: 20, d: 1.4, t: 6.4, x: -18, o: 0.62 },
  { l: 50, w: 18, d: 2.9, t: 5.2, x: 12, o: 0.55 },
  { l: 63, w: 22, d: 0.7, t: 6.8, x: -10, o: 0.6 },
  { l: 76, w: 15, d: 3.6, t: 5.8, x: 16, o: 0.45 },
  { l: 42, w: 26, d: 4.4, t: 7.2, x: -14, o: 0.4 },
  { l: 26, w: 14, d: 5.2, t: 6, x: 8, o: 0.42 },
];
/**
 * Place inside a relatively positioned box that sits over a hot dish.
 * density 1–7 wisps; blur in px scales the softness.
 */
export function Steam({ className = "absolute inset-x-[8%] -top-[12%] h-[85%]", density = 7, blur = 14, speed = 1, opacity = 1 }) {
  return (
    <div className={`steam pointer-events-none select-none ${className}`} aria-hidden>
      {WISPS.slice(0, density).map((w, i) => (
        <span
          key={i}
          className="absolute bottom-0 block rounded-[50%] mix-blend-screen will-change-transform"
          style={{
            left: `${w.l - w.w / 2}%`,
            width: `${w.w}%`,
            height: "70%",
            background: "radial-gradient(ellipse 50% 55% at 50% 60%, rgb(255 255 255 / 0.9), rgb(255 255 255 / 0.35) 45%, transparent 72%)",
            filter: `blur(${blur}px)`,
            transformOrigin: "50% 100%",
            animation: `steam ${w.t / speed}s cubic-bezier(0.37, 0, 0.36, 1) ${w.d / speed}s infinite`,
            opacity: 0,
            "--steam-x": `${w.x}px`,
            "--steam-o": w.o * opacity,
          }}
        />
      ))}
    </div>
  );
}

// ── Glowing tandoor sparks drifting upward ──
export function Embers({ count = 18, className = "absolute inset-0" }) {
  return (
    <div className={`steam pointer-events-none overflow-hidden ${className}`} aria-hidden>
      {Array.from({ length: count }).map((_, i) => {
        const size = 2 + (i % 4);
        return (
          <motion.span
            key={i}
            className="absolute bottom-0 block rounded-full"
            style={{
              left: `${(i * 53 + 7) % 100}%`,
              width: size,
              height: size,
              background: i % 3 ? "#ffb53d" : "#ff7a1a",
              boxShadow: `0 0 ${size * 3}px ${size}px rgb(255 140 40 / 0.55)`,
            }}
            initial={{ y: 0, opacity: 0 }}
            animate={{ y: [0, -260 - (i % 5) * 70], x: [0, (i % 2 ? 1 : -1) * (12 + (i % 6) * 6), (i % 2 ? -1 : 1) * 8], opacity: [0, 1, 0.8, 0] }}
            transition={{ duration: 4.5 + (i % 5) * 0.9, delay: (i * 0.37) % 5, repeat: Infinity, ease: "easeOut" }}
          />
        );
      })}
    </div>
  );
}

// ── Endless scrolling ticker ──
export function Marquee({ items, className = "" }) {
  const row = [...items, ...items];
  return (
    <div className={`relative flex overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)] ${className}`}>
      <motion.div className="flex shrink-0 items-center gap-10 pr-10" animate={{ x: ["0%", "-50%"] }} transition={{ duration: 38, repeat: Infinity, ease: "linear" }}>
        {row.map((t, i) => (
          <span key={i} className="flex shrink-0 items-center gap-10 whitespace-nowrap">
            {i % 2 ? <span className="serif text-[1.15em] text-ember-500">{t}</span> : <span>{t}</span>}
            <LuSparkles className="text-ember-500/70" size="0.6em" />
          </span>
        ))}
      </motion.div>
    </div>
  );
}
