import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { getOrders, updateOrder } from "../api/orderApi";
import type { Order, OrderStatus } from "../types/order";
import { ADMIN_STATUS } from "../components/admin/adminOrderStatus";

const REFRESH_MS = 30_000;

export const useAdminOrders = () => {
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const load = useCallback(async (silent = false) => {
        try {
            if (!silent) {
                setLoading(true);
                setError(null);
            }
            const res = await getOrders();
            setOrders(res.data ?? []);
        } catch (err) {
            if (axios.isAxiosError(err) && err.response?.status === 404) {
                setOrders([]); // belum ada order
            } else if (!silent) {
                console.error("Error fetching orders:", err);
                setError("Couldn't load the orders. Please check your connection and try again.");
            }
        } finally {
            if (!silent) setLoading(false);
        }
    }, []);

    // muat awal + refresh otomatis supaya order baru muncul sendiri
    useEffect(() => {
        load();
        const t = setInterval(() => load(true), REFRESH_MS);
        return () => clearInterval(t);
    }, [load]);

    const updateStatus = async (id: string, status: OrderStatus) => {
        try {
            await updateOrder(id, { status });
            setOrders((cur) => cur.map((o) => (o._id === id ? { ...o, status } : o)));
            const num = orders.find((o) => o._id === id)?.orderNumber;
            toast.success(`Order #${num}: ${ADMIN_STATUS[status].label}`);
        } catch (err) {
            console.error("Error updating order:", err);
            toast.error("Couldn't update the order. Please try again.");
        }
    };

    return { orders, loading, error, reload: () => load(), updateStatus };
};