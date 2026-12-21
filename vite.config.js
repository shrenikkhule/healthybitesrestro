import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// Vercel and Netlify only host the static app, never the Node backend, so a
// build there without VITE_API_URL would ship a site that can't load the menu.
// Fail that build with a message that says exactly what to fix.
const staticHost = process.env.VERCEL ? "Vercel" : process.env.NETLIFY ? "Netlify" : "";

// Forgive values pasted with quotes or spaces: "https://x.onrender.com"
const apiUrl = (process.env.VITE_API_URL || "").trim().replace(/^["']|["']$/g, "").trim();
if (process.env.VITE_API_URL !== undefined) process.env.VITE_API_URL = apiUrl;

if (staticHost && !/^https?:\/\/[^/\s]+/.test(apiUrl)) {
  const lookalikes = Object.keys(process.env).filter((k) => k !== "VITE_API_URL" && /API.?UR[LI]|BACKEND/i.test(k));
  const env = process.env.VERCEL_ENV || process.env.CONTEXT || "";
  const reasons = [];
  if (!apiUrl) reasons.push("VITE_API_URL is not set for this build.");
  else reasons.push(`VITE_API_URL is "${apiUrl}", which is not a full address. It must start with https://`);
  if (lookalikes.length) reasons.push(`Found ${lookalikes.join(", ")}. The name must be exactly VITE_API_URL.`);
  if (env && env !== "production")
    reasons.push(`This is a "${env}" build. In the variable's settings, tick ${env === "preview" ? "Preview" : env} as well as Production.`);

  throw new Error(
    `\n\n──── Frontend can't find the backend ────\n` +
      reasons.map((r) => `• ${r}`).join("\n") +
      `\n\n${staticHost} only hosts the website; the Node backend runs elsewhere (e.g. Render).\n` +
      `Fix: ${staticHost} → your project → Settings → Environment Variables →\n` +
      `     Name  VITE_API_URL\n` +
      `     Value https://<your-backend>.onrender.com   (no quotes, no /api at the end)\n` +
      `     Environments: Production and Preview\n` +
      `Then redeploy (Deployments → ⋯ → Redeploy). Saving the variable alone does not rebuild the site.\n`,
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
