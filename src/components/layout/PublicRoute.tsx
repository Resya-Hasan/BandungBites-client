import type { RootState } from "../../store/store";
import { useSelector } from "react-redux";
import { Navigate, Outlet, useLocation } from "react-router";

const PublicRoute = () => {
    const accessToken = useSelector((state: RootState) => state.auth.accessToken);
    const location = useLocation();

    if (accessToken) {
        const from = (location.state as { from?: string } | null)?.from ?? "/";
        return <Navigate to={from} replace />;
    }

    return <Outlet />;
};

export default PublicRoute