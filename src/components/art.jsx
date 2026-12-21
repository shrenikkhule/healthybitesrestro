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
    ember: "from-ember-400 to-ember-700 shadow-[0_20px_50px_-15px_rgb(242_84_27/0.7)]",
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
