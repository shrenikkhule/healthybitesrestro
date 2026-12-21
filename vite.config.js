import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// Vercel and Netlify only host the static app, never the Node backend, so a
// build there without VITE_API_URL would ship a site that can't load the menu.
// Fail that build with a clear message instead.
const staticHost = process.env.VERCEL ? "Vercel" : process.env.NETLIFY ? "Netlify" : "";
const apiUrl = (process.env.VITE_API_URL || "").trim();
if (staticHost && !/^https?:\/\/[^/]/.test(apiUrl)) {
  throw new Error(
    `\n\nVITE_API_URL is ${apiUrl ? `not a full URL ("${apiUrl}")` : "not set"}.\n` +
      `${staticHost} only hosts the frontend, so it must know where the backend runs.\n` +
      `Add VITE_API_URL=https://<your-backend>.onrender.com in ${staticHost} → Project → Settings → Environment Variables, then redeploy.\n`,
  );
}

// In dev, /api and /socket.io are proxied to the Node backend so the app
// works on one origin (and on your phone over LAN via `npm run dev -- --host`).
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      "/api": "http://localhost:5000",
      "/socket.io": { target: "http://localhost:5000", ws: true },
    },
  },
});
