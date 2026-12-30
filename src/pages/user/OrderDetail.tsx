import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import axios from "axios";
import toast from "react-hot-toast";
import {
    MdAccessTime,
    MdCancel,
    MdCheckCircleOutline,
    MdContentCopy,
    MdDoneAll,
    MdRestaurant,
    MdThumbUp,
} from "react-icons/md";
import { getOrderById } from "../../api/orderApi";
import type { Order, OrderStatus } from "../../types/order";
import { formatIDRtoUSD } from "../../utils/currency";
import Reveal from "../../components/ui/Reveal";
import ErrorState from "../../components/ui/ErrorState";
import { Skeleton } from "../../components/ui/Skeleton";
import { OrderTypeLabel, StatusBadge, formatDate } from "../../components/ui/orderUi";

const STEPS: { status: OrderStatus; label: string; icon: React.ReactNode }[] = [
    { status: "pending", label: "Placed", icon: <MdAccessTime /> },
    { status: "confirmed", label: "Confirmed", icon: <MdThumbUp /> },
    { status: "preparing", label: "Preparing", icon: <MdRestaurant /> },
    { status: "ready", label: "Ready", icon: <MdCheckCircleOutline /> },
    { status: "completed", label: "Completed", icon: <MdDoneAll /> },
];

const delay = (i: number) => ({ animationDelay: `${i * 80}ms` });

