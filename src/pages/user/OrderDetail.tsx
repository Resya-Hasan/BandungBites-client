import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { getOrderById } from "../../api/orderApi";
import type { Order, OrderStatus } from "../../types/order";
import { formatIDRtoUSD } from "../../utils/currency";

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

const OrderDetailSkeleton = () => (
    <div className="mx-auto max-w-3xl animate-pulse space-y-4 px-4 py-8">
        <div className="h-8 w-1/2 rounded-lg bg-sand" />
        <div className="h-6 w-32 rounded-full bg-sand" />
        <div className="h-64 w-full rounded-3xl bg-sand" />
        <div className="h-32 w-full rounded-3xl bg-sand" />
    </div>
);

const OrderDetail = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const [order, setOrder] = useState<Order | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchOrder = useCallback(async () => {
        if (!id) return;
        try {
            setLoading(true);
            setError(null);
            const result = await getOrderById(id);
            setOrder(result.data);
        } catch (err) {
            console.error("Error fetching order:", err);
            setError("Failed to load this order. Please try again.");
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        fetchOrder();
    }, [fetchOrder]);

    if (loading) return <OrderDetailSkeleton />;

    if (error || !order) {
        return (
            <div className="mx-auto flex min-h-[50vh] max-w-md flex-col items-center justify-center gap-4 px-4 text-center">
                <p className="text-lg text-muted">{error ?? "Order not found."}</p>
                <button
                    onClick={fetchOrder}
                    className="rounded-xl bg-roast px-5 py-2.5 font-semibold text-white transition hover:bg-espresso"
                >
                    Try Again
                </button>
            </div>
        );
    }

    const isDelivery = order.type === "delivery";
    const status = order.status ? STATUS_STYLE[order.status] : null;

    return (
        <div className="pb-12">
            <div className="mx-auto max-w-3xl px-4 py-6 md:py-10">
                <button
                    onClick={() => navigate("/orders")}
                    className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-muted transition hover:text-espresso"
                >
                    <span aria-hidden>←</span> My orders
                </button>

                {/* Header */}
                <div className="mb-8 flex flex-wrap items-start justify-between gap-3">
                    <div>
                        <p className="text-sm text-muted">Order</p>
                        <h1 className="text-2xl font-bold text-espresso md:text-3xl">
                            #{order.orderNumber}
                        </h1>
                        <p className="mt-1 text-sm text-muted">{formatDate(order.createdAt)}</p>
                    </div>
                    {status && (
                        <span
                            className={`rounded-full px-3 py-1 text-sm font-semibold ${status.className}`}
                        >
                            {status.label}
                        </span>
                    )}
                </div>

                <div className="space-y-6">
                    {/* Order info */}
                    <section className="space-y-3 rounded-3xl bg-white p-5 shadow-lg">
                        <h2 className="text-lg font-bold text-espresso">Order info</h2>

                        <dl className="space-y-3 text-sm">
                            <div className="flex justify-between gap-4">
                                <dt className="text-muted">Type</dt>
                                <dd className="font-semibold capitalize text-espresso">
                                    {isDelivery ? "🛵 Delivery" : "🍽️ Dine-in"}
                                </dd>
                            </div>
                            {isDelivery ? (
                                <div className="flex justify-between gap-4">
                                    <dt className="shrink-0 text-muted">Address</dt>
                                    <dd className="text-right font-semibold text-espresso">
                                        {order.deliveryAddress}
                                    </dd>
                                </div>
                            ) : (
                                <div className="flex justify-between gap-4">
                                    <dt className="text-muted">Table</dt>
                                    <dd className="font-semibold text-espresso">{order.tableNumber}</dd>
                                </div>
                            )}
                            {order.notes && (
                                <div className="flex justify-between gap-4">
                                    <dt className="shrink-0 text-muted">Note</dt>
                                    <dd className="text-right italic text-espresso">“{order.notes}”</dd>
                                </div>
                            )}
                        </dl>
                    </section>

                    {/* Items */}
                    <section className="space-y-4 rounded-3xl bg-white p-5 shadow-lg">
                        <h2 className="text-lg font-bold text-espresso">
                            Items ({order.items.length})
                        </h2>

                        <ul className="divide-y divide-sand-dark">
                            {order.items.map((item, i) => (
                                <li key={`${item.menuItemId}-${i}`} className="flex gap-3 py-3 first:pt-0">
                                    <div className="min-w-0 flex-1">
                                        <p className="font-semibold text-espresso">{item.name_en}</p>
                                        <p className="text-sm text-muted">
                                            {formatIDRtoUSD(item.price)} × {item.quantity}
                                        </p>
                                        {item.notesItem && (
                                            <p className="mt-0.5 text-xs italic text-muted">
                                                “{item.notesItem}”
                                            </p>
                                        )}
                                    </div>
                                    <p className="shrink-0 text-sm font-semibold text-espresso">
                                        {formatIDRtoUSD(item.subtotal)}
                                    </p>
                                </li>
                            ))}
                        </ul>

                        <hr className="border-sand-dark" />

                        <div className="flex items-center justify-between">
                            <span className="text-muted">Total</span>
                            <span className="text-2xl font-bold text-toska">
                                {formatIDRtoUSD(order.totalAmount)}
                            </span>
                        </div>
                    </section>

                    <Link
                        to="/"
                        className="block w-full rounded-2xl border-2 border-roast px-4 py-3 text-center font-semibold text-roast transition hover:bg-roast/10 active:scale-[0.98]"
                    >
                        Order something else
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default OrderDetail;