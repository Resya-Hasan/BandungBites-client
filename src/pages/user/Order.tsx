import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { getOrdersMe } from "../../api/orderApi";
import type { Order as OrderType, OrderStatus } from "../../types/order";
import { formatIDRtoUSD } from "../../utils/currency";

type Filter = "all" | "active" | "completed" | "cancelled";

const FILTERS: { value: Filter; label: string }[] = [
    { value: "all", label: "All" },
    { value: "active", label: "Active" },
    { value: "completed", label: "Completed" },
    { value: "cancelled", label: "Cancelled" },
];

const ACTIVE_STATUSES: OrderStatus[] = ["pending", "preparing", "ready"];

const STATUS_STYLE: Record<OrderStatus, { label: string; className: string }> = {
    pending: { label: "Pending", className: "bg-amber-100 text-amber-800" },
    preparing: { label: "Preparing", className: "bg-blue-100 text-blue-800" },
    ready: { label: "Ready", className: "bg-toska-50 text-toska-dark" },
    completed: { label: "Completed", className: "bg-green-100 text-green-800" },
    cancelled: { label: "Cancelled", className: "bg-red-100 text-red-700" },
};

const formatDate = (iso: string) =>
    new Date(iso).toLocaleString("en-US", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });

const matchesFilter = (order: OrderType, filter: Filter) => {
    if (filter === "all") return true;
    // order tanpa status (backend belum kirim) dianggap active
    const status = order.status ?? "pending";
    if (filter === "active") return ACTIVE_STATUSES.includes(status);
    return status === filter;
};

const OrdersSkeleton = () => (
    <div className="mx-auto max-w-3xl animate-pulse space-y-4 px-4 py-8">
        <div className="h-9 w-40 rounded-lg bg-sand" />
        <div className="h-10 w-full rounded-full bg-sand" />
        {[0, 1, 2].map((i) => (
            <div key={i} className="h-32 w-full rounded-3xl bg-sand" />
        ))}
    </div>
);

const Order = () => {
    const [orders, setOrders] = useState<OrderType[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [filter, setFilter] = useState<Filter>("all");

    const fetchOrders = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await getOrdersMe();
            setOrders(response.data);
        } catch (err) {
            console.error("Error fetching orders:", err);
            setError("Failed to load your orders. Please try again.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchOrders();
    }, [fetchOrders]);

    const visibleOrders = useMemo(
        () =>
            orders
                .filter((o) => matchesFilter(o, filter))
                .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)),
        [orders, filter]
    );

    if (loading) return <OrdersSkeleton />;

    if (error) {
        return (
            <div className="mx-auto flex min-h-[50vh] max-w-md flex-col items-center justify-center gap-4 px-4 text-center">
                <p className="text-lg text-muted">{error}</p>
                <button
                    onClick={fetchOrders}
                    className="rounded-xl bg-roast px-5 py-2.5 font-semibold text-white transition hover:bg-espresso"
                >
                    Try Again
                </button>
            </div>
        );
    }

    if (orders.length === 0) {
        return (
            <div className="mx-auto flex min-h-[50vh] max-w-md flex-col items-center justify-center gap-3 px-4 text-center">
                <div className="text-6xl" aria-hidden>🧾</div>
                <h2 className="text-xl font-bold text-espresso">No orders yet</h2>
                <p className="text-muted">Your orders will appear here once you place one.</p>
                <Link
                    to="/menu"
                    className="mt-2 rounded-2xl bg-roast px-6 py-3 font-semibold text-white shadow-md transition hover:bg-espresso active:scale-[0.98]"
                >
                    Browse menu
                </Link>
            </div>
        );
    }

    return (
        <div className="pb-12">
            <div className="mx-auto max-w-3xl px-4 py-6 md:py-10">
                <h1 className="mb-6 text-3xl font-bold text-espresso md:text-4xl">My Orders</h1>

                {/* Filter tabs */}
                <div className="-mx-4 mb-6 overflow-x-auto px-4">
                    <div className="inline-flex gap-2" role="tablist">
                        {FILTERS.map((f) => {
                            const active = filter === f.value;
                            const count = orders.filter((o) => matchesFilter(o, f.value)).length;
                            return (
                                <button
                                    key={f.value}
                                    role="tab"
                                    aria-selected={active}
                                    onClick={() => setFilter(f.value)}
                                    className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition active:scale-95 ${active
                                        ? "bg-roast text-white shadow-sm"
                                        : "bg-white text-muted hover:text-espresso"
                                        }`}
                                >
                                    {f.label}
                                    <span className={`ml-1.5 ${active ? "text-white/70" : "text-muted/70"}`}>
                                        {count}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {visibleOrders.length === 0 ? (
                    <p className="py-12 text-center text-muted">No orders in this category.</p>
                ) : (
                    <ul className="space-y-4">
                        {visibleOrders.map((order) => {
                            const status = order.status ? STATUS_STYLE[order.status] : null;
                            const isDelivery = order.type === "delivery";
                            const itemCount = order.items.reduce((sum, i) => sum + i.quantity, 0);
                            const preview = order.items
                                .slice(0, 2)
                                .map((i) => `${i.quantity}× ${i.name_en}`)
                                .join(", ");
                            const extra = order.items.length - 2;

                            return (
                                <li key={order._id}>
                                    <Link
                                        to={`/orders/${order._id}`}
                                        className="block space-y-3 rounded-3xl bg-white p-5 shadow-md transition hover:shadow-lg active:scale-[0.99]"
                                    >
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="min-w-0">
                                                <p className="font-bold text-espresso">#{order.orderNumber}</p>
                                                <p className="text-xs text-muted">{formatDate(order.createdAt)}</p>
                                            </div>
                                            {status && (
                                                <span
                                                    className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${status.className}`}
                                                >
                                                    {status.label}
                                                </span>
                                            )}
                                        </div>

                                        <p className="truncate text-sm text-roast/90">
                                            {preview}
                                            {extra > 0 && <span className="text-muted"> +{extra} more</span>}
                                        </p>

                                        <hr className="border-sand-dark" />

                                        <div className="flex items-center justify-between">
                                            <p className="text-sm text-muted">
                                                {isDelivery ? "🛵 Delivery" : `🍽️ Table ${order.tableNumber}`}
                                                {" · "}
                                                {itemCount} {itemCount === 1 ? "item" : "items"}
                                            </p>
                                            <p className="text-lg font-bold text-toska">
                                                {formatIDRtoUSD(order.totalAmount)}
                                            </p>
                                        </div>
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                )}
            </div>
        </div>
    );
};

export default Order;