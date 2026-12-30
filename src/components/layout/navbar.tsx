import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, NavLink, useNavigate } from "react-router";
import { MdFavoriteBorder, MdReceiptLong, MdShoppingCartCheckout } from "react-icons/md";
import type { AppDispatch, RootState } from "../../store/store";
import { logout } from "../../features/auth/authSlice";
import { logout as logoutApi } from "../../api/authApi";
import { useCartCount } from "../../hooks/useCartCount";
import UserDropdown from "./userDropdown";
import { SearchBar } from "./searchBar";
import BBLogoWithText from "../../assets/logo/BB_with_text_logo.png";

const LINKS = [
    { to: "/orders", label: "Orders", icon: <MdReceiptLong /> },
    { to: "/favorites", label: "Favorites", icon: <MdFavoriteBorder /> },
];

export const Navbar = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch<AppDispatch>();
    const cartCount = useCartCount();

    const accessToken = useSelector((s: RootState) => s.auth.accessToken);
    const user = useSelector((s: RootState) => s.auth.user);
    const isAuthenticated = Boolean(accessToken);

    const [scrolled, setScrolled] = useState(false);
    const [hidden, setHidden] = useState(false);
    const barRef = useRef<HTMLDivElement>(null);
    const lastY = useRef(0);

    useEffect(() => {
        let raf = 0;
        const onScroll = () => {
            cancelAnimationFrame(raf);
            raf = requestAnimationFrame(() => {
                const y = window.scrollY;
                const max = document.documentElement.scrollHeight - window.innerHeight;
                setScrolled(y > 8);

                setHidden(y > 120 && y > lastY.current);
                lastY.current = y;
                if (barRef.current) {
                    barRef.current.style.transform = `scaleX(${max > 0 ? Math.min(y / max, 1) : 0})`;
                }
            });
        };
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => {
            cancelAnimationFrame(raf);
            window.removeEventListener("scroll", onScroll);
        };
    }, []);

    const handleLogout = async () => {
        try {
            await logoutApi();
        } catch (err) {
            console.error("Logout failed", err);
        } finally {
            dispatch(logout());
            navigate("/login");
        }
    };

    return (
        <header
            className={`sticky top-0 z-50 transition-all duration-300 ${hidden ? "-translate-y-full md:translate-y-0" : "translate-y-0"
                } ${scrolled
                    ? "bg-sand/85 shadow-md shadow-roast/10 backdrop-blur-lg"
                    : "bg-sand"
                }`}
        >
            <nav
                className={`mx-auto flex items-center justify-between gap-3 px-4 transition-all duration-300 md:px-6 ${scrolled ? "h-16" : "h-16 md:h-20"
                    }`}
            >
                {/* Logo */}
                <Link to="/" aria-label="Bandung Bites home" className="shrink-0">
                    <img
                        src={BBLogoWithText}
                        alt="Bandung Bites"
                        className={`w-auto transition-all duration-300 hover:scale-105 ${scrolled ? "h-10 md:h-11" : "h-11 md:h-14"
                            }`}
                    />
                </Link>

                {/* Pill links (desktop) */}
                {/* {isAuthenticated && (
                    <ul className="hidden items-center gap-1 rounded-full bg-white/60 p-1 ring-1 ring-sand-dark/60 md:flex">
                        {LINKS.map((l) => (
                            <li key={l.to}>
                                <NavLink
                                    to={l.to}
                                    className={({ isActive }) =>
                                        `flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-semibold transition duration-300 active:scale-95 ${isActive
                                            ? "bg-roast text-white shadow-sm"
                                            : "text-roast hover:bg-sand"
                                        }`
                                    }
                                >
                                    <span className="text-lg">{l.icon}</span>
                                    {l.label}
                                </NavLink>
                            </li>
                        ))}
                    </ul>
                )} */}

                {/* Right side */}
                <div className="flex items-center gap-2 md:gap-3">
                    <SearchBar />

                    {isAuthenticated ? (
                        <>
                            <ul className="hidden items-center gap-1 rounded-full bg-white/60 p-1 ring-1 ring-sand-dark/60 md:flex">
                                {LINKS.map((l) => (
                                    <li key={l.to}>
                                        <NavLink
                                            to={l.to}
                                            className={({ isActive }) =>
                                                `flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-semibold transition duration-300 active:scale-95 ${isActive
                                                    ? "bg-roast text-white shadow-sm"
                                                    : "text-roast hover:bg-sand"
                                                }`
                                            }
                                        >
                                            <span className="text-lg">{l.icon}</span>
                                            {l.label}
                                        </NavLink>
                                    </li>
                                ))}
                            </ul>
                            <NavLink
                                to="/cart"
                                aria-label={`Cart, ${cartCount} items`}
                                className={({ isActive }) =>
                                    `relative hidden h-10 w-10 items-center justify-center rounded-full text-2xl transition duration-300 active:scale-90 md:flex ${isActive
                                        ? "bg-roast text-white"
                                        : "bg-white/60 text-roast ring-1 ring-sand-dark/60 hover:bg-white"
                                    }`
                                }
                            >
                                <MdShoppingCartCheckout />
                                {cartCount > 0 && (
                                    <span
                                        key={cartCount}
                                        className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-toska px-1 text-[11px] font-bold text-white ring-2 ring-sand motion-safe:animate-pop-in"
                                    >
                                        {cartCount > 99 ? "99+" : cartCount}
                                    </span>
                                )}
                            </NavLink>

                            <UserDropdown
                                avatar={user?.avatar}
                                name={user?.name}
                                email={user?.email}
                                onLogout={handleLogout}
                            />
                        </>
                    ) : (
                        <div className="flex items-center gap-2">
                            <Link
                                to="/register"
                                className="hidden rounded-full border-2 border-roast px-4 py-1.5 text-sm font-semibold text-roast transition duration-300 hover:bg-roast hover:text-white active:scale-95 md:block"
                            >
                                Register
                            </Link>
                            <Link
                                to="/login"
                                className="rounded-full bg-roast px-4 py-1.5 text-sm font-semibold text-white shadow-md transition duration-300 hover:bg-espresso active:scale-95 md:py-2"
                            >
                                Login
                            </Link>
                        </div>
                    )}
                </div>
            </nav>

            <div className="h-0.5 w-full bg-espresso/10">
                <div
                    ref={barRef}
                    className="h-full origin-left scale-x-0 bg-linear-to-r from-toska to-gold"
                />
            </div>
        </header>
    );
};