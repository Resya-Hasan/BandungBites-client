import { Outlet } from 'react-router';
import { Navbar } from '../components/layout/navbar';

const MainLayout = () => {
    return (
        <>
            <Navbar />

            <main className="px-5 lg:px-12 xl:px-38 2xl:px-96 py-4">
                <Outlet />
            </main>
        </>
    )
}

export default MainLayout;