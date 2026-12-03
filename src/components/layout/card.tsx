import { MdFavoriteBorder, MdFavorite } from "react-icons/md";
import type { MenuItemCardProps } from "../../types/menuItem";
import { formatIDRtoUSD } from "../../utils/currency";

const Card = ({ menu }: MenuItemCardProps) => {
    return (
        <div className="w-full h-auto bg-white rounded-lg shadow-md">
            <div className="relative">
                <img
                    src={menu.imageUrl}
                    alt="menu Item Image"
                    className="w-full h-32 xl:h-50 object-cover rounded-t-md"
                />
                {/* favorite icon */}
                <button className="absolute bottom-2 right-2 p-2 bg-white/80 hover:bg-white rounded-full shadow text-red-500 text-xl">
                    <MdFavoriteBorder />
                </button>
            </div>
            <div className="flex flex-col gap-2 p-4">
                <h2 className="font-serif text-lg xl:text-xl line-clamp-1 font-semibold">{menu.name_en}</h2>
                <p className="text-gray-600 line-clamp-2 text-sm xl:text-base">{menu.description_en}</p>
                {/* price */}
                <div className="flex justify-between">
                    <p className="font-bold text-toska text-base xl:text-lg">{formatIDRtoUSD(Number(menu.price.toFixed(2)))}</p>
                    <div className="flex items-center gap-1">
                        <span className="text-gold text-sm xl:text-base">★</span>
                        <p className="text-sm xl:text-base">
                            {menu.rating.average.toFixed(1)}
                        </p>
                        <span className="text-gray-400 text-xs">
                            ({menu.rating.count})
                        </span>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Card;