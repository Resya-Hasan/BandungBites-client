import { Navigate, Outlet } from "react-router";
import { useSelector } from "react-redux";
import type { RootState } from "../../store/store";

const AdminRoute = () => {
    const { user, status } = useSelector(
        (state: RootState) => state.auth
    );

    if (status === "idle" || status === "loading") {
        return <div>Loading...</div>;
    }

    if (status === "unauthenticated") {
        return <Navigate to="/login" replace />;
    }

    if (user?.role !== "admin") {
        return <Navigate to="/" replace />;
    }

    return <Outlet />;
};

export default AdminRoute;