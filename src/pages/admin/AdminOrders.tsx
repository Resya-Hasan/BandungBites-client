import { useMemo, useState } from "react";
import { MdReceiptLong, MdSearch, MdSearchOff } from "react-icons/md";
import { useAdminOrders } from "../../hooks/useAdminOrders";
import Reveal from "../../components/ui/Reveal";
import ErrorState from "../../components/ui/ErrorState";
import EmptyState from "../../components/ui/EmptyState";
import { Skeleton } from "../../components/ui/Skeleton";
import AdminOrderCard from "../../components/admin/AdminOrderCard";
import { ACTIVE, statusOf } from "../../components/admin/adminOrderStatus";
import { PageHeader, inputClass } from "../../components/admin/ui";
import type { Order } from "../../types/order";

type Tab = "action" | "done" | "cancelled" | "all";

const TABS: { value: Tab; label: string }[] = [
    { value: "action", label: "Needs action" },
    { value: "done", label: "Done" },
    { value: "cancelled", label: "Cancelled" },
    { value: "all", label: "All" },
];

const matches = (o: Order, tab: Tab) => {
    const s = statusOf(o);
    if (tab === "all") return true;
    if (tab === "action") return ACTIVE.includes(s);
    if (tab === "done") return s === "completed";
    return s === "cancelled";
};

const AdminOrders = () => {
    const { orders, loading, error, reload, updateStatus } = useAdminOrders();
    const [tab, setTab] = useState<Tab>("action");
    const [query, setQuery] = useState("");

    const visible = useMemo(() => {
        const q = query.trim().replace("#", "").toLowerCase();
        const list = orders
            .filter((o) => matches(o, tab))
            .filter((o) => !q || String(o.orderNumber).toLowerCase().includes(q));
        // yang perlu diproses: paling lama dulu. Lainnya: paling baru dulu
        return list.sort((a, b) =>
            tab === "action"
                ? +new Date(a.createdAt) - +new Date(b.createdAt)
                : +new Date(b.createdAt) - +new Date(a.createdAt)
        );
    }, [orders, tab, query]);

    return (
        <div>
            <PageHeader
                title="Orders"
                description="Follow each order from new to done. New orders appear by themselves."
            />

            {loading ? (
                <div role="status" aria-busy="true" aria-label="Loading" className="space-y-4">
                    <Skeleton className="h-12 rounded-full" />
                    <div className="grid gap-4 lg:grid-cols-2">
                        {[0, 1].map((i) => (
                            <Skeleton key={i} className="h-72 rounded-3xl" />
                        ))}
                    </div>
                </div>
            ) : error ? (
                <ErrorState message={error} onRetry={reload} />
            ) : (
                <div className="space-y-6">
                    <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                        <div role="tablist" className="flex flex-wrap gap-2">
                            {TABS.map((t) => {
                                const active = tab === t.value;
                                const count = orders.filter((o) => matches(o, t.value)).length;
                                return (
                                    <button
                                        key={t.value}
                                        role="tab"
                                        aria-selected={active}
                                        onClick={() => setTab(t.value)}
                                        className={`rounded-full px-4 py-2.5 text-sm font-semibold transition duration-300 active:scale-95 ${active
                                                ? "bg-roast text-white shadow-md"
                                                : "bg-white text-roast ring-1 ring-sand-dark hover:bg-cream"
                                            }`}
                                    >
                                        {t.label}
                                        <span className={`ml-1.5 text-xs ${active ? "text-white/70" : "text-muted"}`}>
                                            {count}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>

                        <div className="relative md:w-72">
                            <MdSearch className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-xl text-muted" />
                            <input
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                placeholder="Find by order number…"
                                aria-label="Find order by number"
                                className={`${inputClass()} rounded-full bg-white py-2.5 pl-11`}
                            />
                        </div>
                    </div>

                    {visible.length === 0 ? (
                        <EmptyState
                            icon={query ? <MdSearchOff /> : <MdReceiptLong />}
                            title={query ? `No order matches “${query}”` : "No orders here"}
                            description={
                                query
                                    ? "Check the number and try again."
                                    : tab === "action"
                                        ? "You're all caught up. New orders will appear here."
                                        : "Nothing in this list yet."
                            }
                        />
                    ) : (
                        <div key={`${tab}-${query}`} className="grid gap-4 lg:grid-cols-2">
                            {visible.map((o, i) => (
                                <Reveal key={o._id} delay={(i % 4) * 70}>
                                    <AdminOrderCard order={o} onUpdate={updateStatus} />
                                </Reveal>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default AdminOrders;