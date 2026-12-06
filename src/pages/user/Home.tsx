import BannerCarousel from "../../components/layout/bannerCarousel";
import Card from "../../components/layout/card";
import { useEffect, useState } from "react";
import { getAllMenuItems } from "../../api/menuItemApi"
import type { MenuItem } from "../../types/menuItem";
import { Button } from "../../components/ui/button";
import { MdFavorite, MdFavoriteBorder } from "react-icons/md";
import { addFavorite, getFavorites } from "../../api/favoriteApi";

const Home = () => {
    const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
    const [favoriteIds, setFavoriteIds] = useState<Set<string>>(new Set());
    const [poppingId, setPoppingId] = useState<string | null>(null);

    const fetcMenuItems = async () => {
        try {
            const result = await getAllMenuItems("");
            setMenuItems(result.data);
        } catch (err) {
            console.error("Error fetching menu items:", err);
        }
    }

    const fetchFavorites = async () => {
        try {
            const favorites = await getFavorites();
            const ids = favorites.data.map((fav: { menuItem?: { _id: string } }) => fav.menuItem?._id)
                .filter(Boolean) as string[];
            setFavoriteIds(new Set(ids));
        } catch (err) {
            console.error("Error fetching favorites:", err);
        }
    };

    // const addFavoriteHandler = async (menuItemId: string) => {
    //     try {
    //         const result = await addFavorite(menuItemId);
    //         console.log("Favorite added:", result);
    //     } catch (err) {
    //         console.error("Error adding favorite:", err);
    //     }
    // }

    const toggleFavoriteHandler = async (menuItemId: string) => {
        const wasFavorite = favoriteIds.has(menuItemId);

        // optimistic update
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
            // rollback
            setFavoriteIds((prev) => {
                const next = new Set(prev);
                wasFavorite ? next.add(menuItemId) : next.delete(menuItemId);
                return next;
            });
        }
    };

    useEffect(() => {
        fetcMenuItems();
        fetchFavorites();
    }, [])

    return (
        <div className="flex flex-col pt-4 gap-8">
            <BannerCarousel />
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold">Menu</h1>
                <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
                    {menuItems.map((menuItem) => {
                        const isFavorite = favoriteIds.has(menuItem._id);
                        return (
                            <Card
                                key={menuItem._id}
                                menu={menuItem}
                                action={
                                    <Button
                                        className={`absolute bottom-2 right-2 p-2 bg-white/80 hover:bg-white rounded-full shadow text-red-500 text-xl ${poppingId === menuItem._id ? "heart-pop" : ""
                                            }`}
                                        IconButton={isFavorite ? MdFavorite : MdFavoriteBorder}
                                        onClick={() => toggleFavoriteHandler(menuItem._id)}
                                    />
                                }
                            />
                        );
                    })}
                </div>
            </div>
        </div>
    )
}

export default Home