import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router";
import BannerCarousel from "../../components/layout/bannerCarousel";
import Card from "../../components/layout/card";
import FeaturedCard from "../../components/layout/featuredCard";
import FavoriteButton from "../../components/ui/FavoriteButton";
import Reveal from "../../components/ui/Reveal";
import SectionHeader from "../../components/ui/SectionHeader";
import StatCard from "../../components/ui/StatCard";
import TagFilter from "../../components/ui/TagFilter";
import ErrorState from "../../components/ui/ErrorState";
import EmptyState from "../../components/ui/EmptyState";
import { CardGridSkeleton, FeaturedRailSkeleton, Skeleton } from "../../components/ui/Skeleton";
import { getAllMenuItems } from "../../api/menuItemApi";
import type { MenuItem } from "../../types/menuItem";
import { useFavorites } from "../../hooks/useFavorites";
import { FaBowlFood, FaStar } from "react-icons/fa6";
import { FaHeart } from "react-icons/fa";

type SortKey = "recommended" | "rating" | "price-asc" | "price-desc";

const NO_SCROLLBAR = "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden";
const rate = (m: MenuItem) => m.rating?.average ?? 0;

const Home = () => {
    const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [activeTag, setActiveTag] = useState("All");
    const [sort, setSort] = useState<SortKey>("recommended");
    const railRef = useRef<HTMLDivElement>(null);

    const { favoriteIds, poppingId, toggleFavoriteHandler } = useFavorites();

    const fetchMenuItems = async () => {
        try {
            setLoading(true);
            setError(null);
            const result = await getAllMenuItems("");
            setMenuItems(result.data);
        } catch (err) {
            console.error("Error fetching menu items:", err);
            setError("Failed to load the menu. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMenuItems();
    }, []);

    // ---------- derived data ----------
    const tags = useMemo(() => {
        const counts = new Map<string, number>();
        menuItems.forEach((m) =>
            (m.tags ?? []).forEach((t) => counts.set(t, (counts.get(t) ?? 0) + 1))
        );
        return [...counts.entries()].sort((a, b) => b[1] - a[1]);
    }, [menuItems]);

    const featured = useMemo(() => {
        const best = menuItems.filter((m) =>
            (m.tags ?? []).some((t) => t.toLowerCase().includes("best"))
        );
        const pool = best.length >= 3 ? best : [...menuItems].sort((a, b) => rate(b) - rate(a));
        return pool.slice(0, 6);
    }, [menuItems]);

    const visibleItems = useMemo(() => {
        const filtered =
            activeTag === "All"
                ? menuItems
                : menuItems.filter((m) => (m.tags ?? []).includes(activeTag));
        const list = [...filtered];
        if (sort === "rating") list.sort((a, b) => rate(b) - rate(a));
        if (sort === "price-asc") list.sort((a, b) => a.price - b.price);
        if (sort === "price-desc") list.sort((a, b) => b.price - a.price);
        return list;
    }, [menuItems, activeTag, sort]);

    const reviewed = menuItems.filter((m) => (m.rating?.count ?? 0) > 0);
    const avgRating = reviewed.length
        ? (reviewed.reduce((sum, m) => sum + m.rating.average, 0) / reviewed.length).toFixed(1)
        : "–";

    const stats = [
        { icon: <FaBowlFood className="text-2xl text-toska"/>, label: "Dishes", value: String(menuItems.length) },
        { icon: <FaStar className="text-2xl text-gold"/>, label: "Avg. rating", value: avgRating },
        { icon: <FaHeart className="text-2xl text-heart"/>, label: "Your favorites", value: String(favoriteIds.size) },
    ];

    // ---------- handlers ----------
    const scrollToMenu = () =>
        document.getElementById("menu")?.scrollIntoView({ behavior: "smooth", block: "start" });

    const scrollRail = (dir: 1 | -1) =>
        railRef.current?.scrollBy({ left: dir * 320, behavior: "smooth" });

    return (
        <div className="flex flex-col gap-8 pb-12 pt-4 md:gap-16">
            {/* ===== Intro ===== */}
            <section className="relative overflow-hidden">
                <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-toska/20 blur-3xl motion-safe:animate-float" />
                <div className="pointer-events-none absolute -left-10 bottom-0 h-40 w-40 rounded-full bg-gold/25 blur-3xl motion-safe:animate-float [animation-delay:-4s]" />

                <div className="relative flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
                    <Reveal className="max-w-xl space-y-3">
                        <span className="inline-flex items-center gap-2 rounded-full bg-sand px-3 py-1 text-xs font-semibold text-roast">
                            <span className="relative flex h-2 w-2">
                                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-toska opacity-60" />
                                <span className="relative inline-flex h-2 w-2 rounded-full bg-toska" />
                            </span>
                            Now serving
                        </span>
                        <h1 className="font-serif text-4xl font-bold leading-tight text-espresso md:text-5xl">
                            Taste the heart of{" "}
                            <span className="bg-linear-to-r from-toska to-roast bg-clip-text text-transparent">
                                Bandung
                            </span>
                        </h1>
                        <p className="text-base text-muted md:text-lg">
                            Authentic Indonesian flavours, cooked fresh and ready to order in a few taps.
                        </p>
                    </Reveal>

                    <Reveal delay={120} className="flex gap-3">
                        <button
                            onClick={scrollToMenu}
                            className="group inline-flex items-center gap-2 rounded-2xl bg-roast px-6 py-3 font-semibold text-white shadow-md transition hover:bg-espresso active:scale-[0.97]"
                        >
                            Explore Menu
                            <span className="transition-transform duration-300 group-hover:translate-y-0.5">
                                ↓
                            </span>
                        </button>
                        <Link
                            to="/favorites"
                            className="rounded-2xl border-2 border-roast px-6 py-3 font-semibold text-roast transition hover:bg-roast/10 active:scale-[0.97]"
                        >
                            Favorites
                        </Link>
                    </Reveal>
                </div>
            </section>

            {/* ===== Banner ===== */}
            <Reveal>
                <div className="overflow-hidden rounded-3xl shadow-lg ring-1 ring-sand-dark/60">
                    <BannerCarousel />
                </div>
            </Reveal>

            {/* ===== Stats ===== */}
            {loading ? (
                <div className="grid grid-cols-3 gap-3 md:gap-4" aria-hidden>
                    {[0, 1, 2].map((i) => (
                        <Skeleton key={i} className="h-24 rounded-2xl md:h-18.5" />
                    ))}
                </div>
            ) : (
                !error && (
                    <div className="grid grid-cols-3 gap-3 md:gap-4">
                        {stats.map((s, i) => (
                            <Reveal key={s.label} delay={i * 90}>
                                <StatCard {...s} />
                            </Reveal>
                        ))}
                    </div>
                )
            )}

            {/* ===== Crowd favorites ===== */}
            {loading ? (
                <FeaturedRailSkeleton />
            ) : (
                !error &&
                featured.length > 0 && (
                    <section className="space-y-5">
                        <SectionHeader
                            title="Crowd favorites"
                            subtitle="Most loved dishes right now"
                            className="md:flex-row md:items-end"
                            action={
                                <div className="hidden gap-2 md:flex">
                                    {([-1, 1] as const).map((dir) => (
                                        <button
                                            key={dir}
                                            onClick={() => scrollRail(dir)}
                                            aria-label={dir === -1 ? "Scroll left" : "Scroll right"}
                                            className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-roast shadow-sm ring-1 ring-sand-dark transition hover:bg-roast hover:text-white active:scale-90"
                                        >
                                            {dir === -1 ? "←" : "→"}
                                        </button>
                                    ))}
                                </div>
                            }
                        />

                        <div
                            ref={railRef}
                            className={`flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 pt-1 ${NO_SCROLLBAR}`}
                        >
                            {featured.map((m, i) => (
                                <FeaturedCard key={m._id} menu={m} rank={i + 1} />
                            ))}
                        </div>
                    </section>
                )
            )}

            {/* ===== Menu ===== */}
            <section id="menu" className="scroll-mt-24 space-y-6">
                <SectionHeader
                    title="Our menu"
                    subtitle={loading ? "Loading dishes…" : `${visibleItems.length} dishes available`}
                    action={
                        <select
                            value={sort}
                            onChange={(e) => setSort(e.target.value as SortKey)}
                            aria-label="Sort menu"
                            className="w-fit rounded-full border border-sand-dark bg-white px-3 py-1.5 text-sm font-medium text-roast focus:outline-none focus:ring-2 focus:ring-toska/30 md:px-4 md:py-2"
                        >
                            <option value="recommended">Recommended</option>
                            <option value="rating">Top rated</option>
                            <option value="price-asc">Price: low to high</option>
                            <option value="price-desc">Price: high to low</option>
                        </select>
                    }
                />

                <TagFilter
                    tags={tags}
                    total={menuItems.length}
                    active={activeTag}
                    onChange={setActiveTag}
                />

                {loading && <CardGridSkeleton count={8} />}

                {error && <ErrorState message={error} onRetry={fetchMenuItems} />}

                {!loading && !error && visibleItems.length === 0 && (
                    <EmptyState
                        icon={<FaBowlFood className="text-5xl text-toska" />}
                        title="No dishes match this filter"
                        action={
                            <button
                                onClick={() => setActiveTag("All")}
                                className="rounded-xl bg-sand px-4 py-2 text-sm font-semibold text-roast transition hover:bg-sand-dark active:scale-95"
                            >
                                Show all
                            </button>
                        }
                    />
                )}

                {/* key berubah saat filter/sort ganti, jadi animasi masuk diulang */}
                {!loading && !error && visibleItems.length > 0 && (
                    <div
                        key={`${activeTag}-${sort}`}
                        className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4"
                    >
                        {visibleItems.map((menuItem, i) => (
                            <Reveal key={menuItem._id} delay={(i % 4) * 70} className="h-full">
                                <Card
                                    menu={menuItem}
                                    action={
                                        <FavoriteButton
                                            isFavorite={favoriteIds.has(menuItem._id)}
                                            isPopping={poppingId === menuItem._id}
                                            onToggle={() => toggleFavoriteHandler(menuItem._id)}
                                        />
                                    }
                                />
                            </Reveal>
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
};

export default Home;