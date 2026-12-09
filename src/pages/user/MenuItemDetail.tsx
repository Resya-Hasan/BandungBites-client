import { useParams } from "react-router";
import { useEffect, useState } from "react";
import type { MenuItem } from "../../types/menuItem";
import { getmenuItembyId } from "../../api/menuItemApi";

const MenuItemDetail = () => {
    const [menuItem, setMenuItem] = useState<MenuItem | null>(null);
    const {id} = useParams<{id: string}>();

    const fetchMenuItemDetail = async () => {
        try {
            const result = await getmenuItembyId(id!);
            setMenuItem(result.data);
        } catch(err) {
            console.error("Error fetching menu item detail:", err);
        }
    }

    useEffect(() => {
        fetchMenuItemDetail();
    }, [])

    return (
        <div>
            <h1>{menuItem?.name_en}</h1>
        </div>
    );
}

export default MenuItemDetail;