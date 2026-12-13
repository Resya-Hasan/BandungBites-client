import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router";
import { createOrder } from "../../api/orderApi";
import { formatIDRtoUSD } from "../../utils/currency";

type OrderType = "delivery" | "dine-in";

interface CheckoutItem {
    menuItemId: string;
    quantity: number;
    notesItem: string;
}
interface PreviewItem {
    menuItemId: string;
    name: string;
    imageUrl: string;
    price: number;
}

const ORDER_TYPES: { value: OrderType; label: string; icon: string }[] = [
    { value: "delivery", label: "Delivery", icon: "🛵" },
    { value: "dine-in", label: "Dine-in", icon: "🍽️" },
];

const Checkout = () => {
    const { state } = useLocation();
    const navigate = useNavigate();

    const [type, setType] = useState<OrderType>("delivery");
    const [deliveryAddress, setDeliveryAddress] = useState("");
    const [tableNumber, setTableNumber] = useState("");
    const [orderNotes, setOrderNotes] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    if (!state?.items) return <Navigate to="/menu" replace />;

    const items: CheckoutItem[] = state.items;
    const preview: PreviewItem[] = state.preview ?? [];

    const rows = items.map((item) => ({
        ...item,
        info: preview.find((p) => p.menuItemId === item.menuItemId),
    }));
    const total = rows.reduce((sum, r) => sum + (r.info?.price ?? 0) * r.quantity, 0);

    const isValid =
        type === "delivery" ? deliveryAddress.trim().length >= 10 : tableNumber.trim().length > 0;

    const handlePlaceOrder = async () => {
        if (!isValid || submitting) return;
        try {
            setSubmitting(true);
            setError(null);
            const result = await createOrder({
                items,
                notes: orderNotes.trim(),
                type,
                tableNumber: type === "dine-in" ? tableNumber.trim() : "",
                deliveryAddress: type === "delivery" ? deliveryAddress.trim() : "",
            });
            navigate(`/orders/${result.data._id}`, { replace: true });
        } catch (err) {
            console.error("Error creating order:", err);
            setError("Failed to place your order. Please try again.");
        } finally {
            setSubmitting(false);
        }
    };

    const placeOrderButton = (
        <button
            type="button"
            onClick={handlePlaceOrder}
            disabled={!isValid || submitting}
            className="w-full rounded-2xl bg-roast px-4 py-3.5 font-semibold text-white shadow-md transition hover:bg-espresso active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
        >
            {submitting ? "Placing order..." : `Place Order · ${formatIDRtoUSD(total)}`}
        </button>
    );

    return (
        <div className="pb-40 lg:pb-12">
            <div className="mx-auto max-w-5xl px-4 py-6 md:py-10">
                <button
                    onClick={() => navigate(-1)}
                    className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-muted transition hover:text-espresso"
                >
                    <span aria-hidden>←</span> Back
                </button>

                <h1 className="mb-8 text-3xl font-bold text-espresso md:text-4xl">Checkout</h1>

                <div className="grid gap-8 lg:grid-cols-[1fr_380px] lg:items-start">
                    {/* LEFT: form */}
                    <div className="space-y-6">
                        {/* Order type */}
                        <section className="space-y-3">
                            <h2 className="text-sm font-semibold text-espresso">Order type</h2>
                            <div className="grid grid-cols-2 gap-3" role="radiogroup">
                                {ORDER_TYPES.map((t) => {
                                    const active = type === t.value;
                                    return (
                                        <button
                                            key={t.value}
                                            type="button"
                                            role="radio"
                                            aria-checked={active}
                                            onClick={() => setType(t.value)}
                                            className={`flex items-center justify-center gap-2 rounded-2xl border-2 px-4 py-4 font-semibold transition active:scale-[0.98] ${active
                                                    ? "border-toska bg-toska-50 text-toska-dark"
                                                    : "border-sand-dark bg-white text-muted hover:border-roast/40"
                                                }`}
                                        >
                                            <span aria-hidden>{t.icon}</span>
                                            {t.label}
                                        </button>
                                    );
                                })}
                            </div>
                        </section>

                        {/* Conditional field */}
                        <section className="space-y-2">
                            {type === "delivery" ? (
                                <>
                                    <label htmlFor="address" className="text-sm font-semibold text-espresso">
                                        Delivery address
                                    </label>
                                    <textarea
                                        id="address"
                                        value={deliveryAddress}
                                        onChange={(e) => setDeliveryAddress(e.target.value)}
                                        rows={3}
                                        placeholder="Street, number, district, landmark..."
                                        className="w-full resize-none rounded-2xl border border-sand-dark bg-white px-4 py-3 text-sm text-espresso placeholder:text-muted/70 focus:border-toska focus:outline-none focus:ring-2 focus:ring-toska/30"
                                    />
                                    {deliveryAddress.length > 0 && deliveryAddress.trim().length < 10 && (
                                        <p className="text-xs text-red-600">Please enter a more complete address.</p>
                                    )}
                                </>
                            ) : (
                                <>
                                    <label htmlFor="table" className="text-sm font-semibold text-espresso">
                                        Table number
                                    </label>
                                    <input
                                        id="table"
                                        type="text"
                                        inputMode="numeric"
                                        value={tableNumber}
                                        onChange={(e) => setTableNumber(e.target.value)}
                                        maxLength={10}
                                        placeholder="e.g. 12"
                                        className="w-full rounded-2xl border border-sand-dark bg-white px-4 py-3 text-sm text-espresso placeholder:text-muted/70 focus:border-toska focus:outline-none focus:ring-2 focus:ring-toska/30"
                                    />
                                </>
                            )}
                        </section>

                        {/* Order notes */}
                        <section className="space-y-2">
                            <label htmlFor="orderNotes" className="text-sm font-semibold text-espresso">
                                Note for the restaurant <span className="font-normal text-muted">(optional)</span>
                            </label>
                            <textarea
                                id="orderNotes"
                                value={orderNotes}
                                onChange={(e) => setOrderNotes(e.target.value)}
                                maxLength={200}
                                rows={2}
                                placeholder="e.g. please include cutlery"
                                className="w-full resize-none rounded-2xl border border-sand-dark bg-white px-4 py-3 text-sm text-espresso placeholder:text-muted/70 focus:border-toska focus:outline-none focus:ring-2 focus:ring-toska/30"
                            />
                        </section>
                    </div>

                    {/* RIGHT: summary */}
                    <aside className="space-y-4 rounded-3xl bg-white p-5 shadow-lg lg:sticky lg:top-6">
                        <h2 className="text-lg font-bold text-espresso">Order summary</h2>

                        <ul className="divide-y divide-sand-dark">
                            {rows.map((r) => (
                                <li key={r.menuItemId} className="flex gap-3 py-3 first:pt-0">
                                    <img
                                        src={r.info?.imageUrl}
                                        alt={r.info?.name ?? "Menu item"}
                                        onError={(e) => {
                                            e.currentTarget.onerror = null;
                                            e.currentTarget.src = "/placeholder-food.png";
                                        }}
                                        className="h-16 w-16 shrink-0 rounded-xl bg-sand object-cover"
                                    />
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate font-semibold text-espresso">{r.info?.name ?? "Item"}</p>
                                        <p className="text-sm text-muted">× {r.quantity}</p>
                                        {r.notesItem && (
                                            <p className="mt-0.5 truncate text-xs italic text-muted">“{r.notesItem}”</p>
                                        )}
                                    </div>
                                    <p className="shrink-0 text-sm font-semibold text-espresso">
                                        {formatIDRtoUSD((r.info?.price ?? 0) * r.quantity)}
                                    </p>
                                </li>
                            ))}
                        </ul>

                        <hr className="border-sand-dark" />

                        <div className="flex items-center justify-between">
                            <span className="text-muted">Total</span>
                            <span className="text-2xl font-bold text-toska">{formatIDRtoUSD(total)}</span>
                        </div>

                        {error && (
                            <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">
                                {error}
                            </p>
                        )}

                        <div className="hidden lg:block">{placeOrderButton}</div>
                    </aside>
                </div>
            </div>

            {/* Mobile sticky bar */}
            <div className="fixed inset-x-0 bottom-0 z-20 border-t border-sand-dark bg-cream/95 px-4 pb-4 pt-3 backdrop-blur lg:hidden">
                {error && (
                    <p role="alert" className="mb-2 text-center text-sm text-red-600">
                        {error}
                    </p>
                )}
                {placeOrderButton}
            </div>
        </div>
    );
};

export default Checkout;