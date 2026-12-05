import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { useQuery } from "@tanstack/react-query";
import { enqueueSnackbar } from "notistack";
import { FaPlus, FaBell, FaFire, FaMoneyBillWave, FaEye, FaClock, FaUsers } from "react-icons/fa";
import { MdTableRestaurant } from "react-icons/md";
import { getOrders, getTables } from "../https";
import BottomNav from "../components/shared/BottomNav";
import StatCard from "../components/shared/StatCard";
import useNow from "../hooks/useNow";
import useLiveOrders from "../hooks/useLiveOrders";
import { formatWait, isToday, minutesSince, shortId } from "../utils/time";

// Colours are set inline on buttons: the project's index.css styles every <button>.
const YELLOW_BTN = { background: "#facc15", color: "#000" };
const GREEN_BTN = { background: "#16a34a", color: "#fff" };
const DARK_BTN = { background: "#333333", color: "#fff" };

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
};

const STATUS = {
  Pending: { label: "New", badge: "bg-yellow-500/10 text-yellow-400", bar: "bg-yellow-400" },
  "In Progress": { label: "Cooking", badge: "bg-orange-500/10 text-orange-400", bar: "bg-orange-400" },
  Ready: { label: "Ready to serve", badge: "bg-green-500/10 text-green-400", bar: "bg-green-500" },
  Completed: { label: "Completed", badge: "bg-gray-500/10 text-gray-400", bar: "bg-gray-600" },
};

