import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import axios from "axios";
import { MdReceiptLong, MdSearchOff } from "react-icons/md";
import { FaMoneyBillWave } from "react-icons/fa";
import { MdOutlineTimer } from "react-icons/md";
import { getOrdersMe } from "../../api/orderApi";
import type { Order as OrderType, OrderStatus } from "../../types/order";
import { formatIDRtoUSD } from "../../utils/currency";
import Reveal from "../../components/ui/Reveal";
import StatCard from "../../components/ui/StatCard";
import ErrorState from "../../components/ui/ErrorState";
import EmptyState from "../../components/ui/EmptyState";
import { Skeleton } from "../../components/ui/Skeleton";
import { OrderTypeLabel, StatusBadge, formatDate, STATUS_STYLE } from "../../components/ui/orderUi";

type Filter = "all" | "active" | "completed" | "cancelled";

const FILTERS: { value: Filter; label: string }[] = [
    { value: "all", label: "All" },
    { value: "active", label: "Active" },
    { value: "completed", label: "Completed" },
    { value: "cancelled", label: "Cancelled" },
];

const NO_SCROLLBAR = "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden";

const statusOf = (o: OrderType): OrderStatus => o.status ?? "pending";

const matchesFilter = (order: OrderType, filter: Filter) => {
    if (filter === "all") return true;
    const status = statusOf(order);
    if (filter === "active") return STATUS_STYLE[status].active;
    return status === filter;
};

