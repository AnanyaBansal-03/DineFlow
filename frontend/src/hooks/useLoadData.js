import { useDispatch } from "react-redux";
import { getUserData } from "../https";
import { useEffect, useState } from "react";
import { removeUser, setUser } from "../redux/slices/userSlice";
import { useNavigate, useLocation } from "react-router-dom";
import { enqueueSnackbar } from "notistack";
import { clearSession, getToken, loadUser, saveUser } from "../utils/session";

const publicRoutes = ["/", "/landing", "/auth"];

const useLoadData = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  // Only wait if there is a token but we don't yet know whose it is
  const [isLoading, setIsLoading] = useState(() => Boolean(getToken()) && !loadUser());

  useEffect(() => {
    const fetchUser = async () => {
      // No token means logged out: nothing to check
      if (!getToken()) {
        dispatch(removeUser());
        setIsLoading(false);
        return;
      }

      try {
        const { data } = await getUserData();
        // The user may have logged out while this request was in flight
        if (!getToken()) return;
        // Also picks up role or status changes made by an admin
        saveUser(data.data);
        dispatch(setUser(data.data));
      } catch (error) {
        const code = error.response?.data?.code;

        if (error.response?.status === 401 || code === "ACCOUNT_DISABLED") {
          clearSession();
          dispatch(removeUser());

          if (code === "ACCOUNT_DISABLED") {
            enqueueSnackbar(error.response.data.message, { variant: "error" });
          }

          // Only redirect if not already on a public route
          if (!publicRoutes.includes(location.pathname)) {
            navigate("/auth");
          }
        } else {
          console.error("Unexpected error:", error);
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchUser();
  }, [dispatch, navigate, location.pathname]);

  return isLoading;
};

export default useLoadData;
