import { formatIDRtoUSD } from "../../utils/currency";
import type { MenuItem } from "../../types/menuItem";
import type { ReactNode } from "react";
import { Link } from "react-router";

interface MenuItemCardProps {
    menu: MenuItem,
    action?: ReactNode;
}

const Card = ({ menu, action }: MenuItemCardProps) => {
    return (
        <div className="relative w-full h-auto bg-white rounded-lg shadow-md hover:scale-103 transition-transform duration-300">
            {/* overlay link: nutupin seluruh card */}
            <Link
                to={`/menu/${menu._id}`}
                aria-label={menu.name_en}
                className="absolute inset-0 z-10 rounded-lg"
            />

            <div className="relative">
                <img
                    src={menu.imageUrl}
                    alt="menu Item Image"
                    className="w-full h-32 xl:h-50 object-cover rounded-t-md"
                />

                {/* action di atas overlay link */}
                {action && <div className="relative z-20">{action}</div>}
            </div>

            <div className="flex flex-col gap-2 p-4">
                <h2 className="font-serif text-lg xl:text-xl line-clamp-1 font-semibold">{menu.name_en}</h2>
                <p className="text-gray-600 line-clamp-2 text-sm xl:text-base">{menu.description_en}</p>
                <div className="flex justify-between">
                    <p className="font-bold text-toska text-base xl:text-lg">{formatIDRtoUSD(Number(menu.price.toFixed(2)))}</p>
                    <div className="flex items-center gap-1">
                        <span className="text-gold text-sm xl:text-base">★</span>
                        <p className="text-sm xl:text-base">{menu.rating.average.toFixed(1)}</p>
                        <span className="text-gray-400 text-xs">({menu.rating.count})</span>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Card;