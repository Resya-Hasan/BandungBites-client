import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
import axios from "axios";
import { MdAdd, MdArrowForward, MdDeleteOutline, MdRemove, MdShoppingCart } from "react-icons/md";
import {
    addItemToCart,
    getCartByUserId,
    removeItemFromCart,
    updateCartItemQuantity,
} from "../../api/cartApi";
import type { CartItem } from "../../types/cart";
import { formatIDRtoUSD } from "../../utils/currency";
import Reveal from "../../components/ui/Reveal";
import ErrorState from "../../components/ui/ErrorState";
import EmptyState from "../../components/ui/EmptyState";
import LoadingButton from "../../components/ui/LoadingButton";
import { Skeleton } from "../../components/ui/Skeleton";
import { notifyCartChanged } from "../../hooks/useCartCount";

const MAX_QUANTITY = 99;
const REMOVE_ANIM_MS = 300;
const UNDO_MS = 5000;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

const CartSkeleton = () => (
    <div role="status" aria-busy="true" aria-label="Loading" className="mx-auto max-w-5xl space-y-6 px-4 py-8">
        <Skeleton className="h-32 rounded-3xl" />
        <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
            <div className="space-y-4">
                {[0, 1, 2].map((i) => (
                    <Skeleton key={i} className="h-32 rounded-3xl" />
                ))}
            </div>
            <Skeleton className="hidden h-64 rounded-3xl lg:block" />
        </div>
    </div>
);