const OrderDetailSkeleton = () => (
    <div role="status" aria-busy="true" aria-label="Loading" className="mx-auto max-w-3xl space-y-4 px-4 py-8">
        <Skeleton className="h-5 w-24" />
        <Skeleton className="h-10 w-1/2" />
        <Skeleton className="h-28 rounded-3xl" />
        <Skeleton className="h-40 rounded-3xl" />
        <Skeleton className="h-64 rounded-3xl" />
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
            setError(
                axios.isAxiosError(err) && err.response?.status === 404
                    ? "Order not found."
                    : "Failed to load this order. Please try again."
            );
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        fetchOrder();
    }, [fetchOrder]);

    const copyNumber = async () => {
        if (!order) return;
        try {
            await navigator.clipboard.writeText(String(order.orderNumber));
            toast.success("Order number copied");
        } catch {
            /* clipboard blocked */
        }
    };

    if (loading) return <OrderDetailSkeleton />;

    if (error || !order) {
        return (
            <div className="mx-auto max-w-3xl px-4 py-10">
                <ErrorState message={error ?? "Order not found."} onRetry={fetchOrder} />
            </div>
        );
    }

    const status = String(order.status ?? "pending").toLowerCase() as OrderStatus;
    const isCancelled = status === "cancelled";
    const currentStep = Math.max(0, STEPS.findIndex((s) => s.status === status));
    const itemCount = order.items.reduce((sum, it) => sum + it.quantity, 0);

    return (
        <div className="pb-12">
            <div className="mx-auto max-w-3xl px-4 py-6 md:py-10">
                <button
                    onClick={() => navigate("/orders")}
                    className="group mb-6 inline-flex items-center gap-2 text-sm font-medium text-muted transition hover:text-espresso motion-safe:animate-fade-up"
                >
                    <span aria-hidden className="transition-transform duration-300 group-hover:-translate-x-1">
                        ←
                    </span>
                    My orders
                </button>

                {/* Header */}
                <div className="mb-6 flex flex-wrap items-start justify-between gap-3 motion-safe:animate-fade-up" style={delay(1)}>
                    <div>
                        <p className="text-sm text-muted">Order</p>
                        <div className="flex items-center gap-2">
                            <h1 className="font-serif text-3xl font-bold text-espresso md:text-4xl">
                                #{order.orderNumber}
                            </h1>
                            <button
                                onClick={copyNumber}
                                aria-label="Copy order number"
                                className="flex h-8 w-8 items-center justify-center rounded-full text-muted transition hover:bg-sand hover:text-roast active:scale-90"
                            >
                                <MdContentCopy />
                            </button>
                        </div>
                        <p className="mt-1 text-sm text-muted">{formatDate(order.createdAt)}</p>
                    </div>
                    <StatusBadge status={order.status} />
                </div>

                <div className="space-y-6">
                    {/* Progress */}
                    <section
                        className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-sand-dark/60 motion-safe:animate-fade-up md:p-6"
                        style={delay(2)}
                    >
                        {isCancelled ? (
                            <div className="flex items-center gap-3 text-red-600">
                                <MdCancel className="text-3xl" />
                                <div>
                                    <p className="font-semibold">This order was cancelled</p>
                                    <p className="text-sm text-muted">No payment is needed for this order.</p>
                                </div>
                            </div>
                        ) : (
                            <ol className="flex items-start">
                                {STEPS.map((step, i) => {
                                    const done = i < currentStep;
                                    const current = i === currentStep;
                                    return (
                                        <li key={step.status} className="relative flex flex-1 flex-col items-center gap-2">
                                            {i > 0 && (
                                                <span
                                                    aria-hidden
                                                    className={`absolute right-1/2 top-5 h-0.5 w-full -translate-y-1/2 transition-colors duration-700 ${i <= currentStep ? "bg-toska" : "bg-sand-dark"
                                                        }`}
                                                />
                                            )}
                                            <span
                                                className={`relative z-10 flex h-10 w-10 items-center justify-center rounded-full text-xl transition duration-500 ${done || current
                                                    ? "bg-toska text-white"
                                                    : "bg-sand text-muted"
                                                    } ${current && status !== "completed" ? "ring-4 ring-toska/25 motion-safe:animate-pulse" : ""}`}
                                            >
                                                {step.icon}
                                            </span>
                                            <span
                                                className={`text-center text-xs font-semibold ${done || current ? "text-espresso" : "text-muted"
                                                    }`}
                                            >
                                                {step.label}
                                            </span>
                                        </li>
                                    );
                                })}
                            </ol>
                        )}
                    </section>

                    {/* Order info */}
                    <Reveal>
                        <section className="space-y-3 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-sand-dark/60 md:p-6">
                            <h2 className="font-serif text-xl font-bold text-espresso">Order info</h2>

                            <dl className="space-y-3 text-sm">
                                <div className="flex items-center justify-between gap-4">
                                    <dt className="text-muted">Type</dt>
                                    <dd className="font-semibold text-espresso">
                                        <OrderTypeLabel type={order.type} tableNumber={order.tableNumber} />
                                    </dd>
                                </div>

                                {order.type === "delivery" && (
                                    <div className="flex justify-between gap-4">
                                        <dt className="shrink-0 text-muted">Address</dt>
                                        <dd className="text-right font-semibold text-espresso">{order.deliveryAddress}</dd>
                                    </div>
                                )}

                                {order.type === "dine-in" && (
                                    <div className="flex justify-between gap-4">
                                        <dt className="text-muted">Table</dt>
                                        <dd className="font-semibold text-espresso">{order.tableNumber}</dd>
                                    </div>
                                )}

                                {order.type === "takeaway" && (
                                    <div className="flex justify-between gap-4">
                                        <dt className="text-muted">Pickup</dt>
                                        <dd className="font-semibold text-espresso">Collect at the counter</dd>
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
                    </Reveal>

                    {/* Items */}
                    <Reveal>
                        <section className="space-y-4 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-sand-dark/60 md:p-6">
                            <h2 className="font-serif text-xl font-bold text-espresso">
                                Items{" "}
                                <span className="font-sans text-sm font-normal text-muted">({itemCount})</span>
                            </h2>

                            <ul className="divide-y divide-sand-dark">
                                {order.items.map((item, i) => (
                                    <li key={`${item.menuItemId}-${i}`} className="flex gap-3 py-3 first:pt-0">
                                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-cream text-sm font-bold text-roast">
                                            {item.quantity}×
                                        </span>
                                        <div className="min-w-0 flex-1">
                                            <p className="font-semibold text-espresso">{item.name_en}</p>
                                            <p className="text-sm text-muted">{formatIDRtoUSD(item.price)} each</p>
                                            {item.notesItem && (
                                                <p className="mt-0.5 text-xs italic text-muted">“{item.notesItem}”</p>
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
                    </Reveal>

                    <Reveal>
                        <Link
                            to="/"
                            className="block w-full rounded-2xl border-2 border-roast px-4 py-3 text-center font-semibold text-roast transition hover:bg-roast/10 active:scale-[0.98]"
                        >
                            Order something else
                        </Link>
                    </Reveal>
                </div>
            </div>
        </div>
    );
};

export default OrderDetail;