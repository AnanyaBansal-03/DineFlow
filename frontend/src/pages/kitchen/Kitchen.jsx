import React, { useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { enqueueSnackbar } from "notistack";
import { FaClock, FaFire, FaCheckCircle, FaHourglassHalf } from "react-icons/fa";
import { MdTableRestaurant } from "react-icons/md";
import { getOrders, updateOrderStatus } from "../../https";
import StatCard from "../../components/shared/StatCard";
import useNow from "../../hooks/useNow";
import useLiveOrders from "../../hooks/useLiveOrders";
import { formatWait, minutesSince, shortId } from "../../utils/time";

// Colours are set inline on buttons: the project's index.css styles every <button>.
const LATE_AFTER = 20; // minutes
const SLOW_AFTER = 10;

const COLUMNS = [
  {
    key: "Pending",
    label: "New orders",
    icon: FaClock,
    tint: "bg-yellow-400/10 text-yellow-400",
    action: "Start cooking",
    next: "In Progress",
    btn: { background: "#facc15", color: "#000" },
    empty: "No new orders",
  },
  {
    key: "In Progress",
    label: "Cooking",
    icon: FaFire,
    tint: "bg-orange-500/10 text-orange-400",
    action: "Mark ready",
    next: "Ready",
    btn: { background: "#16a34a", color: "#fff" },
    empty: "Nothing cooking",
  },
  {
    key: "Ready",
    label: "Ready for pickup",
    icon: FaCheckCircle,
    tint: "bg-green-500/10 text-green-400",
    action: null,
    next: null,
    empty: "Nothing waiting",
  },
];

// Green when fresh, orange when slow, red when late
const urgency = (mins) => {
  if (mins >= LATE_AFTER) return { bar: "bg-red-500", text: "text-red-400", chip: "bg-red-500/10 text-red-400" };
  if (mins >= SLOW_AFTER) return { bar: "bg-orange-400", text: "text-orange-400", chip: "bg-orange-500/10 text-orange-400" };
  return { bar: "bg-green-500", text: "text-green-400", chip: "bg-green-500/10 text-green-400" };
};

const Ticket = ({ order, column, now, onAction, busy }) => {
  const mins = minutesSince(order.createdAt, now);
  const isReady = column.key === "Ready";
  const tone = isReady ? urgency(0) : urgency(mins);
  const late = !isReady && mins >= LATE_AFTER;

  return (
    <div className="bg-[#262626] rounded-xl border border-gray-700 overflow-hidden">
      <div className={`h-1 w-full ${tone.bar}`} />
      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-white font-bold text-lg leading-tight">#{shortId(order._id)}</p>
            <p className="text-gray-400 text-sm mt-1 flex items-center gap-1.5 flex-wrap">
              <span className="inline-flex items-center gap-1 text-white">
                <MdTableRestaurant className="text-yellow-400" /> Table {order.table?.tableNo ?? "—"}
              </span>
              {order.customerDetails?.name && (
                <>
                  <span className="text-gray-600">·</span>
                  <span className="truncate max-w-[110px]">{order.customerDetails.name}</span>
                </>
              )}
            </p>
          </div>
          <span className={`text-xs font-semibold px-2.5 py-1 rounded-full flex items-center gap-1 flex-shrink-0 ${tone.chip}`}>
            <FaClock size={10} /> {formatWait(mins)}
            {late && <span className="ml-1">· LATE</span>}
          </span>
        </div>

        <div className="mt-3 space-y-1.5">
          {(order.items || []).map((item, i) => (
            <div key={i} className="flex items-center gap-3 bg-[#1E1E1E] rounded-lg px-3 py-2">
              <span className="text-yellow-400 font-bold text-base w-8 flex-shrink-0">×{item.quantity}</span>
              <span className="text-gray-200 text-sm truncate">{item.name}</span>
            </div>
          ))}
        </div>

        {column.action ? (
          <button
            onClick={() => onAction(order, column.next)}
            disabled={busy}
            style={column.btn}
            className="w-full mt-4 py-2.5 rounded-lg text-sm font-bold disabled:opacity-50"
          >
            {busy ? "Updating…" : column.action}
          </button>
        ) : (
          <p className="mt-4 py-2.5 rounded-lg text-sm font-semibold text-center bg-green-500/10 text-green-400">
            Waiting for the waiter
          </p>
        )}
      </div>
    </div>
  );
};

const Kitchen = () => {
  const queryClient = useQueryClient();
  const now = useNow();

  useEffect(() => {
    document.title = "DineFlow | Kitchen Dashboard";
  }, []);

  const { isConnected } = useLiveOrders({
    onNewOrder: (order) =>
      enqueueSnackbar(`New order #${shortId(order._id)}`, { variant: "info", autoHideDuration: 3500 }),
  });

  const { data: resData, isLoading } = useQuery({
    queryKey: ["orders"],
    queryFn: getOrders,
    refetchOnMount: true,
    refetchInterval: 10000,
  });

  const mutation = useMutation({
    mutationFn: ({ orderId, status }) => updateOrderStatus({ orderId, orderStatus: status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
    },
    onError: (error) =>
      enqueueSnackbar(error.response?.data?.message || "Could not update the order", { variant: "error" }),
  });

  const orders = resData?.data?.data || [];
  const oldestFirst = (a, b) => new Date(a.createdAt) - new Date(b.createdAt);
  const grouped = Object.fromEntries(
    COLUMNS.map((c) => [c.key, orders.filter((o) => o.orderStatus === c.key).sort(oldestFirst)])
  );

  const active = [...grouped["Pending"], ...grouped["In Progress"]];
  const dishCount = (list) =>
    list.reduce((sum, o) => sum + (o.items || []).reduce((s, i) => s + (i.quantity || 0), 0), 0);
  const longest = active.length ? Math.max(...active.map((o) => minutesSince(o.createdAt, now))) : null;
  const longestTone = longest === null ? "blue" : longest >= LATE_AFTER ? "red" : longest >= SLOW_AFTER ? "orange" : "green";

  return (
    <div className="min-h-screen bg-[#121212]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-10 w-full">
        {/* Title row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-8">
          <div>
            <h1 className="text-xl font-bold text-white">
              <span className="text-yellow-400">Kitchen</span> Dashboard
            </h1>
            <p className="text-gray-400 mt-2">Cook the oldest order first. This page updates by itself.</p>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <span
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full border ${
                isConnected
                  ? "text-green-400 border-green-500/30 bg-green-500/10"
                  : "text-gray-400 border-gray-700 bg-[#1E1E1E]"
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${isConnected ? "bg-green-500 animate-pulse" : "bg-gray-500"}`} />
              {isConnected ? "Live" : "Checking every 10s"}
            </span>
            <span className="text-gray-300 font-medium">
              {new Date(now).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
            </span>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-8">
          <StatCard
            label="New orders"
            value={grouped["Pending"].length}
            sub={`${dishCount(grouped["Pending"])} dishes to start`}
            icon={FaClock}
            tone="yellow"
            pulse={grouped["Pending"].length > 0}
          />
          <StatCard
            label="Cooking"
            value={grouped["In Progress"].length}
            sub={`${dishCount(grouped["In Progress"])} dishes on the stove`}
            icon={FaFire}
            tone="orange"
          />
          <StatCard
            label="Ready for pickup"
            value={grouped["Ready"].length}
            sub={grouped["Ready"].length ? "Waiting for waiters" : "Nothing waiting"}
            icon={FaCheckCircle}
            tone="green"
          />
          <StatCard
            label="Longest wait"
            value={longest === null ? "—" : formatWait(longest)}
            sub={longest === null ? "Kitchen is clear" : longest >= LATE_AFTER ? "Running late" : "Oldest active order"}
            icon={FaHourglassHalf}
            tone={longestTone}
          />
        </div>

        {/* Queue */}
        {isLoading ? (
          <p className="text-gray-500 text-sm py-16 text-center">Loading the queue…</p>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {COLUMNS.map((column) => {
              const Icon = column.icon;
              const list = grouped[column.key];
              return (
                <div key={column.key} className="bg-[#1E1E1E] rounded-xl border border-gray-800 flex flex-col">
                  <div className="flex items-center justify-between px-4 py-3 border-b border-gray-800">
                    <div className="flex items-center gap-2.5">
                      <span className={`w-8 h-8 rounded-full flex items-center justify-center ${column.tint}`}>
                        <Icon size={14} />
                      </span>
                      <h2 className="text-white font-semibold">{column.label}</h2>
                    </div>
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${column.tint}`}>{list.length}</span>
                  </div>

                  <div className="p-3 space-y-3 lg:max-h-[62vh] lg:overflow-y-auto">
                    {list.length === 0 ? (
                      <div className="flex items-center justify-center h-28 rounded-xl border border-dashed border-gray-700">
                        <p className="text-gray-500 text-sm">{column.empty}</p>
                      </div>
                    ) : (
                      list.map((order) => (
                        <Ticket
                          key={order._id}
                          order={order}
                          column={column}
                          now={now}
                          busy={mutation.isPending && mutation.variables?.orderId === order._id}
                          onAction={(o, status) => mutation.mutate({ orderId: o._id, status })}
                        />
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Kitchen;