const Cart = () => {
    const navigate = useNavigate();

    const [items, setItems] = useState<CartItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [actionError, setActionError] = useState<string | null>(null);
    const [removingIds, setRemovingIds] = useState<Set<string>>(new Set());
    const [undo, setUndo] = useState<CartItem | null>(null);
    const undoTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

    const fetchCart = useCallback(async (silent = false) => {
        try {
            if (!silent) setLoading(true);
            setError(null);
            const result = await getCartByUserId();
            // menuItemId bisa null kalau menu item sudah dihapus dari DB
            setItems((result.data?.items ?? []).filter((i) => i.menuItemId));
        } catch (err) {
            // 404 = cart belum ada, bukan error
            if (axios.isAxiosError(err) && err.response?.status === 404) {
                setItems([]);
            } else {
                console.error("Error fetching cart:", err);
                setError("Failed to load your cart. Please try again.");
            }
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchCart();
        return () => clearTimeout(undoTimer.current);
    }, [fetchCart]);

    // Optimistic update + rollback kalau gagal
    const changeQuantity = async (item: CartItem, next: number) => {
        if (next < 1 || next > MAX_QUANTITY) return;
        const prev = items;
        setActionError(null);
        setItems((cur) => cur.map((i) => (i._id === item._id ? { ...i, quantity: next } : i)));
        try {
            await updateCartItemQuantity(item.menuItemId._id, next);
            notifyCartChanged();
        } catch (err) {
            console.error("Error updating quantity:", err);
            setItems(prev);
            setActionError("Failed to update quantity. Please try again.");
        }
    };

    const removeItem = async (item: CartItem) => {
        setActionError(null);
        setRemovingIds((p) => new Set(p).add(item._id));

        // animasi keluar dan request jalan bersamaan
        const [res] = await Promise.allSettled([
            removeItemFromCart(item.menuItemId._id),
            wait(REMOVE_ANIM_MS),
        ]);

        setRemovingIds((p) => {
            const next = new Set(p);
            next.delete(item._id);
            return next;
        });

        if (res.status === "rejected") {
            console.error("Error removing item:", res.reason);
            setActionError("Failed to remove item. Please try again.");
            return; // kartu muncul lagi
        }

        notifyCartChanged();
        setItems((cur) => cur.filter((i) => i._id !== item._id));
        clearTimeout(undoTimer.current);
        setUndo(item);
        undoTimer.current = setTimeout(() => setUndo(null), UNDO_MS);
    };

    const undoRemove = async () => {
        if (!undo) return;
        const item = undo;
        clearTimeout(undoTimer.current);
        setUndo(null);
        try {
            await addItemToCart(item.menuItemId._id, item.quantity);
            notifyCartChanged();
            await fetchCart(true);
        } catch (err) {
            console.error("Error restoring item:", err);
            setActionError("Failed to restore item.");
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
            <div className="mx-auto max-w-3xl px-4 py-10">
                <ErrorState message={error} onRetry={() => fetchCart()} />
            </div>
        );
    }

    if (items.length === 0) {
        return (
            <div className="mx-auto max-w-3xl px-4 py-10">
                <EmptyState
                    icon={<MdShoppingCart />}
                    title="Your cart is empty"
                    description="Add something delicious from the menu."
                    action={
                        <Link
                            to="/"
                            className="mt-2 rounded-2xl bg-roast px-6 py-3 font-semibold text-white shadow-md transition hover:bg-espresso active:scale-[0.97]"
                        >
                            Browse the menu
                        </Link>
                    }
                />
                {undo && (
                    <UndoToast item={undo} onUndo={undoRemove} />
                )}
            </div>
        );
    }

    const totalQty = items.reduce((sum, i) => sum + i.quantity, 0);
    const total = items.reduce((sum, i) => sum + i.menuItemId.price * i.quantity, 0);

    const checkoutButton = (
        <LoadingButton type="button" onClick={handleCheckout} className="group w-full py-3.5">
            Checkout · <span key={total} className="inline-block tabular-nums motion-safe:animate-pop-in">{formatIDRtoUSD(total)}</span>
            <MdArrowForward className="text-xl transition-transform duration-300 group-hover:translate-x-1" />
        </LoadingButton>
    );

    return (
        <div className="pb-44 lg:pb-12">
            <div className="mx-auto max-w-5xl space-y-6 px-4 py-6 md:space-y-8 md:py-10">
                {/* Hero */}
                <Reveal>
                    <section className="relative overflow-hidden rounded-3xl bg-linear-to-br from-roast to-espresso px-6 py-8 text-white shadow-lg md:px-10">
                        <div className="absolute -right-10 -top-10 h-52 w-52 rounded-full bg-toska/40 blur-3xl motion-safe:animate-float" />
                        <div className="absolute -bottom-12 left-1/3 h-40 w-40 rounded-full bg-gold/30 blur-3xl motion-safe:animate-float [animation-delay:-4s]" />
                        <div className="relative flex items-end justify-between gap-4">
                            <div className="space-y-2">
                                <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur">
                                    <MdShoppingCart /> Your cart
                                </span>
                                <h1 className="font-serif text-4xl font-bold md:text-5xl">Cart</h1>
                                <p className="text-white/75">
                                    {totalQty} {totalQty === 1 ? "item" : "items"} ready to be served.
                                </p>
                            </div>
                            <Link
                                to="/"
                                className="hidden rounded-2xl bg-white/15 px-4 py-2 text-sm font-semibold backdrop-blur transition hover:bg-white/25 active:scale-95 sm:block"
                            >
                                + Add more
                            </Link>
                        </div>
                    </section>
                </Reveal>

                <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
                    {/* LEFT: items */}
                    <ul className="min-w-0 space-y-4">
                        {items.map((item, i) => {
                            const { menuItemId: menu } = item;
                            const removing = removingIds.has(item._id);
                            return (
                                <li key={item._id}>
                                    <Reveal delay={(i % 5) * 70}>
                                        <div
                                            className={`group flex gap-4 rounded-3xl bg-white p-4 shadow-sm ring-1 ring-sand-dark/60 transition duration-300 ease-out hover:shadow-lg hover:shadow-roast/10 ${removing
                                                    ? "pointer-events-none -translate-x-6 scale-95 opacity-0"
                                                    : ""
                                                }`}
                                        >
                                            <Link
                                                to={`/menu/${menu._id}`}
                                                className="shrink-0 overflow-hidden rounded-2xl bg-sand"
                                            >
                                                <img
                                                    src={menu.imageUrl}
                                                    alt={menu.name_en}
                                                    onError={(e) => {
                                                        e.currentTarget.onerror = null;
                                                        e.currentTarget.src = "/placeholder-food.png";
                                                    }}
                                                    className="h-24 w-24 object-cover transition-transform duration-500 group-hover:scale-110 md:h-28 md:w-28"
                                                />
                                            </Link>

                                            <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
                                                <div className="flex items-start justify-between gap-2">
                                                    <div className="min-w-0">
                                                        <Link
                                                            to={`/menu/${menu._id}`}
                                                            className="block truncate font-serif text-lg font-semibold text-espresso transition hover:text-toska"
                                                        >
                                                            {menu.name_en}
                                                        </Link>
                                                        <p className="text-sm text-muted">
                                                            {formatIDRtoUSD(menu.price)} each
                                                        </p>
                                                    </div>
                                                    <button
                                                        onClick={() => removeItem(item)}
                                                        aria-label={`Remove ${menu.name_en}`}
                                                        className="shrink-0 rounded-full p-1.5 text-xl text-muted transition hover:bg-red-50 hover:text-red-600 active:scale-90"
                                                    >
                                                        <MdDeleteOutline />
                                                    </button>
                                                </div>

                                                <div className="flex items-center justify-between gap-2">
                                                    <div className="flex items-center gap-1 rounded-full bg-sand p-1">
                                                        <button
                                                            onClick={() => changeQuantity(item, item.quantity - 1)}
                                                            disabled={item.quantity <= 1}
                                                            aria-label="Decrease quantity"
                                                            className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-lg text-roast shadow-sm transition hover:bg-sand-dark active:scale-90 disabled:pointer-events-none disabled:opacity-40"
                                                        >
                                                            <MdRemove />
                                                        </button>
                                                        <span
                                                            key={item.quantity}
                                                            aria-live="polite"
                                                            className="w-8 text-center font-semibold tabular-nums text-espresso motion-safe:animate-pop-in"
                                                        >
                                                            {item.quantity}
                                                        </span>
                                                        <button
                                                            onClick={() => changeQuantity(item, item.quantity + 1)}
                                                            disabled={item.quantity >= MAX_QUANTITY}
                                                            aria-label="Increase quantity"
                                                            className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-lg text-roast shadow-sm transition hover:bg-sand-dark active:scale-90 disabled:pointer-events-none disabled:opacity-40"
                                                        >
                                                            <MdAdd />
                                                        </button>
                                                    </div>
                                                    <p
                                                        key={item.quantity}
                                                        className="font-bold tabular-nums text-toska motion-safe:animate-pop-in"
                                                    >
                                                        {formatIDRtoUSD(menu.price * item.quantity)}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </Reveal>
                                </li>
                            );
                        })}
                    </ul>

                    {/* RIGHT: summary */}
                    <Reveal delay={120} className="lg:sticky lg:top-6">
                        <aside className="space-y-4 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-sand-dark/60 md:p-6">
                            <h2 className="font-serif text-xl font-bold text-espresso">Summary</h2>

                            <ul className="space-y-2 text-sm">
                                {items.map((i) => (
                                    <li key={i._id} className="flex justify-between gap-3">
                                        <span className="truncate text-muted">
                                            {i.quantity}× {i.menuItemId.name_en}
                                        </span>
                                        <span className="shrink-0 font-medium tabular-nums text-espresso">
                                            {formatIDRtoUSD(i.menuItemId.price * i.quantity)}
                                        </span>
                                    </li>
                                ))}
                            </ul>

                            <hr className="border-sand-dark" />

                            <div className="flex items-center justify-between">
                                <span className="text-muted">Total</span>
                                <span
                                    key={total}
                                    className="inline-block text-2xl font-bold tabular-nums text-toska motion-safe:animate-pop-in"
                                >
                                    {formatIDRtoUSD(total)}
                                </span>
                            </div>

                            {actionError && (
                                <p
                                    role="alert"
                                    className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700 motion-safe:animate-fade-up"
                                >
                                    {actionError}
                                </p>
                            )}

                            <div className="hidden lg:block">{checkoutButton}</div>

                            <Link
                                to="/"
                                className="block text-center text-sm font-medium text-muted transition hover:text-espresso"
                            >
                                Continue shopping
                            </Link>
                        </aside>
                    </Reveal>
                </div>
            </div>

            {/* Undo toast */}
            {undo && <UndoToast item={undo} onUndo={undoRemove} />}

            {/* Mobile sticky bar */}
            <div className="fixed inset-x-0 bottom-0 z-20 border-t border-sand-dark bg-cream/95 px-4 pb-4 pt-3 backdrop-blur lg:hidden">
                {actionError && (
                    <p role="alert" className="mb-2 text-center text-sm text-red-600">
                        {actionError}
                    </p>
                )}
                <div className="mb-2 flex items-center justify-between">
                    <span className="text-sm text-muted">Total ({totalQty})</span>
                    <span
                        key={total}
                        className="inline-block text-lg font-bold tabular-nums text-espresso motion-safe:animate-pop-in"
                    >
                        {formatIDRtoUSD(total)}
                    </span>
                </div>
                {checkoutButton}
            </div>
        </div>
    );
};

const UndoToast = ({ item, onUndo }: { item: CartItem; onUndo: () => void }) => (
    <div className="pointer-events-none fixed inset-x-0 bottom-44 z-30 flex justify-center px-4 lg:bottom-6">
        <div className="pointer-events-auto flex items-center gap-4 rounded-2xl bg-espresso px-5 py-3 text-sm text-white shadow-xl motion-safe:animate-fade-up">
            <span className="max-w-48 truncate">
                Removed <b>{item.menuItemId.name_en}</b>
            </span>
            <button onClick={onUndo} className="font-bold text-gold transition hover:underline active:scale-95">
                Undo
            </button>
        </div>
    </div>
);

export default Cart;