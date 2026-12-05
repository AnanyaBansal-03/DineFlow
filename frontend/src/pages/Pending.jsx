import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useMutation, useQuery } from "@tanstack/react-query";
import { enqueueSnackbar } from "notistack";
import { FaHourglassHalf } from "react-icons/fa";
import logo from "../assets/images/logo.png";
import { getUserData, logout } from "../https";
import { removeUser, setUser } from "../redux/slices/userSlice";
import { clearSession, saveUser } from "../utils/session";

// Shown to people who signed up but have not been approved by an Admin yet
const Pending = () => {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.user);

  useEffect(() => {
    document.title = "DineFlow | Waiting for approval";
  }, []);

  // Checks every few seconds, so the dashboard opens as soon as an Admin approves
  const { data, error, refetch, isFetching } = useQuery({
    queryKey: ["me"],
    queryFn: getUserData,
    refetchInterval: 8000,
    retry: false,
  });

  useEffect(() => {
    const fresh = data?.data?.data;
    if (!fresh) return;
    saveUser(fresh);
    dispatch(setUser(fresh));
    // Once the status is Active, the route guard sends them to their dashboard
  }, [data, dispatch]);

  useEffect(() => {
    if (error?.response?.data?.code === "ACCOUNT_DISABLED") {
      enqueueSnackbar(error.response.data.message, { variant: "error" });
      clearSession();
      dispatch(removeUser());
    }
  }, [error, dispatch]);

  const logoutMutation = useMutation({
    mutationFn: () => logout(),
    onSettled: () => {
      clearSession();
      window.location.replace("/landing");
    },
  });

  const firstName = (user.name || "there").split(" ")[0];

  return (
    <div className="min-h-screen w-full bg-[#121212] flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-[#1E1E1E] border border-gray-800 rounded-2xl p-8 text-center">
        <img src={logo} alt="DineFlow" className="h-12 w-12 rounded-full mx-auto mb-6" />

        <div className="mx-auto mb-5 w-16 h-16 rounded-full bg-yellow-400/10 border border-yellow-400/40 flex items-center justify-center">
          <FaHourglassHalf className="text-yellow-400 text-2xl" />
        </div>

        <h1 className="text-xl font-semibold text-white">Waiting for approval</h1>
        <p className="text-gray-400 mt-3 text-sm leading-relaxed">
          Hi {firstName}, your account has been created. An admin needs to approve it
          before you can open your dashboard.
        </p>

        {user.requestedRole && (
          <p className="mt-4 text-sm text-gray-400">
            You asked to join as{" "}
            <span className="text-yellow-400 font-medium">{user.requestedRole}</span>
          </p>
        )}

        <p className="text-gray-500 text-xs mt-4">
          This page checks automatically. You can also leave and log in again later.
        </p>

        <div className="mt-6 flex gap-3">
          <button
            onClick={() => refetch()}
            disabled={isFetching}
            style={{ background: "#facc15", color: "#000" }}
            className="flex-1 py-2.5 rounded-lg font-semibold transition disabled:opacity-60"
          >
            {isFetching ? "Checking..." : "Check status"}
          </button>
          <button
            onClick={() => logoutMutation.mutate()}
            style={{ background: "#2f2f2f", color: "#fff" }}
            className="flex-1 py-2.5 rounded-lg font-medium transition"
          >
            Log out
          </button>
        </div>
      </div>
    </div>
  );
};

export default Pending;
