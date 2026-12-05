import React, { createContext, useContext, useEffect, useState } from "react";
import { useSelector } from "react-redux";
import io from "socket.io-client";
import { getToken } from "../utils/session";

const SocketContext = createContext();

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error("useSocket must be used within SocketProvider");
  }
  return context;
};

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const { isAuth, role, status } = useSelector((state) => state.user);

  // Live updates are only for approved, signed-in users
  const canConnect = isAuth && status === "Active" && Boolean(role);

  useEffect(() => {
    if (!canConnect) {
      setSocket(null);
      setIsConnected(false);
      return;
    }

    const SOCKET_URL = import.meta.env.VITE_API_URL;
    const token = getToken();

    const newSocket = io(SOCKET_URL, {
      withCredentials: true,
      auth: token ? { token } : {},
      transports: ["websocket", "polling"],
    });

    newSocket.on("connect", () => setIsConnected(true));
    newSocket.on("disconnect", () => setIsConnected(false));
    newSocket.on("connect_error", (error) => {
      console.log("Socket connection error:", error.message);
      setIsConnected(false);
    });

    setSocket(newSocket);

    // Cleanup when the user logs out or the component unmounts
    return () => {
      newSocket.close();
    };
  }, [canConnect]);

  return (
    <SocketContext.Provider value={{ socket, isConnected }}>
      {children}
    </SocketContext.Provider>
  );
};
