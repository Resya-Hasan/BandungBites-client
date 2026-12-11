
import { useCallback, useEffect, useState } from "react";
import { addFavorite, getFavorites } from "../api/favoriteApi";

export const useFavorites = () => {
    const [favoriteIds, setFavoriteIds] = useState<Set<string>>(new Set());
    const [poppingId, setPoppingId] = useState<string | null>(null);

    const fetchFavorites = useCallback(async () => {
        try {
            const favorites = await getFavorites();

            const ids = favorites.data
                .map((fav: { menuItem?: { _id: string } }) => fav.menuItem?._id)
                .filter(Boolean) as string[];

            setFavoriteIds(new Set(ids));
        } catch (err) {
            console.error("Error fetching favorites:", err);
        }
    }, []);

    const toggleFavoriteHandler = async (menuItemId: string) => {
        const wasFavorite = favoriteIds.has(menuItemId);

        setFavoriteIds((prev) => {
            const next = new Set(prev);
            wasFavorite ? next.delete(menuItemId) : next.add(menuItemId);
            return next;
        });

        setPoppingId(menuItemId);
        setTimeout(() => setPoppingId(null), 350);

        try {
            await addFavorite(menuItemId);
        } catch (err) {
            console.error("Error toggling favorite:", err);

            setFavoriteIds((prev) => {
                const next = new Set(prev);
                wasFavorite ? next.add(menuItemId) : next.delete(menuItemId);
                return next;
            });
        }
    };

    useEffect(() => {
        fetchFavorites();
    }, [fetchFavorites]);

    return {
        favoriteIds,
        poppingId,
        toggleFavoriteHandler,
        fetchFavorites
    };
};
