import { Link, NavLink, Outlet, useNavigate } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import {
    MdCategory,
    MdDashboard,
    MdLogout,
    MdOpenInNew,
    MdReceiptLong,
    MdRestaurantMenu,
} from "react-icons/md";
import type { AppDispatch, RootState } from "../../store/store";
import { logout } from "../../features/auth/authSlice";
import { logout as logoutApi } from "../../api/authApi";
import BBLogoWithText from "../../assets/logo/BB_with_text_logo.png";

const NAV = [
    { to: "/admin", label: "Overview", hint: "Today at a glance", icon: <MdDashboard />, end: true },
    { to: "/admin/orders", label: "Orders", hint: "Handle customer orders", icon: <MdReceiptLong /> },
    { to: "/admin/menu", label: "Menu", hint: "Add or edit dishes", icon: <MdRestaurantMenu /> },
    { to: "/admin/categories", label: "Categories", hint: "Group your dishes", icon: <MdCategory /> },
];

const AdminLayout = () => {
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();
    const user = useSelector((s: RootState) => s.auth.user);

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
        <div className="min-h-screen bg-sand">
            {/* Sidebar (desktop) */}
            <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 flex-col gap-6 border-r border-sand-dark bg-cream p-5 lg:flex">
                <Link to="/admin" className="flex items-center gap-3">
                    <img src={BBLogoWithText} alt="Bandung Bites" className="h-12 w-auto" />
                    <span className="rounded-full bg-roast px-2.5 py-0.5 text-xs font-bold text-white">Admin</span>
                </Link>

                <nav aria-label="Admin" className="flex-1 space-y-2">
                    {NAV.map((n) => (
                        <NavLink
                            key={n.to}
                            to={n.to}
                            end={n.end}
                            className={({ isActive }) =>
                                `flex items-center gap-4 rounded-2xl px-4 py-3 transition duration-300 active:scale-[0.98] ${isActive ? "bg-roast text-white shadow-md" : "text-roast hover:bg-sand"
                                }`
                            }
                        >
                            <span className="text-2xl">{n.icon}</span>
                            <span>
                                <span className="block font-semibold">{n.label}</span>
                                <span className="block text-xs opacity-70">{n.hint}</span>
                            </span>
                        </NavLink>
                    ))}
                </nav>

                <div className="space-y-2 border-t border-sand-dark pt-4">
                    <div className="flex items-center gap-3 px-2">
                        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-toska font-bold text-white">
                            {(user?.name?.[0] ?? "A").toUpperCase()}
                        </span>
                        <div className="min-w-0">
                            <p className="truncate font-semibold text-espresso">{user?.name ?? "Admin"}</p>
                            <p className="truncate text-xs text-muted">{user?.email}</p>
                        </div>
                    </div>
                    <Link
                        to="/"
                        className="flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium text-roast transition hover:bg-sand"
                    >
                        <MdOpenInNew className="text-lg" /> View the website
                    </Link>
                    <button
                        onClick={handleLogout}
                        className="flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50 active:scale-[0.98]"
                    >
                        <MdLogout className="text-lg" /> Log out
                    </button>
                </div>
            </aside>

            {/* Top bar (mobile) */}
            <header className="sticky top-0 z-40 flex items-center justify-between border-b border-sand-dark bg-cream/90 px-4 py-2 backdrop-blur lg:hidden">
                <Link to="/admin" className="flex items-center gap-2">
                    <img src={BBLogoWithText} alt="Bandung Bites" className="h-10 w-auto" />
                    <span className="rounded-full bg-roast px-2 py-0.5 text-[11px] font-bold text-white">Admin</span>
                </Link>
                <button
                    onClick={handleLogout}
                    aria-label="Log out"
                    className="flex h-10 w-10 items-center justify-center rounded-full text-xl text-red-600 transition hover:bg-red-50 active:scale-90"
                >
                    <MdLogout />
                </button>
            </header>

            <main className="lg:pl-72">
                <div className="mx-auto max-w-6xl px-4 py-6 pb-28 md:px-8 md:py-10 lg:pb-10">
                    <Outlet />
                </div>
            </main>

            {/* Tab bar (mobile) */}
            <nav
                aria-label="Admin"
                className="fixed inset-x-0 bottom-0 z-40 border-t border-sand-dark bg-cream/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
            >
                <ul className="flex">
                    {NAV.map((n) => (
                        <li key={n.to} className="flex-1">
                            <NavLink
                                to={n.to}
                                end={n.end}
                                className={({ isActive }) =>
                                    `flex flex-col items-center gap-0.5 py-2 text-[11px] font-semibold transition-colors duration-300 active:scale-95 ${isActive ? "text-roast" : "text-muted"
                                    }`
                                }
                            >
                                {({ isActive }) => (
                                    <>
                                        <span
                                            className={`flex h-8 w-14 items-center justify-center rounded-full text-2xl transition duration-300 ${isActive ? "bg-sand" : ""
                                                }`}
                                        >
                                            {n.icon}
                                        </span>
                                        {n.label}
                                    </>
                                )}
                            </NavLink>
                        </li>
                    ))}
                </ul>
            </nav>
        </div>
    );
};

export default AdminLayout;