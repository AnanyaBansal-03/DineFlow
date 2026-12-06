import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { enqueueSnackbar } from "notistack";
import PageHeader from "../components/shared/PageHeader";
import BottomNav from "../components/shared/BottomNav";
import {
  getStaff,
  approveStaff,
  rejectStaff,
  changeStaffRole,
  changeStaffStatus,
} from "../https";
import { getAvatarName } from "../utils";

const ROLES = ["Waiter", "Kitchen", "Admin"];

const formatJoined = (date) =>
  new Date(date).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });

const Avatar = ({ name }) => (
  <div className="w-10 h-10 rounded-full flex-shrink-0 flex items-center justify-center bg-yellow-400/10 border border-yellow-400/60 text-yellow-400 text-sm font-bold">
    {getAvatarName(name)}
  </div>
);

const Staff = () => {
  const queryClient = useQueryClient();
  const me = useSelector((state) => state.user);
  const [tab, setTab] = useState("pending");
  // The role the admin picks for each waiting request (starts at what they asked for)
  const [picked, setPicked] = useState({});

  useEffect(() => {
    document.title = "DineFlow | Staff";
  }, []);

  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ["staff"],
    queryFn: getStaff,
    refetchInterval: 20000,
    retry: 1,
  });

  const users = data?.data?.data || [];
  const pending = users.filter((u) => u.status === "Pending");
  const team = users.filter((u) => u.status !== "Pending");

  const onSuccess = (res) => {
    enqueueSnackbar(res.data.message, { variant: "success" });
    queryClient.invalidateQueries({ queryKey: ["staff"] });
  };
  const onError = (error) =>
    enqueueSnackbar(error.response?.data?.message || "Something went wrong", { variant: "error" });

  const approve = useMutation({ mutationFn: ({ id, role }) => approveStaff(id, role), onSuccess, onError });
  const reject = useMutation({ mutationFn: (id) => rejectStaff(id), onSuccess, onError });
  const setRole = useMutation({ mutationFn: ({ id, role }) => changeStaffRole(id, role), onSuccess, onError });
  const setStatus = useMutation({ mutationFn: ({ id, status }) => changeStaffStatus(id, status), onSuccess, onError });

  const confirmAdmin = (name) =>
    window.confirm(`Give ${name} full Admin access? Admins can see revenue and manage everyone.`);

  const handleApprove = (u) => {
    const role = picked[u._id] || u.requestedRole || "Waiter";
    if (role === "Admin" && !confirmAdmin(u.name)) return;
    approve.mutate({ id: u._id, role });
  };

  const handleReject = (u) => {
    if (window.confirm(`Reject the request from ${u.name}? They can sign up again later.`)) {
      reject.mutate(u._id);
    }
  };

  const handleRoleChange = (u, role) => {
    if (role === u.role) return;
    if (role === "Admin" && !confirmAdmin(u.name)) return;
    setRole.mutate({ id: u._id, role });
  };

  // Buttons set their colours inline because the project's index.css gives every
  // <button> its own background, which beats Tailwind colour classes.
  const tabStyle = (name) =>
    tab === name
      ? { background: "#facc15", color: "#000" }
      : { background: "#2a2a2a", color: "#d1d5db" };
  const darkBtn = { background: "#2f2f2f", color: "#fff" };

  const selectClass =
    "bg-[#262626] text-white border border-gray-700 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400";

  return (
    <div className="min-h-screen bg-[#121212] pb-28">
      <PageHeader title="Staff" subtitle="Approve new sign-ups and manage roles" />

      <div className="px-4 sm:px-6 py-5 max-w-4xl mx-auto">
        <div className="flex gap-3 mb-5">
          <button onClick={() => setTab("pending")} style={tabStyle("pending")} className="px-5 py-2 rounded-xl text-sm font-medium transition">
            Waiting for approval ({pending.length})
          </button>
          <button onClick={() => setTab("team")} style={tabStyle("team")} className="px-5 py-2 rounded-xl text-sm font-medium transition">
            Team ({team.length})
          </button>
        </div>

        {isLoading && (
          <div className="space-y-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-20 rounded-xl bg-[#1E1E1E] border border-gray-800 animate-pulse" />
            ))}
          </div>
        )}

        {isError && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/5 p-5 text-center">
            <p className="text-red-400 font-medium">Could not load the team</p>
            <p className="text-gray-400 text-sm mt-1">
              {error?.response?.data?.message ||
                (error?.response?.status === 404
                  ? "The server does not have the staff feature yet. Redeploy the backend."
                  : "The server did not respond. If it was asleep, wait a few seconds and try again.")}
            </p>
            <button
              onClick={() => refetch()}
              style={{ background: "#facc15", color: "#000" }}
              className="mt-4 px-5 py-2 rounded-lg text-sm font-semibold"
            >
              {isFetching ? "Trying…" : "Try again"}
            </button>
          </div>
        )}

        {/* ---------- WAITING FOR APPROVAL ---------- */}
        {tab === "pending" && !isLoading && !isError && (
          <div className="space-y-3">
            {pending.length === 0 && (
              <p className="text-gray-500 text-sm py-10 text-center">
                No one is waiting for approval.
              </p>
            )}

            {pending.map((u) => (
              <div
                key={u._id}
                className="bg-[#1E1E1E] border border-gray-800 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center gap-4"
              >
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <Avatar name={u.name} />
                  <div className="min-w-0">
                    <p className="text-white font-medium truncate">{u.name}</p>
                    <p className="text-gray-400 text-xs truncate">{u.email} · {u.phone}</p>
                    <p className="text-gray-500 text-xs mt-0.5">
                      Asked for {u.requestedRole || "a role"} · signed up {formatJoined(u.createdAt)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <select
                    className={selectClass}
                    value={picked[u._id] || u.requestedRole || "Waiter"}
                    onChange={(e) => setPicked({ ...picked, [u._id]: e.target.value })}
                    aria-label={`Role for ${u.name}`}
                  >
                    {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                  </select>
                  <button
                    onClick={() => handleApprove(u)}
                    disabled={approve.isPending}
                    style={{ background: "#16a34a", color: "#fff" }}
                    className="px-4 py-1.5 rounded-lg text-sm font-medium transition disabled:opacity-60"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => handleReject(u)}
                    disabled={reject.isPending}
                    style={{ background: "#b91c1c", color: "#fff" }}
                    className="px-4 py-1.5 rounded-lg text-sm font-medium transition disabled:opacity-60"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ---------- TEAM ---------- */}
        {tab === "team" && !isLoading && !isError && (
          <div className="space-y-3">
            {team.map((u) => {
              const isMe = u._id === me._id;
              const disabled = u.status === "Disabled";
              return (
                <div
                  key={u._id}
                  className={`bg-[#1E1E1E] border border-gray-800 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center gap-4 ${
                    disabled ? "opacity-60" : ""
                  }`}
                >
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <Avatar name={u.name} />
                    <div className="min-w-0">
                      <p className="text-white font-medium truncate">
                        {u.name} {isMe && <span className="text-xs text-yellow-400">(you)</span>}
                      </p>
                      <p className="text-gray-400 text-xs truncate">{u.email} · {u.phone}</p>
                      <p className={`text-xs mt-0.5 ${disabled ? "text-red-400" : "text-green-400"}`}>
                        {disabled ? "Disabled" : "Active"}
                      </p>
                    </div>
                  </div>

                  {isMe ? (
                    <span className="text-sm text-gray-400">{u.role}</span>
                  ) : (
                    <div className="flex items-center gap-2">
                      <select
                        className={selectClass}
                        value={u.role || ""}
                        onChange={(e) => handleRoleChange(u, e.target.value)}
                        aria-label={`Role for ${u.name}`}
                      >
                        {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                      </select>
                      <button
                        onClick={() => setStatus.mutate({ id: u._id, status: disabled ? "Active" : "Disabled" })}
                        disabled={setStatus.isPending}
                        style={darkBtn}
                        className="px-4 py-1.5 rounded-lg text-sm font-medium transition disabled:opacity-60"
                      >
                        {disabled ? "Enable" : "Disable"}
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <BottomNav />
    </div>
  );
};

export default Staff;
