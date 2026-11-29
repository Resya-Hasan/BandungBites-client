import BannerCarousel from "../../components/layout/bannerCarousel";
import Card from "../../components/layout/card";

const Home = () => {
    return (
        <div className="flex flex-col bg-sand pt-4 px-40 gap-8">
            <BannerCarousel />
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold">Menu</h1>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <Card />
                    <Card />
                    <Card />
                    <Card />
                    <Card />
                </div>
            </div>
        </div>
    )
}

export default Home