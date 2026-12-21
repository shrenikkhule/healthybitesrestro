import { useEffect, useState } from "react";

// Keep client countdowns in step with the server clock.
let offset = 0;
export function syncServerTime(serverNow) {
  const o = serverNow - Date.now();
  // ignore tiny jitter from network latency
  if (Math.abs(o - offset) > 750) offset = o;
}
export const now = () => Date.now() + offset;

export function useNow(intervalMs = 1000) {
  const [t, setT] = useState(now);
  useEffect(() => {
    const id = setInterval(() => setT(now()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return t;
}

export function fmtCountdown(ms) {
  const neg = ms < 0;
  const s = Math.floor(Math.abs(ms) / 1000);
  const m = Math.floor(s / 60);
  const r = String(s % 60).padStart(2, "0");
  return `${neg ? "+" : ""}${m}:${r}`;
}

export function fmtTime(d) {
  if (!d) return "";
  return new Date(d).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

export function timeAgo(d, t = now()) {
  if (!d) return "";
  const s = Math.max(0, Math.floor((t - new Date(d).getTime()) / 1000));
  if (s < 45) return "just now";
  const m = Math.floor(s / 60);
  if (m < 60) return `${Math.max(1, m)} min ago`;
  const h = Math.floor(m / 60);
  return `${h} h ago`;
}