const OrdersSkeleton = () => (
    <div role="status" aria-busy="true" aria-label="Loading" className="mx-auto max-w-3xl space-y-6 px-4 py-8">
        <Skeleton className="h-36 rounded-3xl" />
        <div className="grid grid-cols-3 gap-3">
            {[0, 1, 2].map((i) => (
                <Skeleton key={i} className="h-24 rounded-2xl" />
            ))}
        </div>
        <Skeleton className="h-10 w-full rounded-full" />
        {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-36 rounded-3xl" />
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
            setOrders(response.data ?? []);
        } catch (err) {
            // 404 = user belum punya order, bukan error
            if (axios.isAxiosError(err) && err.response?.status === 404) {
                setOrders([]);
            } else {
                console.error("Error fetching orders:", err);
                setError("Failed to load your orders. Please try again.");
            }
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

    const activeCount = orders.filter((o) => matchesFilter(o, "active")).length;
    const totalSpent = orders
        .filter((o) => statusOf(o) !== "cancelled")
        .reduce((sum, o) => sum + o.totalAmount, 0);

    if (loading) return <OrdersSkeleton />;

    if (error) {
        return (
            <div className="mx-auto max-w-3xl px-4 py-10">
                <ErrorState message={error} onRetry={fetchOrders} />
            </div>
        );
    }

    if (orders.length === 0) {
        return (
            <div className="mx-auto max-w-3xl px-4 py-10">
                <EmptyState
                    icon={<MdReceiptLong />}
                    title="You don't have any orders yet"
                    description="When you place an order, it will show up here."
                    action={
                        <Link
                            to="/"
                            className="mt-2 rounded-2xl bg-roast px-6 py-3 font-semibold text-white shadow-md transition hover:bg-espresso active:scale-[0.97]"
                        >
                            Browse the menu
                        </Link>
                    }
                />
            </div>
        );
    }

    const stats = [
        { icon: <MdReceiptLong className="text-roast" />, label: "Orders", value: String(orders.length) },
        { icon: <MdOutlineTimer className="text-toska" />, label: "Active", value: String(activeCount) },
        {
            icon: <FaMoneyBillWave className="text-gold" />,
            label: "Total spent",
            value: formatIDRtoUSD(Number(totalSpent.toFixed(2))),
        },
    ];

    return (
        <div className="pb-12">
            <div className="mx-auto max-w-3xl space-y-6 px-4 py-6 md:py-10">
                {/* Hero */}
                <Reveal>
                    <section className="relative overflow-hidden rounded-3xl bg-linear-to-br from-roast to-espresso px-6 py-8 text-white shadow-lg md:px-10">
                        <div className="absolute -right-10 -top-10 h-52 w-52 rounded-full bg-toska/40 blur-3xl motion-safe:animate-float" />
                        <div className="absolute -bottom-12 left-1/3 h-40 w-40 rounded-full bg-gold/30 blur-3xl motion-safe:animate-float [animation-delay:-4s]" />
                        <div className="relative space-y-2">
                            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur">
                                <MdReceiptLong /> Order history
                            </span>
                            <h1 className="font-serif text-4xl font-bold md:text-5xl">My Orders</h1>
                            <p className="text-white/75">
                                {activeCount > 0
                                    ? `${activeCount} ${activeCount === 1 ? "order is" : "orders are"} on the way.`
                                    : "Everything you've ordered, in one place."}
                            </p>
                        </div>
                    </section>
                </Reveal>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-3">
                    {stats.map((s, i) => (
                        <Reveal key={s.label} delay={i * 90}>
                            <StatCard {...s} />
                        </Reveal>
                    ))}
                </div>

                {/* Filter tabs */}
                <Reveal>
                    <div className={`-mx-4 overflow-x-auto px-4 ${NO_SCROLLBAR}`}>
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
                                        className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition duration-300 active:scale-95 ${active
                                                ? "bg-roast text-white shadow-md"
                                                : "bg-white text-roast ring-1 ring-sand-dark hover:bg-sand"
                                            }`}
                                    >
                                        {f.label}
                                        <span className={`ml-1.5 text-xs ${active ? "text-white/70" : "text-muted"}`}>
                                            {count}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </Reveal>

                {/* List */}
                {visibleOrders.length === 0 ? (
                    <EmptyState
                        icon={<MdSearchOff />}
                        title={`No ${filter} orders`}
                        action={
                            <button
                                onClick={() => setFilter("all")}
                                className="rounded-xl bg-sand px-4 py-2 text-sm font-semibold text-roast transition hover:bg-sand-dark active:scale-95"
                            >
                                Show all
                            </button>
                        }
                    />
                ) : (
                    <ul key={filter} className="space-y-4">
                        {visibleOrders.map((order, i) => {
                            const itemCount = order.items.reduce((sum, it) => sum + it.quantity, 0);
                            const preview = order.items
                                .slice(0, 2)
                                .map((it) => `${it.quantity}× ${it.name_en}`)
                                .join(", ");
                            const extra = order.items.length - 2;

                            return (
                                <li key={order._id}>
                                    <Reveal delay={(i % 5) * 70}>
                                        <Link
                                            to={`/orders/${order._id}`}
                                            className="group block space-y-3 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-sand-dark/60 transition duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-roast/10 active:scale-[0.99]"
                                        >
                                            <div className="flex items-start justify-between gap-3">
                                                <div className="min-w-0">
                                                    <p className="font-serif text-lg font-bold text-espresso">
                                                        #{order.orderNumber}
                                                    </p>
                                                    <p className="text-xs text-muted">{formatDate(order.createdAt)}</p>
                                                </div>
                                                <StatusBadge status={order.status} />
                                            </div>

                                            <p className="truncate text-sm text-roast/90">
                                                {preview}
                                                {extra > 0 && <span className="text-muted"> +{extra} more</span>}
                                            </p>

                                            <hr className="border-sand-dark" />

                                            <div className="flex items-center justify-between gap-3">
                                                <div className="flex flex-wrap items-center gap-x-2 text-sm text-muted">
                                                    <OrderTypeLabel type={order.type} tableNumber={order.tableNumber} />
                                                    <span aria-hidden>·</span>
                                                    <span>
                                                        {itemCount} {itemCount === 1 ? "item" : "items"}
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <p className="text-lg font-bold text-toska">
                                                        {formatIDRtoUSD(order.totalAmount)}
                                                    </p>
                                                    <span
                                                        aria-hidden
                                                        className="text-roast transition duration-300 md:-translate-x-2 md:opacity-0 md:group-hover:translate-x-0 md:group-hover:opacity-100"
                                                    >
                                                        →
                                                    </span>
                                                </div>
                                            </div>
                                        </Link>
                                    </Reveal>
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