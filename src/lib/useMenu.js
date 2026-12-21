import { useCallback, useEffect, useState } from "react";
import { api } from "./api";
import { getSocket } from "./socket";

export const CATEGORY_META = {
  soya: { label: "Soya Chaap" },
  paneer: { label: "Paneer Tikka" },
  mix: { label: "Mix Chaap" },
  "healthy bites special": { label: "Specials" },
  roti: { label: "Roti & Breads" },
};
export const catLabel = (c) => CATEGORY_META[c]?.label || (c ? c.replace(/\b\w/g, (x) => x.toUpperCase()) : "");

let cache = null;

export function useMenu() {
  const [items, setItems] = useState(cache || []);
  const [loading, setLoading] = useState(!cache);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const data = await api("/menu");
      cache = data;
      setItems(data);
      setError("");
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    const s = getSocket();
    const onUpdate = (item) => {
      setItems((prev) => {
        const exists = prev.some((m) => m._id === item._id);
        const next = (exists ? prev.map((m) => (m._id === item._id ? item : m)) : [...prev, item]).sort(
          (a, b) => (a.sortOrder || 0) - (b.sortOrder || 0),
        );
        cache = next;
        return next;
      });
    };
    const onDelete = ({ _id }) => {
      setItems((prev) => {
        const next = prev.filter((m) => m._id !== _id);
        cache = next;
        return next;
      });
    };
    s.on("menu:update", onUpdate);
    s.on("menu:delete", onDelete);
    return () => {
      s.off("menu:update", onUpdate);
      s.off("menu:delete", onDelete);
    };
  }, [load]);

  return { items, loading, error, reload: load, setItems };
}
