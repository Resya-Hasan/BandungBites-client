import { MdFavoriteBorder, MdFavorite } from "react-icons/md";

const rating = {
    rating: {
        average: 4.5,
        count: 120
    }
}

const Card = () => {
    return (
        <div className="w-full h-auto bg-white rounded-lg shadow-md">
            <div className="relative">
                <img
                    src="https://via.placeholder.com/150?text=Menu+Item+Image"
                    alt="menu Item Image"
                    className="w-full h-32 xl:h-50 object-cover rounded-t-md"
                />
                {/* favorite icon */}
                <button className="absolute bottom-2 right-2 p-2 bg-white/80 hover:bg-white rounded-full shadow text-red-500 text-xl">
                    <MdFavoriteBorder />
                </button>
            </div>
            <div className="p-4">
                <h2 className="font-serif text-lg xl:text-xl font-semibold">Card Title</h2>
                <p className="text-gray-600 line-clamp-2 text-sm xl:text-base">Indonesian fried rice seasoned with spices, shredded chicken, a fried egg, and crackers.</p>
                {/* price */}
                <div className="flex justify-between">
                    <p className="font-bold text-toska text-base xl:text-lg">$12.99</p>
                    <div className="flex items-center gap-1">
                        <span className="text-gold text-sm xl:text-base">★</span>
                        <p className="text-sm xl:text-base">
                            {rating.rating.average.toFixed(1)}
                        </p>
                        <span className="text-gray-400 text-xs">
                            ({rating.rating.count})
                        </span>
                    </div>
                </div>
                {/* tags */}
                {/* <div className="flex flex-wrap gap-2 mt-2">
                    <span className="bg-roast text-white text-xs font-semibold mr-2 mb-2 p-1.5 rounded-sm">Popular</span>
                    <span className="bg-roast text-white text-xs font-semibold mr-2 mb-2 p-1.5 rounded-sm">Spicy</span>
                    <span className="bg-roast text-white text-xs font-semibold mr-2 mb-2 p-1.5 rounded-sm">Best seller</span>
                </div> */}
            </div>
        </div>
    )
}

export default Card;