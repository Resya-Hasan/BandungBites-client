import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { useSelector } from "react-redux";
import {
    MdAdd,
    MdCategory,
    MdCheckCircle,
    MdNotificationsActive,
    MdPayments,
    MdReceiptLong,
    MdRestaurantMenu,
} from "react-icons/md";
import type { RootState } from "../../store/store";
import { getAllMenuItems } from "../../api/menuItemApi";
import { useAdminOrders } from "../../hooks/useAdminOrders";
import { formatIDRtoUSD } from "../../utils/currency";
import Reveal from "../../components/ui/Reveal";
import StatCard from "../../components/ui/StatCard";
import SectionHeader from "../../components/ui/SectionHeader";
import EmptyState from "../../components/ui/EmptyState";
import ErrorState from "../../components/ui/ErrorState";
import { Skeleton } from "../../components/ui/Skeleton";
import AdminOrderCard from "../../components/admin/AdminOrderCard";
import { ACTIVE, statusOf } from "../../components/admin/adminOrderStatus";

const dayKey = (d: Date) => d.toDateString();

const greeting = () => {
    const h = new Date().getHours();
    return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
};

const Dashboard = () => {
    const user = useSelector((s: RootState) => s.auth.user);
    const { orders, loading, error, reload, updateStatus } = useAdminOrders();
    const [dishCount, setDishCount] = useState<number | null>(null);
    const [grown, setGrown] = useState(false);

    useEffect(() => {
        getAllMenuItems("")
            .then((r) => setDishCount(r.data?.length ?? 0))
            .catch(() => setDishCount(null));
    }, []);

    // animasi batang tumbuh setelah data tampil
    useEffect(() => {
        if (loading) return;
        const t = setTimeout(() => setGrown(true), 150);
        return () => clearTimeout(t);
    }, [loading]);

    const data = useMemo(() => {
        const notCancelled = orders.filter((o) => statusOf(o) !== "cancelled");
        const todayKey = dayKey(new Date());
        const today = orders.filter((o) => dayKey(new Date(o.createdAt)) === todayKey);
        const todaySales = today
            .filter((o) => statusOf(o) !== "cancelled")
            .reduce((s, o) => s + o.totalAmount, 0);

        const waiting = orders
            .filter((o) => ACTIVE.includes(statusOf(o)))
            .sort((a, b) => +new Date(a.createdAt) - +new Date(b.createdAt));

        const week = Array.from({ length: 7 }, (_, i) => {
            const d = new Date();
            d.setDate(d.getDate() - (6 - i));
            const key = dayKey(d);
            const total = notCancelled
                .filter((o) => dayKey(new Date(o.createdAt)) === key)
                .reduce((s, o) => s + o.totalAmount, 0);
            return {
                label: d.toLocaleDateString("en-US", { weekday: "short" }),
                total,
                isToday: i === 6,
            };
        });

        const dishMap = new Map<string, number>();
        notCancelled.forEach((o) =>
            o.items.forEach((it) => dishMap.set(it.name_en, (dishMap.get(it.name_en) ?? 0) + it.quantity))
        );
        const top = [...dishMap.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);

        return { today, todaySales, waiting, week, top };
    }, [orders]);

    if (loading) {
        return (
            <div role="status" aria-busy="true" aria-label="Loading" className="space-y-6">
                <Skeleton className="h-40 rounded-3xl" />
                <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
                    {[0, 1, 2, 3].map((i) => (
                        <Skeleton key={i} className="h-20 rounded-2xl" />
                    ))}
                </div>
                <Skeleton className="h-64 rounded-3xl" />
            </div>
        );
    }

    if (error) return <ErrorState message={error} onRetry={reload} />;

    const { today, todaySales, waiting, week, top } = data;
    const maxWeek = Math.max(...week.map((w) => w.total), 1);
    const weekTotal = week.reduce((s, w) => s + w.total, 0);

    const stats = [
        { icon: <MdReceiptLong className="text-roast" />, label: "Orders today", value: String(today.length) },
        {
            icon: <MdNotificationsActive className="text-gold" />,
            label: "Waiting for you",
            value: String(waiting.length),
        },
        {
            icon: <MdPayments className="text-toska" />,
            label: "Sales today",
            value: formatIDRtoUSD(Number(todaySales.toFixed(2))),
        },
        {
            icon: <MdRestaurantMenu className="text-roast" />,
            label: "Dishes on menu",
            value: dishCount === null ? "–" : String(dishCount),
        },
    ];

    return (
        <div className="space-y-10">
            {/* Hero */}
            <Reveal>
                <section className="relative overflow-hidden rounded-3xl bg-linear-to-br from-roast to-espresso px-6 py-8 text-white shadow-lg md:px-10 md:py-10">
                    <div className="absolute -right-10 -top-10 h-52 w-52 rounded-full bg-toska/40 blur-3xl motion-safe:animate-float" />
                    <div className="absolute -bottom-12 left-1/3 h-40 w-40 rounded-full bg-gold/30 blur-3xl motion-safe:animate-float [animation-delay:-4s]" />
                    <div className="relative space-y-2">
                        <p className="text-white/75">
                            {new Date().toLocaleDateString("en-US", {
                                weekday: "long",
                                day: "numeric",
                                month: "long",
                            })}
                        </p>
                        <h1 className="font-serif text-3xl font-bold md:text-5xl">
                            {greeting()}, {user?.name ?? "Admin"}
                        </h1>
                        <p className="text-lg text-white/85">
                            {waiting.length > 0
                                ? `${waiting.length} ${waiting.length === 1 ? "order is" : "orders are"} waiting for you.`
                                : "Everything is up to date. Nice work!"}
                        </p>
                    </div>
                </section>
            </Reveal>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
                {stats.map((s, i) => (
                    <Reveal key={s.label} delay={i * 90}>
                        <StatCard inline {...s} />
                    </Reveal>
                ))}
            </div>

            {/* Orders that need action */}
            <section className="space-y-5">
                <SectionHeader
                    title="Orders that need you"
                    subtitle="The oldest orders are shown first. This list updates by itself."
                    action={
                        <Link
                            to="/admin/orders"
                            className="text-sm font-semibold text-toska-dark transition hover:text-toska"
                        >
                            See all orders →
                        </Link>
                    }
                />
                {waiting.length === 0 ? (
                    <EmptyState
                        icon={<MdCheckCircle />}
                        title="You're all caught up"
                        description="New orders will show up here automatically."
                    />
                ) : (
                    <div className="grid gap-4 lg:grid-cols-2">
                        {waiting.slice(0, 4).map((o, i) => (
                            <Reveal key={o._id} delay={i * 70}>
                                <AdminOrderCard order={o} onUpdate={updateStatus} />
                            </Reveal>
                        ))}
                    </div>
                )}
            </section>

            {/* Charts */}
            <div className="grid gap-6 lg:grid-cols-2">
                <Reveal>
                    <section className="h-full space-y-4 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-sand-dark/60 md:p-6">
                        <div>
                            <h2 className="font-serif text-xl font-bold text-espresso">Sales, last 7 days</h2>
                            <p className="text-sm text-muted">
                                Total this week:{" "}
                                <b className="text-toska">{formatIDRtoUSD(Number(weekTotal.toFixed(2)))}</b>
                            </p>
                        </div>
                        <div className="flex h-44 items-end gap-2">
                            {week.map((w, i) => {
                                const pct = (w.total / maxWeek) * 100;
                                return (
                                    <div
                                        key={i}
                                        title={`${w.label}: ${formatIDRtoUSD(Number(w.total.toFixed(2)))}`}
                                        className="group flex h-full flex-1 flex-col items-center justify-end gap-2"
                                    >
                                        <span className="text-[10px] font-semibold text-espresso opacity-0 transition group-hover:opacity-100">
                                            {formatIDRtoUSD(Number(w.total.toFixed(2)))}
                                        </span>
                                        <div className="flex w-full flex-1 items-end">
                                            <div
                                                style={{
                                                    height: grown ? `${pct}%` : "0%",
                                                    minHeight: grown ? "4px" : "0px",
                                                    transitionDelay: `${i * 70}ms`,
                                                }}
                                                className={`w-full rounded-t-xl transition-all duration-700 ease-out ${w.isToday ? "bg-toska" : "bg-sand-dark group-hover:bg-roast/60"
                                                    }`}
                                            />
                                        </div>
                                        <span
                                            className={`text-xs ${w.isToday ? "font-bold text-toska-dark" : "text-muted"
                                                }`}
                                        >
                                            {w.isToday ? "Today" : w.label}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    </section>
                </Reveal>

                <Reveal delay={90}>
                    <section className="h-full space-y-4 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-sand-dark/60 md:p-6">
                        <div>
                            <h2 className="font-serif text-xl font-bold text-espresso">Best sellers</h2>
                            <p className="text-sm text-muted">Dishes ordered the most (all time)</p>
                        </div>
                        {top.length === 0 ? (
                            <p className="py-8 text-center text-muted">No sales yet.</p>
                        ) : (
                            <ol className="space-y-4">
                                {top.map(([name, qty], i) => (
                                    <li key={name} className="space-y-1.5">
                                        <div className="flex items-center justify-between gap-3 text-sm">
                                            <span className="flex min-w-0 items-center gap-2 font-semibold text-espresso">
                                                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gold/30 text-xs font-bold text-roast">
                                                    {i + 1}
                                                </span>
                                                <span className="truncate">{name}</span>
                                            </span>
                                            <span className="shrink-0 text-muted">{qty} sold</span>
                                        </div>
                                        <div className="h-2.5 overflow-hidden rounded-full bg-sand">
                                            <div
                                                style={{
                                                    width: grown ? `${(qty / top[0][1]) * 100}%` : "0%",
                                                    transitionDelay: `${i * 90}ms`,
                                                }}
                                                className="h-full rounded-full bg-linear-to-r from-toska to-gold transition-all duration-700 ease-out"
                                            />
                                        </div>
                                    </li>
                                ))}
                            </ol>
                        )}
                    </section>
                </Reveal>
            </div>

            {/* Quick actions */}
            <Reveal>
                <div className="grid gap-3 sm:grid-cols-3">
                    {[
                        { to: "/admin/menu?new=1", icon: <MdAdd />, label: "Add a new dish" },
                        { to: "/admin/categories", icon: <MdCategory />, label: "Manage categories" },
                        { to: "/admin/orders", icon: <MdReceiptLong />, label: "See all orders" },
                    ].map((a) => (
                        <Link
                            key={a.to}
                            to={a.to}
                            className="group flex items-center gap-3 rounded-2xl bg-white p-4 font-semibold text-roast shadow-sm ring-1 ring-sand-dark/60 transition duration-300 hover:-translate-y-1 hover:shadow-md active:scale-[0.98]"
                        >
                            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-cream text-2xl text-toska transition-transform duration-300 group-hover:scale-110">
                                {a.icon}
                            </span>
                            {a.label}
                        </Link>
                    ))}
                </div>
            </Reveal>
        </div>
    );
};

export default Dashboard;