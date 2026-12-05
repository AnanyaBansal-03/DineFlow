import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
  Navigate,
} from "react-router-dom";
import {
  LandingPage,
  Home,
  Auth,
  Orders,
  Tables,
  Menu,
  Dashboard,
} from "./pages"; 
import More from "./pages/More";
import Header from "./components/shared/Header";
import { useSelector } from "react-redux";
import { getHomeRoute } from "./utils";
import useLoadData from "./hooks/useLoadData";
import FullScreenLoader from "./components/shared/FullScreenLoader";
import OrderDetails from "./pages/OrderDetails";
import Kitchen from "./pages/kitchen/Kitchen";
import { SocketProvider } from "./context/SocketContext";
import WaiterDashboard from "./pages/WaiterDashboard";
import Pending from "./pages/Pending";
import Staff from "./pages/Staff";
import { NotificationProvider } from "./context/NotificationContext";
import Notifications from "./pages/Notifications"; // ✅ ADD THIS IMPORT

function Layout() {
  const isLoading = useLoadData();
  const location = useLocation();
  const { isAuth, role, status } = useSelector((state) => state.user);

  // Public routes that don't need authentication
  const publicRoutes = ["/", "/landing", "/auth"];
  const isPublicRoute = publicRoutes.includes(location.pathname);

  // Only show loader on protected routes when loading
  if (isLoading && !isPublicRoute) return <FullScreenLoader />;

  // Hide header on public routes
  const hideHeader = publicRoutes.includes(location.pathname) || location.pathname === "/pending";

  return (
    <div className="min-h-screen w-full bg-[#121212] overflow-x-hidden">
      {!hideHeader && <Header />}

      <Routes>
        {/* Root Route: everyone starts on the landing page */}
        <Route path="/" element={<Navigate to="/landing" replace />} />

        {/* Landing Page */}
        <Route path="/landing" element={<LandingPage />} />

        {/* Auth */}
        <Route
          path="/auth"
          element={isAuth ? <Navigate to={getHomeRoute(role, status)} replace /> : <Auth />}
        />

        {/* Waiting for an admin to approve the account */}
        <Route
          path="/pending"
          element={
            !isAuth ? (
              <Navigate to="/auth" replace />
            ) : status === "Pending" || !role ? (
              <Pending />
            ) : (
              <Navigate to={getHomeRoute(role, status)} replace />
            )
          }
        />

        {/* Staff approvals (Admin only) */}
        <Route
          path="/staff"
          element={
            <ProtectedRoutes allowedRoles={["Admin"]}>
              <Staff />
            </ProtectedRoutes>
          }
        />

        <Route
          path="/more"
          element={
            <ProtectedRoutes>
              <More />
            </ProtectedRoutes>
          }
        />

        {/* Waiter Dashboard Route */}
        <Route
          path="/waiter"
          element={
            <ProtectedRoutes allowedRoles={["Waiter", "Admin"]}>
              <WaiterDashboard />
            </ProtectedRoutes>
          }
        />

        {/* ✅ NOTIFICATIONS ROUTE - ADD THIS */}
        <Route
          path="/notifications"
          element={
            <ProtectedRoutes>
              <Notifications />
            </ProtectedRoutes>
          }
        />

        {/* Protected Routes with Role-Based Access */}
        <Route
          path="/home"
          element={
            <ProtectedRoutes allowedRoles={["Admin"]}>
              <Home />
            </ProtectedRoutes>
          }
        />

        <Route
          path="/orders"
          element={
            <ProtectedRoutes allowedRoles={["Waiter", "Admin"]}>
              <Orders />
            </ProtectedRoutes>
          }
        />

        <Route
          path="/orders/:id"
          element={
            <ProtectedRoutes allowedRoles={["Waiter", "Admin"]}>
              <OrderDetails />
            </ProtectedRoutes>
          }
        />

        <Route
          path="/tables"
          element={
            <ProtectedRoutes allowedRoles={["Waiter", "Admin"]}>
              <Tables />
            </ProtectedRoutes>
          }
        />

        <Route
          path="/menu"
          element={
            <ProtectedRoutes allowedRoles={["Waiter", "Admin"]}>
              <Menu />
            </ProtectedRoutes>
          }
        />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoutes allowedRoles={["Admin"]}>
              <Dashboard />
            </ProtectedRoutes>
          }
        />

        <Route
          path="/kitchen"
          element={
            <ProtectedRoutes allowedRoles={["Kitchen", "Admin"]}>
              <Kitchen />
            </ProtectedRoutes>
          }
        />

        {/* 404 */}
        <Route
          path="*"
          element={
            <div className="text-white text-center mt-20">
              404 - Page Not Found
            </div>
          }
        />
      </Routes>
    </div>
  );
}

// ProtectedRoutes with role-based access control
function ProtectedRoutes({ children, allowedRoles = [] }) {
  const { isAuth, role, status } = useSelector((state) => state.user);
  const location = useLocation();

  if (!isAuth) {
    return <Navigate to="/auth" state={{ from: location }} replace />;
  }

  // Not approved yet: nothing in the app is open to them
  if (status === "Pending" || !role) {
    return <Navigate to="/pending" replace />;
  }

  // If route has role restrictions, check if user's role is allowed
  if (allowedRoles.length > 0 && !allowedRoles.includes(role)) {
    // Send them to their own dashboard
    return <Navigate to={getHomeRoute(role, status)} replace />;
  }

  return children;
}

function App() {
  return (
    <SocketProvider>
      <NotificationProvider>
        <Router>
          <Layout />
        </Router>
      </NotificationProvider>
    </SocketProvider>
  );
}

export default App;