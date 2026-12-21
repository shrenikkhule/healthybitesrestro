import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FiCamera, FiTrash2, FiUploadCloud, FiLink, FiSave, FiStar } from "react-icons/fi";
import { api } from "../../lib/api";
import { useAuth } from "../../lib/auth";
import { compressImage, imgUrl } from "../../lib/image";
import { catLabel } from "../../lib/useMenu";
import { money } from "../../lib/order";
import { DishImage, Modal, Spinner, Switch, VegMark, useToast } from "../../components/ui";
import { Steam } from "../../components/art";
import { LuImage, LuTag, LuWallet, LuSettings2, LuNotebookPen } from "react-icons/lu";

const TAGS = ["Bestseller", "Chef's Pick", "New", "Spicy", "Mild", "Tangy", "Must Try"];

const EMPTY = {
  name: "",
  category: "",
  desc: "",
  img: "",
  image: "",
  tag: "",
  veg: true,
  hasSizes: false,
  priceHalf: "",
  priceFull: "",
  price: "",
  rating: "",
  isAvailable: true,
};

function Field({ label, hint, children, className = "" }) {
  return (
    <label className={`block ${className}`}>
      <span className="label">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-faint">{hint}</span>}
    </label>
  );
}

function Section({ icon: Icon, title, children }) {
  return (
    <section className="space-y-4">
      <h4 className="flex items-center gap-2.5 text-sm font-bold">
        <span className="grid h-7 w-7 place-items-center rounded-lg bg-ember-500/12 text-ember-600 dark:text-ember-400">
          <Icon size={15} />
        </span>
        {title}
        <span className="h-px flex-1 bg-line" />
      </h4>
      {children}
    </section>
  );
}

function Rupee({ value, onChange, placeholder }) {
  return (
    <div className="relative">
      <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-faint">₹</span>
      <input className="input pl-8 font-semibold" type="number" min="0" inputMode="numeric" value={value} onChange={onChange} placeholder={placeholder} />
    </div>
  );
}

