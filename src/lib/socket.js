import { io } from "socket.io-client";
import { API_URL } from "./api";
import { syncServerTime } from "./time";

let socket;
export function getSocket() {
  if (!socket) {
    socket = io(API_URL || undefined, { transports: ["websocket", "polling"] });
    socket.on("server:time", ({ serverNow }) => syncServerTime(serverNow));
  }
  return socket;
}
