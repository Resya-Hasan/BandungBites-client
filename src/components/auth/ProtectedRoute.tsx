import { Navigate, Outlet } from "react-router"
import { useSelector } from "react-redux";
import type { RootState } from "../../store/store";
import { Navbar } from "../layout/navbar";

const ProtectedRoute = () => {
    const accessToken = useSelector(
        (state: RootState) => state.auth.accessToken
    )

    if (!accessToken) {
        return <Navigate to="/login" replace />;
    }

    return (
        <>
            <Navbar />

            <main className="px-5 lg:px-12 xl:px-38 2xl:px-96 py-4">
                <Outlet />
            </main>
        </>
    )
}

export default ProtectedRoute