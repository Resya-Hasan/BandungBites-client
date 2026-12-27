import { formatIDRtoUSD } from "../../utils/currency";
import type { MenuItem } from "../../types/menuItem";
import type { ReactNode } from "react";
import { Link } from "react-router";

interface MenuItemCardProps {
    menu: MenuItem;
    action?: ReactNode;
}

const Card = ({ menu, action }: MenuItemCardProps) => {
    const hasReviews = (menu.rating?.count ?? 0) > 0;
    const firstTag = menu.tags?.[0];

    return (
        <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-sand-dark/60 transition duration-300 hover:-translate-y-1.5 hover:shadow-xl hover:shadow-roast/15">
            {/* overlay link: nutupin seluruh card */}
            <Link
                to={`/menu/${menu._id}`}
                aria-label={menu.name_en}
                className="absolute inset-0 z-10 rounded-2xl"
            />

            <div className="relative overflow-hidden bg-sand">
                <img
                    src={menu.imageUrl}
                    alt={menu.name_en}
                    loading="lazy"
                    className="h-36 w-full object-cover transition-transform duration-700 group-hover:scale-110 xl:h-52"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-espresso/50 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

                {/* rating chip */}
                <div className="pointer-events-none absolute bottom-3 left-3 flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-espresso shadow-sm backdrop-blur">
                    <span className="text-gold">★</span>
                    {hasReviews ? (
                        <>
                            {menu.rating.average.toFixed(1)}
                            <span className="font-normal text-muted">({menu.rating.count})</span>
                        </>
                    ) : (
                        "New"
                    )}
                </div>

                {/* action di atas overlay link, posisinya relatif ke area gambar */}
                {action && (
                    <div className="pointer-events-none absolute inset-0 z-20 *:pointer-events-auto">
                        {action}
                    </div>
                )}
            </div>

            <div className="flex flex-1 flex-col gap-2 p-4">
                {firstTag && (
                    <span className="w-fit rounded-full bg-toska-50 px-2.5 py-0.5 text-xs font-medium text-toska-dark">
                        #{firstTag}
                    </span>
                )}
                <h2 className="line-clamp-1 font-serif text-lg font-semibold text-espresso xl:text-xl">
                    {menu.name_en}
                </h2>
                <p className="line-clamp-2 text-sm text-muted xl:text-base">{menu.description_en}</p>

                <div className="mt-auto flex items-center justify-between pt-2">
                    <p className="text-base font-bold text-toska xl:text-lg">
                        {formatIDRtoUSD(Number(menu.price.toFixed(2)))}
                    </p>
                    <span className="text-xs font-semibold text-roast transition duration-300 md:-translate-x-2 md:opacity-0 md:group-hover:translate-x-0 md:group-hover:opacity-100">
                        View →
                    </span>
                </div>
            </div>
        </article>
    );
};

export default Card;