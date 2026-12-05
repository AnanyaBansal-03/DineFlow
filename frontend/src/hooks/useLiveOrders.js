import { useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useSocket } from "../context/SocketContext";

// Refreshes orders and tables whenever the server announces a change,
// and lets a page react to a new order or an order that just became ready.
const useLiveOrders = ({ onNewOrder, onOrderReady } = {}) => {
  const queryClient = useQueryClient();
  const { socket, isConnected } = useSocket();
  const handlers = useRef({});

  useEffect(() => {
    handlers.current = { onNewOrder, onOrderReady };
  });

  useEffect(() => {
    if (!socket) return;

    const refresh = () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["tables"] });
    };
    const newOrder = (order) => {
      handlers.current.onNewOrder?.(order);
      refresh();
    };
    const orderReady = (order) => handlers.current.onOrderReady?.(order);

    socket.on("orders_updated", refresh);
    socket.on("new_order", newOrder);
    socket.on("order_ready", orderReady);

    return () => {
      socket.off("orders_updated", refresh);
      socket.off("new_order", newOrder);
      socket.off("order_ready", orderReady);
    };
  }, [socket, queryClient]);

  return { isConnected };
};

export default useLiveOrders;
