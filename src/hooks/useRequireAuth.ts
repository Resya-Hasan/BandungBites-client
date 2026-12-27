import { useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router";
import toast from "react-hot-toast";
import type { RootState } from "../store/store";

export const useRequireAuth = () => {
    const isLoggedIn = useSelector((state: RootState) => !!state.auth.accessToken);
    const navigate = useNavigate();
    const location = useLocation();

    return (action: () => void) => {
        if (isLoggedIn) {
            action();
            return;
        }
        toast("Please log in to continue");
        navigate("/login", { state: { from: location.pathname + location.search } });
    };
};