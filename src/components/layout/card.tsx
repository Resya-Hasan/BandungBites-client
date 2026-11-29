

const Card = () => {
    return (
        <div className="w-full h-auto bg-white rounded-lg shadow-md">
            <img
                src="https://via.placeholder.com/150?text=Menu+Item+Image"
                alt="menu Item Image"
                className="w-full h-50 object-cover rounded-t-md"
            />
            <div className="p-4">
                <h2 className="font-serif text-xl font-semibold mb-2">Card Title</h2>
                <p className="text-gray-600 line-clamp-1">Indonesian fried rice seasoned with spices, shredded chicken, a fried egg, and crackers.</p>
                {/* price */}
                <p className="text-lg font-bold text-toska">$12.99</p>
                {/* tags */}
                <div className="flex flex-wrap gap-2 mt-2">
                    <span className="bg-roast text-white text-xs font-semibold mr-2 mb-2 p-1.5 rounded-sm">Popular</span>
                    <span className="bg-roast text-white text-xs font-semibold mr-2 mb-2 p-1.5 rounded-sm">Spicy</span>
                    <span className="bg-roast text-white text-xs font-semibold mr-2 mb-2 p-1.5 rounded-sm">Best seller</span>
                </div>
            </div>
        </div>
    )
}

export default Card;