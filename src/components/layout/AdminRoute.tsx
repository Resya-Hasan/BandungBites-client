import { Navigate, Outlet, useLocation } from "react-router";
import { useSelector } from "react-redux";
import type { RootState } from "../../store/store";

const AdminRoute = () => {
    const accessToken = useSelector((s: RootState) => s.auth.accessToken);
    const role = useSelector((s: RootState) => s.auth.user?.role);
    const location = useLocation();

    if (!accessToken) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
    if (role !== "admin") return <Navigate to="/" replace />;
    return <Outlet />;
};

export default AdminRoute;