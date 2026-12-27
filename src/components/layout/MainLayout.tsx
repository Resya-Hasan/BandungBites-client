import { Outlet } from "react-router";
import { Navbar } from "./navbar";
import MobileNav from "./MobileNav";

const MainLayout = () => (
    <>
        <Navbar />
        <main className="px-5 py-4 pb-24 md:pb-4 lg:px-12 xl:px-38 2xl:px-96">
            <Outlet />
        </main>
        <MobileNav />
    </>
);

export default MainLayout;