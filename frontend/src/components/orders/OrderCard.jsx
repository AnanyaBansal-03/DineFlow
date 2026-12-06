import React, { useEffect } from "react";
import {
  FaCheckDouble,
  FaLongArrowAltRight,
  FaCircle,
} from "react-icons/fa";
import { formatDateAndTime, getAvatarName } from "../../utils";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateOrderStatus } from "../../https";
import { useNavigate } from "react-router-dom";
import { useSocket } from "../../context/SocketContext";

const OrderCard = ({ order }) => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { socket } = useSocket();

  const customerName = order?.customerDetails?.name || "N/A";
  const tableNo = order?.table?.tableNo || "N/A";
  const itemsCount = order?.items?.length || 0;
  const total = order?.bills?.totalWithTax || 0;

  // Listen for real-time updates for this specific order
  useEffect(() => {
    if (!socket) return;

    const handleOrderUpdate = (updatedOrder) => {
      if (updatedOrder._id === order._id) {
        // Invalidate and refetch this specific order
        queryClient.invalidateQueries({ queryKey: ["orders"] });
        queryClient.invalidateQueries({ queryKey: ["order", order._id] });
      }
    };

    socket.on("order_updated", handleOrderUpdate);

    return () => {
      socket.off("order_updated", handleOrderUpdate);
    };
  }, [socket, order._id, queryClient]);

  /* ================= STATUS UPDATE ================= */

  const statusMutation = useMutation({
    mutationFn: updateOrderStatus,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["order", order._id] });
    },
  });

  const handleReady = () => {
    statusMutation.mutate({
      orderId: order._id,
      orderStatus: "Ready",
    });
  };

  /* ================= STATUS BADGE ================= */

  const getStatusBadge = () => {
    switch (order?.orderStatus) {
      case "Pending":
        return (
          <span className="text-gray-300 bg-gray-500/15 px-3 py-1 rounded-full text-xs font-medium">
            <FaCircle className="inline mr-1 text-gray-400 text-[8px]" />
            Pending
          </span>
        );
      case "In Progress":
        return (
          <span className="text-yellow-400 bg-yellow-400/10 px-3 py-1 rounded-full text-xs font-medium">
            <FaCircle className="inline mr-1 text-yellow-400 text-[8px]" />
            In Progress
          </span>
        );
      case "Ready":
        return (
          <span className="text-green-400 bg-green-500/10 px-3 py-1 rounded-full text-xs font-medium">
            <FaCheckDouble className="inline mr-1 text-xs" />
            Ready
          </span>
        );
      case "Completed":
        return (
          <span className="text-blue-400 bg-blue-500/10 px-3 py-1 rounded-full text-xs font-medium">
            Completed
          </span>
        );
      default:
        return null;
    }
  };

  const status = order?.orderStatus;
  const open = () => navigate(`/orders/${order._id}`);

  return (
    <div className="bg-[#1E1E1E] rounded-2xl border border-gray-800 hover:border-gray-700 transition p-5 flex flex-col">
      {/* Who and where */}
      <div className="flex items-start gap-3">
        <div className="w-11 h-11 rounded-full bg-yellow-400/10 border border-yellow-400/30 text-yellow-400 flex items-center justify-center font-bold flex-shrink-0">
          {getAvatarName(customerName)}
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="text-white font-semibold truncate">{customerName}</h3>
          <p className="text-gray-400 text-sm mt-0.5 flex items-center gap-1.5">
            <span>Table</span>
            <FaLongArrowAltRight className="text-gray-600 text-[10px] flex-shrink-0" />
            <span className="text-white font-medium">{tableNo}</span>
            <span className="text-gray-600">·</span>
            <span>#{order?._id?.slice(-6)}</span>
          </p>
        </div>

        <div className="flex-shrink-0 whitespace-nowrap">{getStatusBadge()}</div>
      </div>

      {/* Details */}
      <div className="mt-5 mb-5 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="text-gray-500 text-xs">
            {itemsCount} {itemsCount === 1 ? "item" : "items"}
          </p>
          <p className="text-gray-400 text-xs mt-1 truncate">{formatDateAndTime(order?.orderDate)}</p>
        </div>
        <p className="text-white text-xl font-bold">₹{Number(total).toFixed(2)}</p>
      </div>

      {/* One main action, plus a quiet link to the order */}
      <div className="pt-4 border-t border-gray-800 flex gap-2 mt-auto">
        {status === "Ready" ? (
          <>
            <button
              onClick={open}
              className="flex-1 bg-[#262626] hover:bg-[#2f2f2f] border border-gray-700 text-gray-200 text-sm py-2.5 rounded-lg transition"
            >
              Continue order
            </button>
            <button
              onClick={open}
              className="flex-1 bg-green-600 hover:bg-green-500 text-white font-semibold text-sm py-2.5 rounded-lg transition"
            >
              Proceed to Payment
            </button>
          </>
        ) : status === "In Progress" ? (
          <>
            <button
              onClick={open}
              className="flex-1 bg-[#262626] hover:bg-[#2f2f2f] border border-gray-700 text-gray-200 text-sm py-2.5 rounded-lg transition"
            >
              Continue order
            </button>
            <button
              onClick={handleReady}
              disabled={statusMutation.isPending}
              className="flex-1 bg-yellow-400 hover:bg-yellow-300 text-black font-semibold text-sm py-2.5 rounded-lg transition disabled:opacity-60"
            >
              Mark as Ready
            </button>
          </>
        ) : (
          <button
            onClick={open}
            className="flex-1 bg-[#262626] hover:bg-[#2f2f2f] border border-gray-700 text-gray-200 text-sm py-2.5 rounded-lg transition"
          >
            {status === "Completed" ? "View bill" : "Continue order"}
          </button>
        )}
      </div>
    </div>
  );
};

export default OrderCard;
