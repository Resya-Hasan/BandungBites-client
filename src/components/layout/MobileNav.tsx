import { NavLink, useLocation } from "react-router";
import { useSelector } from "react-redux";
import { MdHome, MdFavorite, MdShoppingCart, MdReceiptLong, MdPerson } from "react-icons/md";
import type { RootState } from "../../store/store";

// halaman yang punya sticky bar sendiri di bawah: nav disembunyikan agar tidak menumpuk
const HIDDEN_ON = ["/menu/", "/cart", "/checkout", "/login", "/register"];

interface MobileNavProps {
    cartCount?: number;
}

const MobileNav = ({ cartCount = 0 }: MobileNavProps) => {
    const { pathname } = useLocation();
    const isLoggedIn = useSelector((s: RootState) => !!s.auth.accessToken);

    if (HIDDEN_ON.some((p) => pathname.startsWith(p))) return null;

    const tabs = [
        { to: "/", label: "Home", icon: <MdHome />, end: true },
        { to: "/favorites", label: "Favorites", icon: <MdFavorite /> },
        { to: "/cart", label: "Cart", icon: <MdShoppingCart />, badge: cartCount },
        { to: "/orders", label: "Orders", icon: <MdReceiptLong /> },
        isLoggedIn
            ? { to: "/profile", label: "Profile", icon: <MdPerson /> }
            : { to: "/login", label: "Login", icon: <MdPerson /> },
    ];

    return (
        <nav
            aria-label="Main"
            className="fixed inset-x-0 bottom-0 z-30 border-t border-sand-dark bg-cream/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
        >
            <ul className="mx-auto flex max-w-md items-stretch justify-around px-2">
                {tabs.map((t) => (
                    <li key={t.to} className="flex-1">
                        <NavLink
                            to={t.to}
                            end={t.end}
                            className={({ isActive }) =>
                                `group relative flex flex-col items-center gap-0.5 py-2 text-[11px] font-semibold transition-colors duration-300 active:scale-95 ${isActive ? "text-roast" : "text-muted hover:text-espresso"
                                }`
                            }
                        >
                            {({ isActive }) => (
                                <>
                                    <span
                                        aria-hidden
                                        className={`absolute top-0 h-0.5 rounded-full bg-toska transition-all duration-300 ${isActive ? "w-8 opacity-100" : "w-0 opacity-0"
                                            }`}
                                    />
                                    <span
                                        className={`relative flex h-8 w-12 items-center justify-center rounded-full text-2xl transition duration-300 ${isActive ? "bg-sand" : "group-hover:bg-sand/60"
                                            }`}
                                    >
                                        {t.icon}
                                        {!!t.badge && t.badge > 0 && (
                                            <span
                                                key={t.badge}
                                                className="absolute -right-0.5 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-toska px-1 text-[10px] font-bold text-white motion-safe:animate-pop-in"
                                            >
                                                {t.badge > 99 ? "99+" : t.badge}
                                            </span>
                                        )}
                                    </span>
                                    {t.label}
                                </>
                            )}
                        </NavLink>
                    </li>
                ))}
            </ul>
        </nav>
    );
};

export default MobileNav;