const OrderRow = ({ order, now, onOpen }) => {
  const status = STATUS[order.orderStatus] || STATUS.Completed;
  const items = order.items || [];
  const preview = items.slice(0, 3).map((i) => `${i.quantity}× ${i.name}`).join(", ");
  const more = items.length - 3;
  const mins = minutesSince(order.createdAt, now);
  const isReady = order.orderStatus === "Ready";
  const isDone = order.orderStatus === "Completed";

  return (
    <div className="bg-[#262626] rounded-xl border border-gray-700 hover:border-gray-600 transition overflow-hidden flex">
      <div className={`w-1.5 flex-shrink-0 ${status.bar}`} />
      <div className="flex-1 p-4 min-w-0">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-white font-bold">#{shortId(order._id)}</span>
              <span className={`text-xs px-2 py-0.5 rounded-full ${status.badge}`}>{status.label}</span>
            </div>
            <p className="text-gray-400 text-sm mt-1 flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1 text-white">
                <MdTableRestaurant className="text-yellow-400" /> Table {order.table?.tableNo ?? "—"}
              </span>
              <span className="text-gray-600">·</span>
              <span className="truncate">{order.customerDetails?.name || "Guest"}</span>
              {order.customerDetails?.guests ? (
                <>
                  <span className="text-gray-600">·</span>
                  <span>{order.customerDetails.guests} guests</span>
                </>
              ) : null}
            </p>
          </div>
          {!isDone && (
            <span className="text-xs text-gray-400 flex items-center gap-1 flex-shrink-0">
              <FaClock size={10} /> {formatWait(mins)}
            </span>
          )}
        </div>

        {preview && (
          <p className="text-gray-400 text-sm mt-2 truncate">
            {preview}
            {more > 0 ? ` +${more} more` : ""}
          </p>
        )}

        <div className="flex items-center justify-between gap-3 mt-3">
          <p className="text-yellow-400 font-semibold">₹{(order.bills?.totalWithTax || 0).toFixed(2)}</p>
          <div className="flex gap-2">
            <button
              onClick={() => onOpen(order._id)}
              style={DARK_BTN}
              className="px-3 py-1.5 rounded-lg text-sm font-medium flex items-center gap-1.5"
            >
              <FaEye size={12} /> View
            </button>
            {isReady && (
              <button
                onClick={() => onOpen(order._id)}
                style={GREEN_BTN}
                className="px-3 py-1.5 rounded-lg text-sm font-medium flex items-center gap-1.5"
              >
                <FaMoneyBillWave size={12} /> Serve &amp; bill
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const TableTile = ({ table, onOpenOrder, onOpenTables }) => {
  const order = table.currentOrder && typeof table.currentOrder === "object" ? table.currentOrder : null;
  const occupied = Boolean(table.currentOrder) || table.status === "Booked";
  const orderStatus = order ? STATUS[order.orderStatus] : null;

  const open = () => (order?._id ? onOpenOrder(order._id) : onOpenTables());

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={open}
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && open()}
      className={`rounded-xl border p-3 cursor-pointer transition select-none ${
        occupied
          ? "bg-orange-500/5 border-orange-500/30 hover:border-orange-400/60"
          : "bg-green-500/5 border-green-500/20 hover:border-green-400/50"
      }`}
    >
      <div className="flex items-center justify-between">
        <span className="text-white text-xl font-bold">{table.tableNo}</span>
        <span className={`w-2.5 h-2.5 rounded-full ${occupied ? "bg-orange-400" : "bg-green-500"}`} />
      </div>
      <p className="text-gray-500 text-xs mt-1 flex items-center gap-1">
        <FaUsers size={10} /> {table.seats} seats
      </p>
      <p className={`text-xs mt-1 truncate ${occupied ? "text-orange-300" : "text-green-400"}`}>
        {occupied ? order?.customerDetails?.name || "Occupied" : "Free"}
      </p>
      {orderStatus && <p className="text-[11px] text-gray-500 mt-0.5 truncate">{orderStatus.label}</p>}
    </div>
  );
};

const WaiterDashboard = () => {
  const navigate = useNavigate();
  const userData = useSelector((state) => state.user);
  const now = useNow();
  const [chosenTab, setChosenTab] = useState(null);

  useEffect(() => {
    document.title = "DineFlow | Waiter Dashboard";
  }, []);

  // Tell the waiter the moment the kitchen finishes an order
  useLiveOrders({
    onOrderReady: (order) =>
      enqueueSnackbar(`Order #${shortId(order._id)} is ready to serve`, { variant: "success" }),
  });

  const { data: ordersData, isLoading: ordersLoading } = useQuery({
    queryKey: ["orders"],
    queryFn: getOrders,
    refetchInterval: 10000,
  });
  const { data: tablesData } = useQuery({
    queryKey: ["tables"],
    queryFn: getTables,
    refetchInterval: 10000,
  });

  const orders = ordersData?.data?.data || [];
  const tables = [...(tablesData?.data?.data || [])].sort((a, b) => a.tableNo - b.tableNo);

  const byAge = (a, b) => new Date(a.createdAt) - new Date(b.createdAt);
  const ready = orders.filter((o) => o.orderStatus === "Ready").sort(byAge);
  const inKitchen = orders
    .filter((o) => o.orderStatus === "Pending" || o.orderStatus === "In Progress")
    .sort(byAge);
  const completedToday = orders
    .filter((o) => o.orderStatus === "Completed" && isToday(o.updatedAt || o.createdAt, now))
    .sort((a, b) => new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt));

  const occupiedCount = tables.filter((t) => t.currentOrder || t.status === "Booked").length;
  const salesToday = completedToday.reduce((sum, o) => sum + (o.bills?.totalWithTax || 0), 0);
  const newCount = inKitchen.filter((o) => o.orderStatus === "Pending").length;

  // Open on the tab that needs attention first
  const tab = chosenTab ?? (ready.length ? "ready" : inKitchen.length ? "kitchen" : "ready");

  const TABS = [
    { key: "ready", label: "Ready to serve", list: ready, empty: ["Nothing is waiting to be served", "Orders appear here the moment the kitchen marks them ready."] },
    { key: "kitchen", label: "In kitchen", list: inKitchen, empty: ["The kitchen is clear", "Create an order and it will show up here."] },
    { key: "done", label: "Completed today", list: completedToday, empty: ["No completed orders yet today", "Settled bills will be listed here."] },
  ];
  const active = TABS.find((t) => t.key === tab);

  const openOrder = (id) => navigate(`/orders/${id}`);

  return (
    <div className="min-h-screen bg-[#121212] pb-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-10 w-full">
        {/* Title row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-xl font-bold text-white">
              <span className="text-yellow-400">Waiter</span> Dashboard
            </h1>
            <p className="text-gray-400 mt-2">
              {getGreeting()}, {(userData.name || "there").split(" ")[0]}. Here is what needs you right now.
            </p>
          </div>
          <button
            onClick={() => navigate("/tables")}
            style={YELLOW_BTN}
            className="px-6 py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2 shadow-lg shadow-yellow-400/20"
          >
            <FaPlus size={13} /> New order
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-8">
          <StatCard
            label="Ready to serve"
            value={ready.length}
            sub={ready.length ? "Take them to the table" : "All served"}
            icon={FaBell}
            tone="green"
            pulse={ready.length > 0}
          />
          <StatCard
            label="In kitchen"
            value={inKitchen.length}
            sub={`${newCount} new · ${inKitchen.length - newCount} cooking`}
            icon={FaFire}
            tone="orange"
          />
          <StatCard
            label="Tables in use"
            value={`${occupiedCount}/${tables.length}`}
            sub={`${tables.length - occupiedCount} free`}
            icon={MdTableRestaurant}
            tone="blue"
          />
          <StatCard
            label="Sales today"
            value={`₹${salesToday.toFixed(0)}`}
            sub={`${completedToday.length} ${completedToday.length === 1 ? "bill" : "bills"} settled`}
            icon={FaMoneyBillWave}
            tone="yellow"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Orders */}
          <div className="lg:col-span-2 bg-[#1E1E1E] rounded-xl border border-gray-800 p-4 sm:p-6">
            <div className="flex gap-2 overflow-x-auto pb-1 mb-5">
              {TABS.map((t) => (
                <button
                  key={t.key}
                  onClick={() => setChosenTab(t.key)}
                  style={
                    tab === t.key
                      ? { background: "#facc15", color: "#000" }
                      : { background: "#262626", color: "#d1d5db" }
                  }
                  className="px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap"
                >
                  {t.label} ({t.list.length})
                </button>
              ))}
            </div>

            {ordersLoading ? (
              <p className="text-gray-500 text-sm py-10 text-center">Loading orders…</p>
            ) : active.list.length === 0 ? (
              <div className="text-center py-12 border border-dashed border-gray-700 rounded-xl">
                <p className="text-gray-300 font-medium">{active.empty[0]}</p>
                <p className="text-gray-500 text-sm mt-1">{active.empty[1]}</p>
              </div>
            ) : (
              <div className="space-y-3">
                {active.list.slice(0, tab === "done" ? 10 : undefined).map((order) => (
                  <OrderRow key={order._id} order={order} now={now} onOpen={openOrder} />
                ))}
              </div>
            )}

            <div className="mt-5 text-center">
              <span
                role="button"
                tabIndex={0}
                onClick={() => navigate("/orders")}
                onKeyDown={(e) => e.key === "Enter" && navigate("/orders")}
                className="text-sm text-yellow-400 hover:text-yellow-300 cursor-pointer"
              >
                See all orders →
              </span>
            </div>
          </div>

          {/* Tables */}
          <div className="bg-[#1E1E1E] rounded-xl border border-gray-800 p-4 sm:p-6 h-fit">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-white font-semibold">Tables</h2>
              <div className="flex items-center gap-3 text-xs text-gray-400">
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-green-500" /> Free</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-orange-400" /> In use</span>
              </div>
            </div>

            {tables.length === 0 ? (
              <p className="text-gray-500 text-sm py-6 text-center">
                No tables yet. Ask an admin to add them.
              </p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3 gap-3">
                {tables.map((table) => (
                  <TableTile
                    key={table._id}
                    table={table}
                    onOpenOrder={openOrder}
                    onOpenTables={() => navigate("/tables")}
                  />
                ))}
              </div>
            )}
            <p className="text-gray-500 text-xs mt-4">
              Tap a free table to start an order, or a busy one to open its bill.
            </p>
          </div>
        </div>
      </div>

      <BottomNav />
    </div>
  );
};

export default WaiterDashboard;
