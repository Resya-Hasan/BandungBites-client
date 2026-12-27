import { useCallback, useEffect, useState } from "react";
import { useSelector } from "react-redux";
import type { RootState } from "../store/store";
import { getCartByUserId } from "../api/cartApi";

export const CART_EVENT = "cart:changed";

export const useCartCount = () => {
    const isLoggedIn = useSelector((s: RootState) => !!s.auth.accessToken);
    const [count, setCount] = useState(0);

    const refresh = useCallback(async () => {
        if (!isLoggedIn) return setCount(0);
        try {
            const res = await getCartByUserId();
            const items = (res.data?.items ?? []).filter((i) => i.menuItemId);
            setCount(items.reduce((sum, i) => sum + i.quantity, 0));
        } catch {
            setCount(0);
        }
    }, [isLoggedIn]);

    useEffect(() => {
        refresh();
        window.addEventListener(CART_EVENT, refresh);
        return () => window.removeEventListener(CART_EVENT, refresh);
    }, [refresh]);

    return count;
};

export const notifyCartChanged = () => window.dispatchEvent(new Event(CART_EVENT));