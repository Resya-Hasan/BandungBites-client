import { Link } from "react-router";
import type { MenuItem } from "../../types/menuItem";
import { formatIDRtoUSD } from "../../utils/currency";

interface FeaturedCardProps {
    menu: MenuItem;
    rank: number;
}

const FeaturedCard = ({ menu, rank }: FeaturedCardProps) => {
    const hasReviews = menu.rating.count > 0;

    return (
        <Link
            to={`/menu/${menu._id}`}
            className="group relative block h-72 w-60 shrink-0 snap-start overflow-hidden rounded-3xl bg-sand shadow-md transition duration-500 hover:-translate-y-1.5 hover:shadow-xl hover:shadow-roast/20 sm:h-64 sm:w-56 md:h-80 md:w-72"
        >
            <img
                src={menu.imageUrl}
                alt={menu.name_en}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-linear-to-t from-espresso via-espresso/30 to-transparent" />

            <span
                aria-hidden
                className="absolute left-5 top-3 font-serif text-6xl font-bold text-white/30 transition duration-500 group-hover:-translate-y-1 group-hover:text-gold/70 md:left-5 md:top-3 md:text-6xl"
            >
                {String(rank).padStart(2, "0")}
            </span>

            <div className="absolute inset-x-0 bottom-0 space-y-1 p-3 text-white md:space-y-2 md:p-5">
                <h3 className="line-clamp-1 font-serif text-base font-semibold md:text-xl">{menu.name_en}</h3>
                <p className="hidden line-clamp-1 text-sm text-white/70 sm:block">{menu.description_en}</p>
                <div className="flex items-center justify-between pt-1">
                    <span className="rounded-full bg-gold px-3 py-1 text-sm font-bold text-espresso">
                        {formatIDRtoUSD(Number(menu.price.toFixed(2)))}
                    </span>
                    <span className="flex items-center gap-1 text-sm">
                        <span className="text-gold">★</span>
                        {hasReviews ? menu.rating.average.toFixed(1) : "New"}
                    </span>
                </div>
            </div>
        </Link>
    );
};

export default FeaturedCard;