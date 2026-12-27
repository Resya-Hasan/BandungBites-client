import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import type { MenuItem } from "../../types/menuItem";
import { getAllMenuItems, getmenuItembyId } from "../../api/menuItemApi";
import { addItemToCart } from "../../api/cartApi";
import { Button } from "../../components/ui/button";
import FavoriteButton from "../../components/ui/FavoriteButton";
import Reveal from "../../components/ui/Reveal";
import Card from "../../components/layout/card";
import { useFavorites } from "../../hooks/useFavorites";
import { formatIDRtoUSD } from "../../utils/currency";
import { DetailSkeleton } from "../../components/ui/Skeleton";
import LoadingButton from "../../components/ui/LoadingButton";
import ErrorState from "../../components/ui/ErrorState";
import { FaShoppingCart } from "react-icons/fa";
import { notifyCartChanged } from "../../hooks/useCartCount";

const MAX_QUANTITY = 99;
const MAX_NOTES = 200;
const RELATED_LIMIT = 4;

const delay = (i: number) => ({ animationDelay: `${i * 80}ms` });

const MenuItemDetail = () => {
    const [menuItem, setMenuItem] = useState<MenuItem | null>(null);
    const [allItems, setAllItems] = useState<MenuItem[]>([]);
    const [quantity, setQuantity] = useState<number>(1);
    const [notes, setNotes] = useState<string>("");
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [adding, setAdding] = useState(false);
    const [actionError, setActionError] = useState<string | null>(null);

    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { favoriteIds, poppingId, toggleFavoriteHandler } = useFavorites();

    const fetchMenuItemDetail = async () => {
        try {
            setLoading(true);
            setError(null);
            const result = await getmenuItembyId(id!);
            setMenuItem(result.data);
        } catch (err) {
            console.error("Error fetching menu item detail:", err);
            setError("Failed to load this menu item. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    // detail: refetch + reset form + scroll ke atas tiap ganti menu
    useEffect(() => {
        if (!id) return;
        setQuantity(1);
        setNotes("");
        setActionError(null);
        window.scrollTo({ top: 0, behavior: "smooth" });
        fetchMenuItemDetail();
    }, [id]);

    // related: ambil sekali
    useEffect(() => {
        getAllMenuItems("")
            .then((res) => setAllItems(res.data))
            .catch((err) => console.error("Error fetching related items:", err));
    }, []);

    const related = useMemo(() => {
        if (!menuItem) return [];
        const mine = new Set(menuItem.tags ?? []);
        return allItems
            .filter((m) => m._id !== menuItem._id)
            .map((m) => ({
                m,
                shared: (m.tags ?? []).filter((t) => mine.has(t)).length,
            }))
            .sort(
                (a, b) =>
                    b.shared - a.shared ||
                    (b.m.rating?.average ?? 0) - (a.m.rating?.average ?? 0)
            )
            .slice(0, RELATED_LIMIT)
            .map((x) => x.m);
    }, [allItems, menuItem]);

    const handleQuantityChange = (newQuantity: number) => {
        setQuantity(Math.min(MAX_QUANTITY, Math.max(1, newQuantity)));
    };

    const handleAddToCart = async () => {
        if (!menuItem || adding) return;
        try {
            setAdding(true);
            setActionError(null);
            await addItemToCart(menuItem._id, quantity);
            notifyCartChanged();
            navigate("/cart");
        } catch (err) {
            console.error("Error adding item to cart:", err);
            setActionError("Failed to add item to cart. Please try again.");
            setAdding(false);
        }
    };

    const handleOrderNow = () => {
        if (!menuItem) return;
        navigate("/checkout", {
            state: {
                items: [{ menuItemId: menuItem._id, quantity, notesItem: notes.trim() }],
                preview: [
                    {
                        menuItemId: menuItem._id,
                        name: menuItem.name_en,
                        imageUrl: menuItem.imageUrl,
                        price: Number(menuItem.price.toFixed(2)),
                    },
                ],
            },
        });
    };

    if (loading) return <DetailSkeleton />;
    if (error || !menuItem)
        return <ErrorState message={error ?? "Menu item not found."} onRetry={fetchMenuItemDetail} />;

    if (error || !menuItem) {
        return (
            <div className="mx-auto flex min-h-[50vh] max-w-md flex-col items-center justify-center gap-4 px-4 text-center motion-safe:animate-fade-up">
                <p className="text-lg text-muted">{error ?? "Menu item not found."}</p>
                <Button
                    name="Try Again"
                    onClick={fetchMenuItemDetail}
                    className="rounded-xl bg-roast px-5 py-2.5 font-semibold text-white transition hover:bg-espresso active:scale-95"
                />
            </div>
        );
    }

    const isFavorite = favoriteIds.has(menuItem._id);
    const isPopping = poppingId === menuItem._id;
    const unitPrice = Number(menuItem.price.toFixed(2));
    const totalPrice = unitPrice * quantity;
    const hasReviews = (menuItem.rating?.count ?? 0) > 0;
    const tags = menuItem.tags ?? [];

    const actions = (
        <div className="space-y-2">
            {actionError && (
                <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-600 motion-safe:animate-fade-up">
                    {actionError}
                </p>
            )}
            <div className="flex gap-3">
                <LoadingButton
                    variant="outline"
                    className="flex-1"
                    onClick={handleAddToCart}
                    loading={adding}
                    loadingText="Adding…"
                >
                    <span aria-hidden><FaShoppingCart /></span> Add to Cart
                </LoadingButton>
                <LoadingButton variant="primary" className="group flex-1" onClick={handleOrderNow} disabled={adding}>
                    Order Now
                    <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
                </LoadingButton>
            </div>
        </div>
    );

    return (
        <div className="pb-44 md:pb-12">
            <div className="mx-auto max-w-6xl px-4 py-6 md:py-10">
                <button
                    onClick={() => navigate(-1)}
                    className="group mb-6 inline-flex items-center gap-2 text-sm font-medium text-muted transition hover:text-espresso motion-safe:animate-fade-up"
                >
                    <span aria-hidden className="transition-transform duration-300 group-hover:-translate-x-1">
                        ←
                    </span>
                    Back to menu
                </button>

                <div className="grid gap-8 md:grid-cols-2 md:items-start md:gap-12">
                    {/* Image */}
                    <div className="relative md:sticky md:top-6 motion-safe:animate-pop-in">
                        <div className="pointer-events-none absolute -inset-4 -z-10 rounded-[2.5rem] bg-linear-to-br from-toska/20 to-gold/25 blur-2xl motion-safe:animate-float" />
                        <div className="group relative overflow-hidden rounded-3xl bg-sand shadow-lg">
                            <img
                                src={menuItem.imageUrl}
                                alt={menuItem.name_en}
                                onError={(e) => {
                                    e.currentTarget.onerror = null;
                                    e.currentTarget.src = "/placeholder-food.png";
                                }}
                                className="aspect-square w-full object-cover transition-transform duration-700 group-hover:scale-110"
                            />
                            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t from-espresso/30 to-transparent" />
                            <FavoriteButton
                                isFavorite={isFavorite}
                                isPopping={isPopping}
                                onToggle={() => toggleFavoriteHandler(menuItem._id)}
                            />
                        </div>
                    </div>

                    {/* Info (muncul bertahap) */}
                    <div className="flex flex-col gap-6">
                        <div className="space-y-3 motion-safe:animate-fade-up" style={delay(1)}>
                            <h1 className="font-serif text-3xl font-bold leading-tight text-espresso md:text-4xl xl:text-5xl">
                                {menuItem.name_en}
                            </h1>
                            <div className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 shadow-sm ring-1 ring-sand-dark/60">
                                <span className="text-gold">★</span>
                                {hasReviews ? (
                                    <>
                                        <span className="text-sm font-semibold text-espresso">
                                            {menuItem.rating.average.toFixed(1)}
                                        </span>
                                        <span className="text-xs text-muted">
                                            ({menuItem.rating.count} reviews)
                                        </span>
                                    </>
                                ) : (
                                    <span className="text-sm text-muted">No reviews yet</span>
                                )}
                            </div>
                        </div>

                        <p
                            className="text-base leading-relaxed text-roast/90 md:text-lg motion-safe:animate-fade-up"
                            style={delay(2)}
                        >
                            {menuItem.description_en}
                        </p>

                        {tags.length > 0 && (
                            <div className="flex flex-wrap gap-2 motion-safe:animate-fade-up" style={delay(3)}>
                                {tags.map((tag) => (
                                    <Link
                                        key={tag}
                                        to={`/?tag=${encodeURIComponent(tag)}`}
                                        className="rounded-full bg-toska-50 px-3 py-1 text-sm font-medium text-toska-dark transition duration-300 hover:-translate-y-0.5 hover:bg-toska hover:text-white active:scale-95"
                                    >
                                        #{tag}
                                    </Link>
                                ))}
                            </div>
                        )}

                        <hr className="border-sand-dark" />

                        {/* Special requests */}
                        <div className="space-y-2 motion-safe:animate-fade-up" style={delay(4)}>
                            <label htmlFor="notes" className="text-sm font-semibold text-espresso">
                                Special requests <span className="font-normal text-muted">(optional)</span>
                            </label>
                            <textarea
                                id="notes"
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                maxLength={MAX_NOTES}
                                rows={3}
                                placeholder="e.g. less spicy, no egg..."
                                className="w-full resize-none rounded-2xl border border-sand-dark bg-white px-4 py-3 text-sm text-espresso transition placeholder:text-muted/70 focus:border-toska focus:outline-none focus:ring-2 focus:ring-toska/30"
                            />
                            <p className="text-right text-xs text-muted">
                                {notes.length}/{MAX_NOTES}
                            </p>
                        </div>

                        {/* Price + quantity */}
                        <div
                            className="flex flex-wrap items-center justify-between gap-4 motion-safe:animate-fade-up"
                            style={delay(5)}
                        >
                            <div>
                                <p className="text-sm text-muted">Price</p>
                                <p className="text-3xl font-bold text-toska">{formatIDRtoUSD(unitPrice)}</p>
                            </div>

                            <div className="flex items-center gap-1 rounded-full bg-sand p-1">
                                <Button
                                    name="−"
                                    onClick={() => handleQuantityChange(quantity - 1)}
                                    className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-xl font-semibold text-roast shadow-sm transition hover:bg-sand-dark active:scale-90"
                                />
                                <span
                                    key={quantity}
                                    className="w-10 text-center text-lg font-semibold tabular-nums text-espresso motion-safe:animate-pop-in"
                                    aria-live="polite"
                                >
                                    {quantity}
                                </span>
                                <Button
                                    name="+"
                                    onClick={() => handleQuantityChange(quantity + 1)}
                                    className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-xl font-semibold text-roast shadow-sm transition hover:bg-sand-dark active:scale-90"
                                />
                            </div>
                        </div>

                        {/* Desktop actions */}
                        <div className="hidden space-y-3 md:block motion-safe:animate-fade-up" style={delay(6)}>
                            <div className="flex items-center justify-between text-espresso">
                                <span className="text-muted">Total</span>
                                <span
                                    key={totalPrice}
                                    className="inline-block text-2xl font-bold tabular-nums motion-safe:animate-pop-in"
                                >
                                    {formatIDRtoUSD(totalPrice)}
                                </span>
                            </div>
                            {actions}
                        </div>
                    </div>
                </div>

                {/* ===== You might also like ===== */}
                {related.length > 0 && (
                    <section className="mt-16 space-y-6 md:mt-24">
                        <Reveal className="flex items-end justify-between gap-4">
                            <div>
                                <h2 className="font-serif text-2xl font-bold text-espresso md:text-3xl">
                                    You might also like
                                </h2>
                                <p className="text-sm text-muted">Similar dishes picked for you</p>
                            </div>
                            <Link
                                to="/"
                                className="group shrink-0 text-sm font-semibold text-toska-dark transition hover:text-toska"
                            >
                                See all menu{" "}
                                <span className="inline-block transition-transform duration-300 group-hover:translate-x-1">
                                    →
                                </span>
                            </Link>
                        </Reveal>

                        <div
                            key={menuItem._id}
                            className="grid grid-cols-2 gap-4 md:grid-cols-4"
                        >
                            {related.map((m, i) => (
                                <Reveal key={m._id} delay={i * 80} className="h-full">
                                    <Card
                                        menu={m}
                                        action={
                                            <FavoriteButton
                                                isFavorite={favoriteIds.has(m._id)}
                                                isPopping={poppingId === m._id}
                                                onToggle={() => toggleFavoriteHandler(m._id)}
                                            />
                                        }
                                    />
                                </Reveal>
                            ))}
                        </div>
                    </section>
                )}
            </div>

            {/* Mobile sticky action bar */}
            <div className="fixed inset-x-0 bottom-0 z-20 border-t border-sand-dark bg-cream/95 px-4 pb-4 pt-3 backdrop-blur md:hidden motion-safe:animate-fade-up">
                <div className="mb-2 flex items-center justify-between">
                    <span className="text-sm text-muted">Total</span>
                    <span
                        key={totalPrice}
                        className="inline-block text-lg font-bold tabular-nums text-espresso motion-safe:animate-pop-in"
                    >
                        {formatIDRtoUSD(totalPrice)}
                    </span>
                </div>
                {actions}
            </div>
        </div>
    );
};

export default MenuItemDetail;