import BannerCarousel from "../../components/layout/bannerCarousel";
import Card from "../../components/layout/card";
import { useEffect, useState } from "react";
import FavoriteButton from "../../components/ui/FavoriteButton";
import { getAllMenuItems } from "../../api/menuItemApi"
import type { MenuItem } from "../../types/menuItem";
import { useFavorites } from "../../hooks/useFavorites";


const Home = () => {
    const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
    const {
        favoriteIds,
        poppingId,
        toggleFavoriteHandler
    } = useFavorites();

    const fetcMenuItems = async () => {
        try {
            const result = await getAllMenuItems("");
            setMenuItems(result.data);
        } catch (err) {
            console.error("Error fetching menu items:", err);
        }
    }

    useEffect(() => {
        fetcMenuItems();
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
                                    <FavoriteButton
                                        isFavorite={isFavorite}
                                        isPopping={poppingId === menuItem._id}
                                        onToggle={() => toggleFavoriteHandler(menuItem._id)}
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