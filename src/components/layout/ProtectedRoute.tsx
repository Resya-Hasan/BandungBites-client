import { Navigate, Outlet, useLocation } from "react-router";
import { useSelector } from "react-redux";
import type { RootState } from "../../store/store";

const ProtectedRoute = () => {
    const accessToken = useSelector((state: RootState) => state.auth.accessToken);
    const location = useLocation();

    if (!accessToken) {
        return (
            <Navigate
                to="/login"
                replace
                state={{ from: location.pathname + location.search }}
            />
        );
    }

    return <Outlet />;
};

export default ProtectedRoute;