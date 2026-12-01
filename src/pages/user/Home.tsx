import BannerCarousel from "../../components/layout/bannerCarousel";
import Card from "../../components/layout/card";

const Home = () => {
    return (
        <div className="flex flex-col pt-4 gap-8">
            <BannerCarousel />
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold">Menu</h1>
                <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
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