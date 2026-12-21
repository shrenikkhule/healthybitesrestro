import { API_URL } from "./api";

/** Resolve a stored dish photo path to a full URL. */
export function imgUrl(src) {
  if (!src) return "";
  return src.startsWith("/api/") ? `${API_URL}${src}` : src;
}

// ── House photos (public/dishes) used when a dish has no uploaded photo ──
export const PHOTOS = {
  paratha: { src: "/dishes/lachha-paratha.webp", sm: "/dishes/lachha-paratha-sm.webp", alt: "Flaky lachha paratha" },
  paneer: { src: "/dishes/paneer-tikka.webp", sm: "/dishes/paneer-tikka-sm.webp", alt: "Paneer tikka skewers fresh off the tandoor" },
  platter: { src: "/dishes/tikka-platter.webp", sm: "/dishes/tikka-platter-sm.webp", alt: "Smoky soya chaap tikka platter" },
};

/** The house photo that best matches a dish, or null. */
export function housePhoto(item) {
  const n = (item?.name || "").toLowerCase();
  const c = (item?.category || "").toLowerCase();
  if (/paratha|roti|naan|kulcha|bread/.test(n) || c === "roti") return PHOTOS.paratha;
  if (/paneer/.test(n) || c === "paneer") return PHOTOS.paneer;
  if (/chaap|soya|tikka|mix|platter|special/.test(n) || ["soya", "mix", "healthy bites special"].includes(c)) return PHOTOS.platter;
  return null;
}

/**
 * Shrink a picked photo in the browser before upload:
 * max 1200px on the long side, WebP (JPEG fallback), roughly 100–300 KB.
 */
export function compressImage(file, maxSide = 1200, quality = 0.82) {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) return reject(new Error("Please choose an image file"));
    if (file.size > 15 * 1024 * 1024) return reject(new Error("That photo is over 15 MB"));
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
      const w = Math.round(img.width * scale);
      const h = Math.round(img.height * scale);
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      canvas.getContext("2d").drawImage(img, 0, 0, w, h);
      URL.revokeObjectURL(url);
      let dataUrl = canvas.toDataURL("image/webp", quality);
      if (!dataUrl.startsWith("data:image/webp")) dataUrl = canvas.toDataURL("image/jpeg", quality);
      resolve(dataUrl);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Couldn't read that image"));
    };
    img.src = url;
  });
}
