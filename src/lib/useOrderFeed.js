import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "./api";
import { getSocket } from "./socket";
import { syncServerTime } from "./time";

/**
 * Live list of orders for staff screens.
 * onEvent(event, order, previous) fires for every realtime update.
 */
export function useOrderFeed(token, { scope = "active", onEvent } = {}) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [connected, setConnected] = useState(false);
  const ordersRef = useRef(orders);
  ordersRef.current = orders;
  const onEventRef = useRef(onEvent);
  onEventRef.current = onEvent;

  const load = useCallback(async () => {
    try {
      const data = await api(`/orders?scope=${scope}`, { token });
      setOrders(data);
      setError("");
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [token, scope]);

  const upsert = useCallback((order) => {
    setOrders((prev) => {
      const i = prev.findIndex((o) => o._id === order._id);
      if (i === -1) return [order, ...prev];
      const next = prev.slice();
      next[i] = order;
      return next;
    });
  }, []);

  useEffect(() => {
    if (!token) return;
    load();
    const s = getSocket();
    const join = () => {
      s.emit("staff:join", token, (res) => setConnected(Boolean(res?.ok)));
      load(); // catch up on anything missed while disconnected
    };
    const onUpsert = ({ order, serverNow, event }) => {
      if (serverNow) syncServerTime(serverNow);
      const prev = ordersRef.current.find((o) => o._id === order._id);
      upsert(order);
      onEventRef.current?.(event, order, prev);
    };
    const onDisconnect = () => setConnected(false);

    if (s.connected) join();
    s.on("connect", join);
    s.on("disconnect", onDisconnect);
    s.on("order:upsert", onUpsert);
    return () => {
      s.off("connect", join);
      s.off("disconnect", onDisconnect);
      s.off("order:upsert", onUpsert);
    };
  }, [token, load, upsert]);

  return { orders, loading, error, connected, reload: load, upsert };
}
