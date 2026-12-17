import { useNavigate, useParams } from "react-router";
import { useEffect, useState } from "react";
import type { MenuItem } from "../../types/menuItem";
import { getmenuItembyId } from "../../api/menuItemApi";
import { Button } from "../../components/ui/button";
import FavoriteButton from "../../components/ui/FavoriteButton";
import { useFavorites } from "../../hooks/useFavorites";
import { formatIDRtoUSD } from "../../utils/currency";
import { addItemToCart } from "../../api/cartApi";

const MAX_QUANTITY = 99;
const MAX_NOTES = 200;

const MenuItemDetailSkeleton = () => (
    <div className="mx-auto max-w-6xl animate-pulse px-4 py-8 md:py-12">
        <div className="grid gap-8 md:grid-cols-2 md:gap-12">
            <div className="aspect-square rounded-3xl bg-sand" />
            <div className="space-y-4 py-2">
                <div className="h-10 w-3/4 rounded-lg bg-sand" />
                <div className="h-6 w-32 rounded-full bg-sand" />
                <div className="h-20 w-full rounded-lg bg-sand" />
                <div className="h-8 w-40 rounded-lg bg-sand" />
                <div className="h-14 w-full rounded-2xl bg-sand" />
            </div>
        </div>
    </div>
);

const MenuItemDetail = () => {
    const [menuItem, setMenuItem] = useState<MenuItem | null>(null);
    const [quantity, setQuantity] = useState<number>(1);
    const [notes, setNotes] = useState<string>("");
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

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

    const handleOrderNow = () => {
        if (!menuItem) return;
        navigate("/checkout", {
            state: {
                items: [{ menuItemId: menuItem._id, quantity, notesItem: notes.trim() }],
                preview: [{
                    menuItemId: menuItem._id,
                    name: menuItem.name_en,
                    imageUrl: menuItem.imageUrl,
                    price: unitPrice,
                }],
            },
        });
    };

    const handleQuantityChange = (newQuantity: number) => {
        setQuantity(Math.min(MAX_QUANTITY, Math.max(1, newQuantity)));
    };

    const handleAddToCart = async () => {
        try {
            if (!menuItem) return;
            setLoading(true);
            setError(null);
            await addItemToCart(menuItem._id, quantity);
            navigate("/cart");
        } catch (err) {
            console.error("Error adding item to cart:", err);
            setError("Failed to add item to cart. Please try again.");
        } finally {
            setLoading(false);
            setQuantity(1);
            setNotes("");
        }
    };

    useEffect(() => {
        if (id) fetchMenuItemDetail();
    }, [id]);

    if (loading) return <MenuItemDetailSkeleton />;

    if (error || !menuItem) {
        return (
            <div className="mx-auto flex min-h-[50vh] max-w-md flex-col items-center justify-center gap-4 px-4 text-center">
                <p className="text-lg text-muted">{error ?? "Menu item not found."}</p>
                <Button
                    name="Try Again"
                    onClick={fetchMenuItemDetail}
                    className="rounded-xl bg-roast px-5 py-2.5 font-semibold text-white transition hover:bg-espresso"
                />
            </div>
        );
    }

    const isFavorite = favoriteIds.has(menuItem._id);
    const isPopping = poppingId === menuItem._id;
    const unitPrice = Number(menuItem.price.toFixed(2));
    const totalPrice = unitPrice * quantity;
    const hasReviews = menuItem.rating.count > 0;

    const actions = (
        <div className="flex gap-3">
            <Button
                name="Add to Cart"
                onClick={() => handleAddToCart()}
                className="flex-1 rounded-2xl border-2 border-roast px-4 py-3 font-semibold text-roast transition hover:bg-roast/10 active:scale-[0.98]"
            />
            <Button
                name="Order Now"
                onClick={() => handleOrderNow()}
                className="flex-1 rounded-2xl bg-roast px-4 py-3 font-semibold text-white shadow-md transition hover:bg-espresso active:scale-[0.98]"
            />
        </div>
    );

    return (
        <div className="pb-44 md:pb-12">
            <div className="mx-auto max-w-6xl px-4 py-6 md:py-10">
                {/* Back */}
                <button
                    onClick={() => navigate(-1)}
                    className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-muted transition hover:text-espresso"
                >
                    <span aria-hidden>←</span> Back to menu
                </button>

                <div className="grid gap-8 md:grid-cols-2 md:items-start md:gap-12">
                    {/* Image */}
                    <div className="relative overflow-hidden rounded-3xl bg-sand shadow-lg md:sticky md:top-6">
                        <img
                            src={menuItem.imageUrl}
                            alt={menuItem.name_en}
                            onError={(e) => {
                                e.currentTarget.onerror = null; // cegah infinite loop
                                e.currentTarget.src = "/placeholder-food.png";
                            }}
                            className="aspect-square w-full object-cover transition-transform duration-500 hover:scale-105"
                        />
                        {/* FavoriteButton: absolute top-4 right-4 h-11 w-11 */}
                        <FavoriteButton
                            isFavorite={isFavorite}
                            isPopping={isPopping}
                            onToggle={() => toggleFavoriteHandler(menuItem._id)}
                        />
                    </div>

                    {/* Info */}
                    <div className="flex flex-col gap-6">
                        <div className="space-y-3">
                            <h1 className="text-3xl font-bold leading-tight text-espresso md:text-4xl xl:text-5xl">
                                {menuItem.name_en}
                            </h1>

                            <div className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 shadow-sm">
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

                        <p className="text-base leading-relaxed text-roast/90 md:text-lg">
                            {menuItem.description_en}
                        </p>

                        {menuItem.tags.length > 0 && (
                            <div className="flex flex-wrap gap-2">
                                {menuItem.tags.map((tag, index) => (
                                    <span
                                        key={index}
                                        className="rounded-full bg-toska-50 px-3 py-1 text-sm font-medium text-toska-dark"
                                    >
                                        #{tag}
                                    </span>
                                ))}
                            </div>
                        )}

                        <hr className="border-sand-dark" />

                        {/* Special requests */}
                        <div className="space-y-2">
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
                                className="w-full resize-none rounded-2xl border border-sand-dark bg-white px-4 py-3 text-sm text-espresso placeholder:text-muted/70 focus:border-toska focus:outline-none focus:ring-2 focus:ring-toska/30"
                            />
                            <p className="text-right text-xs text-muted">
                                {notes.length}/{MAX_NOTES}
                            </p>
                        </div>

                        {/* Price + quantity */}
                        <div className="flex flex-wrap items-center justify-between gap-4">
                            <div>
                                <p className="text-sm text-muted">Price</p>
                                <p className="text-3xl font-bold text-toska">{formatIDRtoUSD(unitPrice)}</p>
                            </div>

                            <div className="flex items-center gap-1 rounded-full bg-sand p-1">
                                <Button
                                    name="−"
                                    onClick={() => handleQuantityChange(quantity - 1)}
                                    className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-xl font-semibold text-roast shadow-sm transition hover:bg-sand-dark active:scale-95"
                                />
                                <span
                                    className="w-10 text-center text-lg font-semibold text-espresso"
                                    aria-live="polite"
                                >
                                    {quantity}
                                </span>
                                <Button
                                    name="+"
                                    onClick={() => handleQuantityChange(quantity + 1)}
                                    className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-xl font-semibold text-roast shadow-sm transition hover:bg-sand-dark active:scale-95"
                                />
                            </div>
                        </div>

                        {/* Desktop actions */}
                        <div className="hidden space-y-3 md:block">
                            <div className="flex items-center justify-between text-espresso">
                                <span className="text-muted">Total</span>
                                <span className="text-2xl font-bold">{formatIDRtoUSD(totalPrice)}</span>
                            </div>
                            {actions}
                        </div>
                    </div>
                </div>
            </div>

            {/* Mobile sticky action bar */}
            <div className="fixed inset-x-0 bottom-0 z-20 border-t border-sand-dark bg-cream/95 px-4 pb-4 pt-3 backdrop-blur md:hidden">
                <div className="mb-2 flex items-center justify-between">
                    <span className="text-sm text-muted">Total</span>
                    <span className="text-lg font-bold text-espresso">{formatIDRtoUSD(totalPrice)}</span>
                </div>
                {actions}
            </div>
        </div>
    );
};

export default MenuItemDetail;