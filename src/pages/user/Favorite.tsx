import { useState, useEffect } from "react";
import { getFavorites, addFavorite } from "../../api/favoriteApi";
import Card from "../../components/layout/card";
import { Button } from "../../components/ui/button";
import { MdFavorite } from "react-icons/md";
import type { MenuItem } from "../../types/menuItem";

const Favorite = () => {
    const [favorites, setFavorites] = useState<MenuItem[]>([]);

    const fetchFavorites = async () => {
        try {
            const result = await getFavorites();
            const items = result.data
                .map((fav) => fav.menuItem)
                .filter((item): item is MenuItem => !!item);
            setFavorites(items);
        } catch (err) {
            console.error("Error fetching favorites:", err);
        }
    };

    const removeFavoriteHandler = async (menuItemId: string) => {
        const previous = favorites;

        setFavorites((prev) => prev.filter((item) => item._id !== menuItemId));

        try {
            await addFavorite(menuItemId);
        } catch (err) {
            console.error("Error removing favorite:", err);
            setFavorites(previous);
        }
    };

    useEffect(() => {
        fetchFavorites();
    }, []);

    return (
        <div className="flex flex-col gap-2">
            <h1 className="text-3xl font-bold">Favorite Menu Items</h1>
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
                {favorites.map((menuItem) => (
                    <Card
                        key={menuItem._id}
                        menu={menuItem}
                        action={
                            <Button
                                className="absolute bottom-2 right-2 p-2 bg-white/80 hover:bg-white rounded-full shadow text-red-500 text-xl"
                                IconButton={MdFavorite}
                                onClick={() => removeFavoriteHandler(menuItem._id)}
                            />
                        }
                    />
                ))}
            </div>
        </div>
    );
};

export default Favorite;