/** Add or edit a dish: every field, including the photo. */
export default function DishForm({ open, dish, categories, onClose, onSaved, onDeleted }) {
  const { token } = useAuth();
  const toast = useToast();
  const fileRef = useRef(null);
  const [f, setF] = useState(EMPTY);
  const [photo, setPhoto] = useState(null); // new compressed data URL waiting to upload
  const [urlMode, setUrlMode] = useState(false);
  const [drag, setDrag] = useState(false);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setF(
      dish
        ? {
            ...EMPTY,
            ...dish,
            priceHalf: dish.priceHalf ?? "",
            priceFull: dish.priceFull ?? "",
            price: dish.price ?? "",
            rating: dish.rating || "",
          }
        : EMPTY,
    );
    setPhoto(null);
    setUrlMode(false);
    setError("");
  }, [open, dish]);

  const set = (k) => (v) => setF((s) => ({ ...s, [k]: v?.target ? v.target.value : v }));

  const pickFile = async (file) => {
    if (!file) return;
    setBusy("photo");
    try {
      setPhoto(await compressImage(file));
      setUrlMode(false);
    } catch (e) {
      toast(e.message, "error");
    } finally {
      setBusy("");
    }
  };

  const previewSrc = photo || imgUrl(f.image);

  const save = async () => {
    setError("");
    if (!f.name.trim()) return setError("Give the dish a name");
    if (!f.category.trim()) return setError("Choose or type a category");
    if (f.hasSizes && !f.priceHalf && !f.priceFull) return setError("Enter a half or full price");
    if (!f.hasSizes && !f.price) return setError("Enter a price");

    setBusy("save");
    try {
      let image = f.image;
      if (photo) {
        const up = await api("/uploads", { method: "POST", body: { dataUrl: photo }, token });
        image = up.url;
      }
      const body = {
        name: f.name,
        category: f.category.trim().toLowerCase(),
        desc: f.desc,
        image,
        tag: f.tag,
        veg: f.veg,
        hasSizes: f.hasSizes,
        priceHalf: f.hasSizes ? f.priceHalf || null : null,
        priceFull: f.hasSizes ? f.priceFull || null : null,
        price: f.hasSizes ? undefined : f.price,
        rating: f.rating || 0,
        isAvailable: f.isAvailable,
      };
      const saved = dish
        ? await api(`/menu/${dish._id}`, { method: "PUT", body, token })
        : await api("/menu", { method: "POST", body, token });
      toast(dish ? `${saved.name} updated` : `${saved.name} added to the menu`, "success");
      onSaved(saved);
      onClose();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy("");
    }
  };

  const remove = async () => {
    if (!window.confirm(`Delete "${dish.name}" from the menu? This can't be undone.`)) return;
    setBusy("delete");
    try {
      await api(`/menu/${dish._id}`, { method: "DELETE", token });
      toast(`${dish.name} deleted`, "info");
      onDeleted(dish._id);
      onClose();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy("");
    }
  };

  const preview = {
    ...f,
    image: "",
    price: Number(f.price) || 0,
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      wide
      title={dish ? `Edit ${dish.name}` : "Add a new dish"}
      subtitle={dish ? "Changes go live on the menu, waiter and kitchen screens instantly" : "Fill in the details. Only name, category and price are required."}
      footer={
        <div className="space-y-2 pb-1">
          <AnimatePresence>
            {error && (
              <motion.p initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="rounded-xl bg-red-500/10 px-3 py-2 text-sm font-semibold text-red-600 dark:text-red-400">
                {error}
              </motion.p>
            )}
          </AnimatePresence>
          <div className="flex flex-wrap items-center gap-2">
            {dish && (
              <button className="btn-danger" onClick={remove} disabled={!!busy}>
                {busy === "delete" ? <Spinner /> : <><FiTrash2 /> Delete</>}
              </button>
            )}
            <div className="ml-auto flex flex-1 gap-2 sm:flex-none">
              <button className="btn-ghost flex-1 sm:flex-none" onClick={onClose}>Cancel</button>
              <button className="btn-primary flex-1 sm:flex-none" onClick={save} disabled={!!busy}>
                {busy === "save" ? <Spinner /> : <><FiSave /> {dish ? "Save changes" : "Add dish"}</>}
              </button>
            </div>
          </div>
        </div>
      }
    >
      <div className="grid gap-6 p-5 md:grid-cols-[300px_1fr]">
        {/* PHOTO + PREVIEW */}
        <div className="space-y-4">
          <div>
            <span className="label flex items-center gap-1.5"><LuImage size={13} /> Photo</span>
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDrag(true);
              }}
              onDragLeave={() => setDrag(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDrag(false);
                pickFile(e.dataTransfer.files?.[0]);
              }}
              className={`group relative aspect-[4/3] overflow-hidden rounded-3xl border-2 border-dashed transition ${drag ? "border-ember-500 bg-ember-500/10" : "border-line-strong bg-surface-2"}`}
            >
              {previewSrc ? (
                <>
                  <img src={previewSrc} alt="" className="h-full w-full object-cover" />
                  <div className="absolute inset-0 flex items-end justify-center gap-2 bg-gradient-to-t from-black/70 to-transparent p-3 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100">
                    <button type="button" onClick={() => fileRef.current?.click()} className="btn bg-white/90 px-3 py-2 text-xs text-ink">
                      <FiCamera /> Change
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPhoto(null);
                        setF((s) => ({ ...s, image: "" }));
                      }}
                      className="btn bg-red-500 px-3 py-2 text-xs text-white"
                    >
                      <FiTrash2 /> Remove
                    </button>
                  </div>
                </>
              ) : (
                <button type="button" onClick={() => fileRef.current?.click()} className="flex h-full w-full flex-col items-center justify-center gap-2 text-muted transition hover:text-ember-500">
                  {busy === "photo" ? (
                    <Spinner />
                  ) : (
                    <>
                      <span className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-saffron via-ember-500 to-chilli text-white shadow-[0_12px_24px_-10px_rgb(232_93_12/0.8)] transition group-hover:-translate-y-1">
                        <FiUploadCloud size={26} />
                      </span>
                      <span className="text-sm font-bold">Tap to upload or drop a photo</span>
                      <span className="text-xs text-faint">JPG, PNG or WebP · auto-resized</span>
                    </>
                  )}
                </button>
              )}
              {photo && <span className="chip absolute left-3 top-3 bg-gradient-to-br from-saffron to-chilli text-white">New photo</span>}
            </div>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => pickFile(e.target.files?.[0])} />
            <button type="button" onClick={() => setUrlMode((v) => !v)} className="mt-2 flex items-center gap-1 text-xs font-bold text-muted hover:text-ember-500">
              <FiLink /> {urlMode ? "Hide link field" : "Or use an image link"}
            </button>
            {urlMode && (
              <input
                className="input mt-2 text-xs"
                placeholder="https://…/dish.jpg"
                value={f.image.startsWith("/api/") ? "" : f.image}
                onChange={(e) => {
                  setPhoto(null);
                  set("image")(e.target.value);
                }}
              />
            )}
          </div>

          <p className="rounded-2xl bg-surface-2 px-3 py-2.5 text-xs text-muted ring-1 ring-line">
            No photo yet? Until you upload one, the menu shows a house photo that matches this dish.
          </p>

          {/* live preview: how the dish will look on the menu */}
          <div className="hidden md:block">
            <span className="label">Live preview</span>
            <div className="group relative aspect-[4/5] overflow-hidden rounded-3xl bg-surface-3 shadow-[var(--shadow)] ring-1 ring-line">
              {previewSrc ? (
                <img src={previewSrc} alt="" className="absolute inset-0 h-full w-full object-cover" />
              ) : (
                <DishImage item={preview} rounded="rounded-none" className="absolute inset-0 h-full w-full" emojiSize="text-6xl" large />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-black/5" />
              <Steam density={4} blur={12} className="absolute inset-x-[10%] top-0 h-[60%]" />
              {f.tag && <span className="chip glass absolute left-3 top-3 text-white">{f.tag}</span>}
              {!f.isAvailable && (
                <span className="absolute left-1/2 top-1/3 -translate-x-1/2 -rotate-6 rounded-xl border-2 border-white/80 px-3 py-1 text-xs font-extrabold uppercase tracking-[0.25em] text-white">
                  Sold out
                </span>
              )}
              <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-white/60">
                  {f.veg && <VegMark size={10} />} {catLabel(f.category) || "Category"}
                </p>
                <p className="mt-1 font-display text-xl font-bold leading-tight">{f.name || "Dish name"}</p>
                <p className="mt-0.5 line-clamp-2 text-xs text-white/65">{f.desc || "Short description"}</p>
                <p className="mt-3 font-display text-lg font-bold text-saffron">
                  {f.hasSizes
                    ? [f.priceHalf && money(f.priceHalf), f.priceFull && money(f.priceFull)].filter(Boolean).join(" / ") || "₹–"
                    : f.price
                      ? money(f.price)
                      : "₹–"}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* DETAILS */}
        <div className="space-y-7">
          <Section icon={LuNotebookPen} title="Basics">
          <Field label="Dish name">
            <input className="input" value={f.name} maxLength={80} onChange={set("name")} placeholder="e.g. Soya Malai Chaap" />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Category" hint="Pick one or type a new category">
              <input className="input" list="dish-categories" value={f.category} maxLength={40} onChange={set("category")} placeholder="e.g. soya" />
              <datalist id="dish-categories">
                {categories.map((c) => (
                  <option key={c} value={c}>{catLabel(c)}</option>
                ))}
              </datalist>
            </Field>
            <Field label="Rating (0–5)">
              <div className="relative">
                <FiStar className="absolute left-3.5 top-1/2 -translate-y-1/2 fill-amber-400 text-amber-400" />
                <input className="input pl-10" type="number" min="0" max="5" step="0.1" value={f.rating} onChange={set("rating")} placeholder="4.8" />
              </div>
            </Field>
          </div>

          <Field label="Description">
            <textarea className="input min-h-20" value={f.desc} maxLength={300} onChange={set("desc")} placeholder="Spice level, marinade, what it's served with…" />
          </Field>
          </Section>

          <Section icon={LuWallet} title="Prices & sizes">

          {/* PRICES */}
          <div className="rounded-2xl bg-surface-2 p-4 ring-1 ring-line">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-bold">Half & full plates</p>
                <p className="text-xs text-muted">Turn on if this dish comes in two sizes</p>
              </div>
              <Switch checked={f.hasSizes} onChange={set("hasSizes")} label="Has half and full sizes" />
            </div>
            <AnimatePresence mode="wait" initial={false}>
              {f.hasSizes ? (
                <motion.div key="sizes" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-4 grid grid-cols-2 gap-3">
                  <Field label="Half plate">
                    <Rupee value={f.priceHalf} onChange={set("priceHalf")} placeholder="160" />
                  </Field>
                  <Field label="Full plate">
                    <Rupee value={f.priceFull} onChange={set("priceFull")} placeholder="290" />
                  </Field>
                </motion.div>
              ) : (
                <motion.div key="single" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-4">
                  <Field label="Price">
                    <Rupee value={f.price} onChange={set("price")} placeholder="160" />
                  </Field>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          </Section>

          <Section icon={LuTag} title="Badge">
            <div className="flex flex-wrap gap-1.5">
              {["", ...TAGS].map((t) => (
                <button
                  key={t || "none"}
                  type="button"
                  onClick={() => set("tag")(t)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${f.tag === t ? "bg-gradient-to-br from-saffron via-ember-500 to-chilli text-white shadow-[0_6px_14px_-6px_rgb(232_93_12/0.9)]" : "bg-surface-2 text-muted ring-1 ring-line hover:text-fg"}`}
                >
                  {t || "None"}
                </button>
              ))}
            </div>
          </Section>

          <Section icon={LuSettings2} title="Status">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="flex items-center justify-between gap-3 rounded-2xl bg-surface-2 p-4 ring-1 ring-line">
              <div>
                <p className="flex items-center gap-1.5 text-sm font-bold"><VegMark size={12} /> Vegetarian</p>
                <p className="text-xs text-muted">Shows the green veg mark</p>
              </div>
              <Switch checked={f.veg} onChange={set("veg")} label="Vegetarian" />
            </div>
            <div className="flex items-center justify-between gap-3 rounded-2xl bg-surface-2 p-4 ring-1 ring-line">
              <div>
                <p className="text-sm font-bold">Available</p>
                <p className="text-xs text-muted">Off = sold out today</p>
              </div>
              <Switch checked={f.isAvailable} onChange={set("isAvailable")} label="Available" />
            </div>
          </div>
          </Section>
        </div>
      </div>
    </Modal>
  );
}
