import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
import { MdFavorite } from "react-icons/md";
import { getFavorites, addFavorite } from "../../api/favoriteApi";
import Card from "../../components/layout/card";
import { Button } from "../../components/ui/button";
import Reveal from "../../components/ui/Reveal";
import { formatIDRtoUSD } from "../../utils/currency";
import type { MenuItem } from "../../types/menuItem";
import { CardGridSkeleton } from "../../components/ui/Skeleton";
import ErrorState from "../../components/ui/ErrorState";
import EmptyState from "../../components/ui/EmptyState";
import { GiPerspectiveDiceSixFacesRandom } from "react-icons/gi";
import { FaMoneyBillWave, FaHeartBroken } from "react-icons/fa";
import { FaTrophy } from "react-icons/fa6";
import { CiSearch } from "react-icons/ci"

type SortKey = "recent" | "name" | "rating" | "price-asc" | "price-desc";

const REMOVE_ANIM_MS = 300;
const UNDO_MS = 5000;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

const Favorite = () => {
    const [favorites, setFavorites] = useState<MenuItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [query, setQuery] = useState("");
    const [sort, setSort] = useState<SortKey>("recent");
    const [removingIds, setRemovingIds] = useState<Set<string>>(new Set());
    const [undo, setUndo] = useState<{ item: MenuItem; index: number } | null>(null);
    const undoTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
    const navigate = useNavigate();

    const fetchFavorites = async () => {
        try {
            setLoading(true);
            setError(null);
            const result = await getFavorites();
            const items = result.data
                .map((fav) => fav.menuItem)
                .filter((item): item is MenuItem => !!item);
            setFavorites(items);
        } catch (err) {
            console.error("Error fetching favorites:", err);
            setError("Failed to load your favorites. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchFavorites();
        return () => clearTimeout(undoTimer.current);
    }, []);

    const stopRemoving = (id: string) =>
        setRemovingIds((prev) => {
            const next = new Set(prev);
            next.delete(id);
            return next;
        });

    const removeFavoriteHandler = async (item: MenuItem) => {
        const index = favorites.findIndex((f) => f._id === item._id);
        setRemovingIds((prev) => new Set(prev).add(item._id));

        // animasi keluar dan request jalan bersamaan
        const [res] = await Promise.allSettled([addFavorite(item._id), wait(REMOVE_ANIM_MS)]);

        if (res.status === "rejected") {
            console.error("Error removing favorite:", res.reason);
            stopRemoving(item._id); // kartu muncul lagi
            return;
        }

        setFavorites((prev) => prev.filter((f) => f._id !== item._id));
        stopRemoving(item._id);

        clearTimeout(undoTimer.current);
        setUndo({ item, index });
        undoTimer.current = setTimeout(() => setUndo(null), UNDO_MS);
    };

    const undoRemove = async () => {
        if (!undo) return;
        const { item, index } = undo;
        clearTimeout(undoTimer.current);
        setUndo(null);
        try {
            await addFavorite(item._id); // endpoint ini toggle
            setFavorites((prev) => {
                const next = [...prev];
                next.splice(Math.min(index, next.length), 0, item);
                return next;
            });
        } catch (err) {
            console.error("Error restoring favorite:", err);
        }
    };

    // ---------- derived ----------
    const visible = useMemo(() => {
        const q = query.trim().toLowerCase();
        const list = favorites.filter(
            (m) =>
                !q ||
                m.name_en.toLowerCase().includes(q) ||
                (m.tags ?? []).some((t) => t.toLowerCase().includes(q))
        );
        const rate = (m: MenuItem) => m.rating?.average ?? 0;
        if (sort === "name") list.sort((a, b) => a.name_en.localeCompare(b.name_en));
        if (sort === "rating") list.sort((a, b) => rate(b) - rate(a));
        if (sort === "price-asc") list.sort((a, b) => a.price - b.price);
        if (sort === "price-desc") list.sort((a, b) => b.price - a.price);
        return list;
    }, [favorites, query, sort]);

    const avgPrice = favorites.length
        ? favorites.reduce((s, m) => s + m.price, 0) / favorites.length
        : 0;
    const topRated = favorites.length
        ? [...favorites].sort((a, b) => (b.rating?.average ?? 0) - (a.rating?.average ?? 0))[0]
        : null;

    const surpriseMe = () => {
        if (!favorites.length) return;
        const pick = favorites[Math.floor(Math.random() * favorites.length)];
        navigate(`/menu/${pick._id}`);
    };

    const stats = [
        { icon: <FaMoneyBillWave className="text-2xl text-toska" />, label: "Avg. price", value: formatIDRtoUSD(Number(avgPrice.toFixed(2))) },
        { icon: <FaTrophy className="text-2xl text-gold" />, label: "Top rated", value: topRated?.name_en ?? "–" },
    ];

    return (
        <div className="flex flex-col gap-8 pb-12 pt-4">
            {/* ===== Hero ===== */}
            <Reveal>
                <section className="relative overflow-hidden rounded-3xl bg-linear-to-br from-roast to-espresso px-6 py-8 text-white shadow-lg md:px-10 md:py-10">
                    <div className="absolute -right-10 -top-10 h-52 w-52 rounded-full bg-toska/40 blur-3xl motion-safe:animate-float" />
                    <div className="absolute -bottom-12 left-1/3 h-40 w-40 rounded-full bg-gold/30 blur-3xl motion-safe:animate-float [animation-delay:-4s]" />

                    <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                        <div className="space-y-2">
                            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur">
                                <MdFavorite className="text-red-400" /> Your collection
                            </span>
                            <h1 className="font-serif text-4xl font-bold md:text-5xl">Favorites</h1>
                            <p className="text-white/75">
                                {loading
                                    ? "Loading your picks…"
                                    : favorites.length === 0
                                        ? "Dishes you love will live here."
                                        : `${favorites.length} ${favorites.length === 1 ? "dish" : "dishes"} you can't get enough of.`}
                            </p>
                        </div>

                        {favorites.length > 1 && (
                            <button
                                onClick={surpriseMe}
                                className="group inline-flex w-fit items-center gap-2 rounded-2xl bg-gold px-5 py-3 font-semibold text-espresso shadow-md transition hover:brightness-105 active:scale-[0.97]"
                            >
                                <span className="transition-transform duration-500 group-hover:rotate-360">
                                    <GiPerspectiveDiceSixFacesRandom className="text-3xl" />
                                </span>
                                Surprise me
                            </button>
                        )}
                    </div>
                </section>
            </Reveal>

            {/* ===== Stats ===== */}
            {!loading && !error && favorites.length > 0 && (
                <div className="grid grid-cols-2 gap-3 md:gap-4">
                    {stats.map((s, i) => (
                        <Reveal key={s.label} delay={i * 90}>
                            <div className="flex items-center gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-sand-dark/60 transition duration-300 hover:-translate-y-1 hover:shadow-md">
                                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cream text-xl">
                                    {s.icon}
                                </span>
                                <div className="min-w-0">
                                    <p className="truncate text-lg font-bold text-espresso md:text-xl">
                                        {s.value}
                                    </p>
                                    <p className="text-xs text-muted md:text-sm">{s.label}</p>
                                </div>
                            </div>
                        </Reveal>
                    ))}
                </div>
            )}

            {/* ===== Toolbar ===== */}
            {!loading && !error && favorites.length > 0 && (
                <Reveal className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <div className="relative md:w-80">
                        <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted">
                            <CiSearch className="text-xl" />
                        </span>
                        <input
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Search your favorites…"
                            aria-label="Search favorites"
                            className="w-full rounded-full border border-sand-dark bg-white py-2.5 pl-11 pr-10 text-sm text-espresso placeholder:text-muted/70 focus:border-toska focus:outline-none focus:ring-2 focus:ring-toska/30"
                        />
                        {query && (
                            <button
                                onClick={() => setQuery("")}
                                aria-label="Clear search"
                                className="absolute right-3 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-muted transition hover:bg-sand active:scale-90"
                            >
                                ✕
                            </button>
                        )}
                    </div>

                    <select
                        value={sort}
                        onChange={(e) => setSort(e.target.value as SortKey)}
                        aria-label="Sort favorites"
                        className="w-fit rounded-full border border-sand-dark bg-white px-4 py-2 text-sm font-medium text-roast focus:outline-none focus:ring-2 focus:ring-toska/30"
                    >
                        <option value="recent">Recently added</option>
                        <option value="name">Name A–Z</option>
                        <option value="rating">Top rated</option>
                        <option value="price-asc">Price: low to high</option>
                        <option value="price-desc">Price: high to low</option>
                    </select>
                </Reveal>
            )}

            {/* ===== States ===== */}
            {loading && <CardGridSkeleton count={4} />}

            {error && <ErrorState message={error} onRetry={fetchFavorites} />}

            {!loading && !error && favorites.length === 0 && (
                <EmptyState
                    icon={<FaHeartBroken />}
                    title="No favorites yet"
                    description="Tap the heart on any dish and it will show up here."
                    action={
                        <Link
                            to="/"
                            className="rounded-2xl bg-roast px-6 py-3 font-semibold text-white shadow-md transition hover:bg-espresso active:scale-[0.97]"
                        >
                            Browse the menu
                        </Link>
                    }
                />
            )}

            {!loading && !error && favorites.length > 0 && visible.length === 0 && (
                <EmptyState
                    icon={<CiSearch className="text-4xl text-roast" />}
                    title={`Nothing matches “${query}”`}
                    action={
                        <button
                            onClick={() => setQuery("")}
                            className="rounded-xl bg-sand px-4 py-2 text-sm font-semibold text-roast transition hover:bg-sand-dark active:scale-95"
                        >
                            Clear search
                        </button>
                    }
                />
            )}

            {/* ===== Grid ===== */}
            {!loading && !error && visible.length > 0 && (
                <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
                    {visible.map((menuItem, i) => (
                        <Reveal key={menuItem._id} delay={(i % 4) * 70} className="h-full">
                            <div
                                className={`h-full transition duration-300 ease-out ${removingIds.has(menuItem._id)
                                    ? "pointer-events-none scale-90 opacity-0"
                                    : ""
                                    }`}
                            >
                                <Card
                                    menu={menuItem}
                                    action={
                                        <Button
                                            className="absolute bottom-3 right-3 rounded-full bg-white/90 p-2.5 text-xl text-red-500 shadow-md backdrop-blur transition hover:scale-110 hover:bg-white active:scale-90"
                                            IconButton={MdFavorite}
                                            onClick={() => removeFavoriteHandler(menuItem)}
                                        />
                                    }
                                />
                            </div>
                        </Reveal>
                    ))}
                </div>
            )}

            {/* ===== Undo toast ===== */}
            {undo && (
                <div className="pointer-events-none fixed inset-x-0 bottom-6 z-30 flex justify-center px-4">
                    <div className="pointer-events-auto flex items-center gap-4 rounded-2xl bg-espresso px-5 py-3 text-sm text-white shadow-xl motion-safe:animate-fade-up">
                        <span className="max-w-48 truncate">
                            Removed <b>{undo.item.name_en}</b>
                        </span>
                        <button
                            onClick={undoRemove}
                            className="font-bold text-gold transition hover:underline active:scale-95"
                        >
                            Undo
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Favorite;