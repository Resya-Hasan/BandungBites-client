import { useDispatch, useSelector } from "react-redux"
import type { AppDispatch, RootState } from "../../store/store"
import { logout } from "../../features/auth/authSlice"
import { useNavigate, Link } from "react-router"
import { logout as logoutApi } from "../../api/authApi"
import UserDropdown from "./userDropdown"
import { SearchBar } from "./searchBar"

export const Navbar = () => {
    const navigate = useNavigate()
    const dispatch = useDispatch<AppDispatch>()

    const accessToken = useSelector(
        (state: RootState) => state.auth.accessToken
    )

    const avatar = useSelector(
        (state: RootState) => state.auth.user?.avatar
    )

    const isAuthenticated = Boolean(accessToken)

    const handleLogout = async () => {
        try {
            await logoutApi()
        } catch (err) {
            console.error("Logout failed", err);
        } finally {
            dispatch(logout())
            navigate("/login")
        }
    }

    return (
        <nav className="navbar sticky top-0 z-50 flex justify-between items-center p-4 bg-sand border-b border-espresso/20">
            <div className="logo">
                <Link to="/" className="font-serif text-lg md:text-2xl font-bold text-espresso">Bandung Bites</Link>
            </div>
            <div className="nav-links flex space-x-2 md:space-x-4">
                <SearchBar />
                {isAuthenticated ? (
                    <div className="flex items-center space-x-4">
                        <Link to="/orders" className="hidden md:block text-espresso hover:text-amber">Order</Link>
                        <Link to="/cart" className="hidden md:block text-espresso hover:text-amber">Cart</Link>
                        <Link to="/favorites" className="hidden md:block text-espresso hover:text-amber">Favorites</Link>
                        <UserDropdown avatar={avatar || ""} onLogout={handleLogout} />
                    </div>
                ) : (
                    <div className="flex items-center space-x-2">
                        <Link
                            to="/register"
                            className="hidden md:block text-roast border border-roast rounded-md py-1.5 md:py-2 px-2 md:px-4 text-[0.8rem] md:text-base hover:text-white hover:bg-roast/95 hover:border-roast/95 transition duration-300 ease-in-out"
                        >
                            Register
                        </Link>
                        <Link
                            to="/login"
                            className="bg-roast text-white rounded-md py-2 px-2 md:px-4 text-[0.8rem] md:text-base hover:bg-roast/95 transition duration-300 ease-in-out"
                        >
                            Login
                        </Link>
                    </div>
                )}

            </div>
        </nav>
    )
}