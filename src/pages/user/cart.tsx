import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import { getCartByUserId, removeItemFromCart, updateCartItemQuantity } from "../../api/cartApi";
import type { CartItem } from "../../types/cart";
import { formatIDRtoUSD } from "../../utils/currency";

const MAX_QUANTITY = 99;

const CartSkeleton = () => (
    <div className="mx-auto max-w-5xl animate-pulse space-y-4 px-4 py-8">
        <div className="h-9 w-40 rounded-lg bg-sand" />
        {[0, 1, 2].map((i) => (
            <div key={i} className="h-28 w-full rounded-3xl bg-sand" />
        ))}
    </div>
);

const Cart = () => {
    const navigate = useNavigate();

    const [items, setItems] = useState<CartItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [actionError, setActionError] = useState<string | null>(null);

    const fetchCart = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);
            const result = await getCartByUserId();
            // menuItemId bisa null kalau menu item sudah dihapus dari DB
            setItems(result.data.items.filter((i) => i.menuItemId));
        } catch (err) {
            console.error("Error fetching cart:", err);
            setError("Failed to load your cart. Please try again.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchCart();
    }, [fetchCart]);

    // Optimistic update + rollback kalau gagal
    const changeQuantity = async (item: CartItem, next: number) => {
        if (next < 1 || next > MAX_QUANTITY) return;
        const prev = items;
        setActionError(null);
        setItems(items.map((i) => (i._id === item._id ? { ...i, quantity: next } : i)));
        try {
            await updateCartItemQuantity(item.menuItemId._id, next);
        } catch (err) {
            console.error("Error updating quantity:", err);
            setItems(prev);
            setActionError("Failed to update quantity. Please try again.");
        }
    };

    const removeItem = async (item: CartItem) => {
        const prev = items;
        setActionError(null);
        setItems(items.filter((i) => i._id !== item._id));
        try {
            await removeItemFromCart(item.menuItemId._id);
        } catch (err) {
            console.error("Error removing item:", err);
            setItems(prev);
            setActionError("Failed to remove item. Please try again.");
        }
    };

    const handleCheckout = () => {
        navigate("/checkout", {
            state: {
                items: items.map((i) => ({
                    menuItemId: i.menuItemId._id,
                    quantity: i.quantity,
                    notesItem: "",
                })),
                preview: items.map((i) => ({
                    menuItemId: i.menuItemId._id,
                    name: i.menuItemId.name_en,
                    imageUrl: i.menuItemId.imageUrl,
                    price: i.menuItemId.price,
                })),
            },
        });
    };

    if (loading) return <CartSkeleton />;

    if (error) {
        return (
            <div className="mx-auto flex min-h-[50vh] max-w-md flex-col items-center justify-center gap-4 px-4 text-center">
                <p className="text-lg text-muted">{error}</p>
                <button
                    onClick={fetchCart}
                    className="rounded-xl bg-roast px-5 py-2.5 font-semibold text-white transition hover:bg-espresso"
                >
                    Try Again
                </button>
            </div>
        );
    }

    if (items.length === 0) {
        return (
            <div className="mx-auto flex min-h-[50vh] max-w-md flex-col items-center justify-center gap-3 px-4 text-center">
                <div className="text-6xl" aria-hidden>🛒</div>
                <h2 className="text-xl font-bold text-espresso">Your cart is empty</h2>
                <p className="text-muted">Add something delicious from the menu.</p>
                <Link
                    to="/menu"
                    className="mt-2 rounded-2xl bg-roast px-6 py-3 font-semibold text-white shadow-md transition hover:bg-espresso active:scale-[0.98]"
                >
                    Browse menu
                </Link>
            </div>
        );
    }

    const totalQty = items.reduce((sum, i) => sum + i.quantity, 0);
    const total = items.reduce((sum, i) => sum + i.menuItemId.price * i.quantity, 0);

    const checkoutButton = (
        <button
            type="button"
            onClick={handleCheckout}
            className="w-full rounded-2xl bg-roast px-4 py-3.5 font-semibold text-white shadow-md transition hover:bg-espresso active:scale-[0.98]"
        >
            Checkout · {formatIDRtoUSD(total)}
        </button>
    );

    return (
        <div className="pb-40 lg:pb-12">
            <div className="mx-auto max-w-5xl px-4 py-6 md:py-10">
                <h1 className="mb-8 text-3xl font-bold text-espresso md:text-4xl">
                    Cart <span className="text-xl font-medium text-muted">({totalQty})</span>
                </h1>

                <div className="grid gap-8 lg:grid-cols-[1fr_340px] lg:items-start">
                    {/* LEFT: items */}
                    <ul className="space-y-4">
                        {items.map((item) => {
                            const { menuItemId: menu } = item;
                            return (
                                <li
                                    key={item._id}
                                    className="flex gap-4 rounded-3xl bg-white p-4 shadow-md"
                                >
                                    <Link to={`/menu/${menu._id}`} className="shrink-0">
                                        <img
                                            src={menu.imageUrl}
                                            alt={menu.name_en}
                                            onError={(e) => {
                                                e.currentTarget.onerror = null;
                                                e.currentTarget.src = "/placeholder-food.png";
                                            }}
                                            className="h-24 w-24 rounded-2xl bg-sand object-cover md:h-28 md:w-28"
                                        />
                                    </Link>

                                    <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
                                        <div className="flex items-start justify-between gap-2">
                                            <div className="min-w-0">
                                                <Link
                                                    to={`/menu/${menu._id}`}
                                                    className="block truncate font-semibold text-espresso hover:underline"
                                                >
                                                    {menu.name_en}
                                                </Link>
                                                <p className="text-sm text-muted">
                                                    {formatIDRtoUSD(menu.price)}
                                                </p>
                                            </div>
                                            <button
                                                onClick={() => removeItem(item)}
                                                aria-label={`Remove ${menu.name_en}`}
                                                className="shrink-0 rounded-full p-1.5 text-muted transition hover:bg-red-50 hover:text-red-600"
                                            >
                                                <svg
                                                    xmlns="http://www.w3.org/2000/svg"
                                                    viewBox="0 0 24 24"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    strokeWidth="2"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    className="h-5 w-5"
                                                    aria-hidden
                                                >
                                                    <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6" />
                                                </svg>
                                            </button>
                                        </div>

                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-1 rounded-full bg-sand p-1">
                                                <button
                                                    onClick={() => changeQuantity(item, item.quantity - 1)}
                                                    disabled={item.quantity <= 1}
                                                    aria-label="Decrease quantity"
                                                    className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-lg font-semibold text-roast shadow-sm transition hover:bg-sand-dark active:scale-95 disabled:opacity-40"
                                                >
                                                    −
                                                </button>
                                                <span
                                                    className="w-8 text-center font-semibold text-espresso"
                                                    aria-live="polite"
                                                >
                                                    {item.quantity}
                                                </span>
                                                <button
                                                    onClick={() => changeQuantity(item, item.quantity + 1)}
                                                    disabled={item.quantity >= MAX_QUANTITY}
                                                    aria-label="Increase quantity"
                                                    className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-lg font-semibold text-roast shadow-sm transition hover:bg-sand-dark active:scale-95 disabled:opacity-40"
                                                >
                                                    +
                                                </button>
                                            </div>
                                            <p className="font-bold text-espresso">
                                                {formatIDRtoUSD(menu.price * item.quantity)}
                                            </p>
                                        </div>
                                    </div>
                                </li>
                            );
                        })}
                    </ul>

                    {/* RIGHT: summary */}
                    <aside className="space-y-4 rounded-3xl bg-white p-5 shadow-lg lg:sticky lg:top-6">
                        <h2 className="text-lg font-bold text-espresso">Summary</h2>

                        <div className="flex items-center justify-between text-sm">
                            <span className="text-muted">
                                Items ({totalQty})
                            </span>
                            <span className="font-semibold text-espresso">{formatIDRtoUSD(total)}</span>
                        </div>

                        <hr className="border-sand-dark" />

                        <div className="flex items-center justify-between">
                            <span className="text-muted">Total</span>
                            <span className="text-2xl font-bold text-toska">{formatIDRtoUSD(total)}</span>
                        </div>

                        {actionError && (
                            <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">
                                {actionError}
                            </p>
                        )}

                        <div className="hidden lg:block">{checkoutButton}</div>

                        <Link
                            to="/menu"
                            className="block text-center text-sm font-medium text-muted transition hover:text-espresso"
                        >
                            Continue shopping
                        </Link>
                    </aside>
                </div>
            </div>

            {/* Mobile sticky bar */}
            <div className="fixed inset-x-0 bottom-0 z-20 border-t border-sand-dark bg-cream/95 px-4 pb-4 pt-3 backdrop-blur lg:hidden">
                {actionError && (
                    <p role="alert" className="mb-2 text-center text-sm text-red-600">
                        {actionError}
                    </p>
                )}
                <div className="mb-2 flex items-center justify-between">
                    <span className="text-sm text-muted">Total</span>
                    <span className="text-lg font-bold text-espresso">{formatIDRtoUSD(total)}</span>
                </div>
                {checkoutButton}
            </div>
        </div>
    );
};

export default Cart;