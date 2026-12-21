import { syncServerTime } from "./time";

// Empty = same origin (backend serves the app, or Vite dev proxy).
// A trailing "/" or "/api" is dropped, because every request adds "/api" itself.
export const API_URL = (import.meta.env.VITE_API_URL || "").trim().replace(/\/+$/, "").replace(/\/api$/, "");

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

export async function api(path, { method = "GET", body, token } = {}) {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`${API_URL}/api${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError("Can't reach the server. Check your connection.", 0);
  }

  let json;
  try {
    json = await res.json();
  } catch {
    // Not JSON: usually the frontend host answered with its own HTML page,
    // meaning the app is not pointed at the backend.
    console.error(
      `[api] ${method} ${API_URL}/api${path} returned ${res.status} ${res.headers.get("content-type") || ""} instead of JSON. ` +
        (API_URL
          ? "Check that VITE_API_URL points to the running backend."
          : "VITE_API_URL is not set, so the app asked its own host. Set VITE_API_URL to the backend URL and rebuild."),
    );
    throw new ApiError(res.ok ? "Can't reach the restaurant server right now." : `Request failed (${res.status})`, res.status);
  }
  if (json.serverNow) syncServerTime(json.serverNow);
  if (!res.ok || json.success === false) {
    throw new ApiError(json.message || `Request failed (${res.status})`, res.status);
  }
  return json.data;
}
