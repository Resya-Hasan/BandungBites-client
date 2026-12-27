import { useEffect, useId, useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
import { MdClose, MdHistory, MdSearch, MdSearchOff } from "react-icons/md";
import { getAllMenuItems } from "../../api/menuItemApi";
import { formatIDRtoUSD } from "../../utils/currency";

type SearchItem = {
    _id: string;
    name_id?: string;
    name_en: string;
    imageUrl: string | null;
    price: number;
    category?: { _id: string; name_id: string };
    tags?: string[];
};

const RECENT_KEY = "bb_recent_searches";
const RECENT_MAX = 5;

const loadRecents = (): string[] => {
    try {
        return JSON.parse(localStorage.getItem(RECENT_KEY) ?? "[]");
    } catch {
        return [];
    }
};

const saveRecents = (list: string[]) => {
    try {
        localStorage.setItem(RECENT_KEY, JSON.stringify(list));
    } catch {
        /* storage blocked */
    }
};

const Highlight = ({ text, query }: { text: string; query: string }) => {
    const q = query.trim();
    if (!q) return <>{text}</>;
    const safe = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return (
        <>
            {text.split(new RegExp(`(${safe})`, "gi")).map((part, i) =>
                part.toLowerCase() === q.toLowerCase() ? (
                    <mark key={i} className="rounded bg-gold/40 px-0.5 text-espresso">
                        {part}
                    </mark>
                ) : (
                    part
                )
            )}
        </>
    );
};

export const SearchBar = () => {
    const [search, setSearch] = useState("");
    const [results, setResults] = useState<SearchItem[]>([]);
    const [loading, setLoading] = useState(false);
    const [open, setOpen] = useState(false);
    const [active, setActive] = useState(-1);
    const [recents, setRecents] = useState<string[]>(loadRecents);

    const ref = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const listId = useId();
    const navigate = useNavigate();

    const query = search.trim();

    // debounce fetch
    useEffect(() => {
        setActive(-1);
        if (!query) {
            setResults([]);
            setLoading(false);
            return;
        }

        let cancelled = false;
        setLoading(true);
        const timeout = setTimeout(async () => {
            try {
                const result = await getAllMenuItems(query);
                if (!cancelled) setResults(result.data ?? []);
            } catch (error) {
                console.error(error);
                if (!cancelled) setResults([]);
            } finally {
                if (!cancelled) setLoading(false);
            }
        }, 350);

        return () => {
            cancelled = true;
            clearTimeout(timeout);
        };
    }, [query]);

    // klik di luar, Esc, dan shortcut "/"
    useEffect(() => {
        const onClick = (e: MouseEvent) => {
            if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
        };
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                setOpen(false);
                inputRef.current?.blur();
            }
            const tag = (e.target as HTMLElement).tagName;
            if (e.key === "/" && tag !== "INPUT" && tag !== "TEXTAREA") {
                e.preventDefault();
                inputRef.current?.focus();
            }
        };
        document.addEventListener("mousedown", onClick);
        document.addEventListener("keydown", onKey);
        return () => {
            document.removeEventListener("mousedown", onClick);
            document.removeEventListener("keydown", onKey);
        };
    }, []);

    const remember = () => {
        if (!query) return;
        const next = [query, ...recents.filter((r) => r.toLowerCase() !== query.toLowerCase())].slice(
            0,
            RECENT_MAX
        );
        setRecents(next);
        saveRecents(next);
    };

    const clearRecents = () => {
        setRecents([]);
        saveRecents([]);
    };

    const select = (item: SearchItem) => {
        remember();
        setOpen(false);
        setSearch("");
        navigate(`/menu/${item._id}`);
    };

    const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (!results.length) return;
        if (e.key === "ArrowDown") {
            e.preventDefault();
            setOpen(true);
            setActive((i) => (i + 1) % results.length);
        } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setActive((i) => (i <= 0 ? results.length - 1 : i - 1));
        } else if (e.key === "Enter" && active >= 0) {
            e.preventDefault();
            select(results[active]);
        }
    };

    // item aktif ikut ter-scroll
    useEffect(() => {
        if (active >= 0) document.getElementById(`${listId}-${active}`)?.scrollIntoView({ block: "nearest" });
    }, [active, listId]);

    const showRecents = !query && recents.length > 0;

    return (
        <div ref={ref} className="md:relative">
            <div className="group flex w-36 items-center gap-2 rounded-full border border-sand-dark bg-white/70 px-3 transition-all duration-300 focus-within:w-48 focus-within:border-toska focus-within:bg-white focus-within:ring-2 focus-within:ring-toska/30 md:w-64 md:focus-within:w-80">
                <MdSearch
                    aria-hidden
                    className="shrink-0 text-lg text-muted transition-colors group-focus-within:text-toska md:text-xl"
                />
                <input
                    ref={inputRef}
                    type="text"
                    role="combobox"
                    aria-expanded={open}
                    aria-controls={listId}
                    aria-autocomplete="list"
                    aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
                    aria-label="Search menu"
                    placeholder="Search dishes…"
                    value={search}
                    onChange={(e) => {
                        setSearch(e.target.value);
                        setOpen(true);
                    }}
                    onFocus={() => setOpen(true)}
                    onKeyDown={onKeyDown}
                    className="w-full min-w-0 bg-transparent py-1.5 text-sm text-espresso outline-none placeholder:text-muted/70 md:py-2"
                />
                {search ? (
                    <button
                        onClick={() => {
                            setSearch("");
                            inputRef.current?.focus();
                        }}
                        aria-label="Clear search"
                        className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-muted transition hover:bg-sand hover:text-espresso active:scale-90"
                    >
                        <MdClose />
                    </button>
                ) : (
                    <kbd className="hidden shrink-0 rounded-md border border-sand-dark bg-cream px-1.5 text-[10px] font-semibold text-muted group-focus-within:hidden md:block">
                        /
                    </kbd>
                )}
            </div>

            {/* Dropdown: fixed di mobile (lebar layar), absolute di desktop */}
            <div
                id={listId}
                role="listbox"
                className={`fixed inset-x-4 top-18 z-50 max-h-[70vh] origin-top overflow-y-auto rounded-2xl bg-white shadow-xl ring-1 ring-sand-dark/60 transition-all duration-200 ease-out md:absolute md:inset-x-auto md:left-0 md:top-full md:mt-3 md:w-96 ${open
                        ? "pointer-events-auto translate-y-0 scale-100 opacity-100"
                        : "pointer-events-none -translate-y-1 scale-95 opacity-0"
                    }`}
            >
                {/* Riwayat */}
                {showRecents && (
                    <div className="p-2">
                        <div className="flex items-center justify-between px-3 py-2">
                            <p className="text-xs font-semibold uppercase tracking-wide text-muted">Recent</p>
                            <button
                                onClick={clearRecents}
                                className="text-xs font-semibold text-toska-dark transition hover:underline"
                            >
                                Clear
                            </button>
                        </div>
                        {recents.map((r) => (
                            <button
                                key={r}
                                onClick={() => setSearch(r)}
                                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-espresso transition hover:bg-sand active:scale-[0.99]"
                            >
                                <MdHistory className="text-lg text-muted" />
                                {r}
                            </button>
                        ))}
                    </div>
                )}

                {/* Hint awal */}
                {!query && !showRecents && (
                    <div className="flex flex-col items-center gap-1 px-6 py-8 text-center">
                        <MdSearch className="text-3xl text-toska" aria-hidden />
                        <p className="text-sm font-semibold text-espresso">Search the menu</p>
                        <p className="text-xs text-muted">Try “fried rice”, “spicy” or “sweet”.</p>
                    </div>
                )}

                {/* Loading */}
                {query && loading && (
                    <ul className="space-y-1 p-2" aria-busy="true">
                        {[0, 1, 2].map((i) => (
                            <li key={i} className="flex animate-pulse items-center gap-3 rounded-xl p-2">
                                <div className="h-12 w-12 rounded-xl bg-sand" />
                                <div className="flex-1 space-y-2">
                                    <div className="h-4 w-3/4 rounded bg-sand" />
                                    <div className="h-3 w-1/3 rounded bg-sand" />
                                </div>
                            </li>
                        ))}
                    </ul>
                )}

                {/* Kosong */}
                {query && !loading && results.length === 0 && (
                    <div className="flex flex-col items-center gap-1 px-6 py-8 text-center motion-safe:animate-fade-up">
                        <MdSearchOff className="text-3xl text-muted" aria-hidden />
                        <p className="text-sm font-semibold text-espresso">No results for “{query}”</p>
                        <p className="text-xs text-muted">Check the spelling or try another keyword.</p>
                    </div>
                )}

                {/* Hasil */}
                {query && !loading && results.length > 0 && (
                    <>
                        <p className="px-5 pb-1 pt-3 text-xs font-semibold uppercase tracking-wide text-muted">
                            {results.length} {results.length === 1 ? "result" : "results"}
                        </p>
                        <ul className="p-2 pt-0">
                            {results.map((item, i) => {
                                const name = item.name_en ?? item.name_id ?? "";
                                const sub = item.category?.name_id ?? item.tags?.[0];
                                const isActive = i === active;
                                return (
                                    <li key={item._id} role="presentation">
                                        <Link
                                            id={`${listId}-${i}`}
                                            role="option"
                                            aria-selected={isActive}
                                            to={`/menu/${item._id}`}
                                            onClick={() => {
                                                remember();
                                                setOpen(false);
                                                setSearch("");
                                            }}
                                            onMouseEnter={() => setActive(i)}
                                            style={{ animationDelay: `${i * 40}ms` }}
                                            className={`group/item flex items-center gap-3 rounded-xl p-2 transition duration-200 motion-safe:animate-fade-up ${isActive ? "bg-sand" : "hover:bg-sand"
                                                }`}
                                        >
                                            <span className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-sand">
                                                {item.imageUrl && (
                                                    <img
                                                        src={item.imageUrl}
                                                        alt=""
                                                        className="h-full w-full object-cover transition-transform duration-500 group-hover/item:scale-110"
                                                    />
                                                )}
                                            </span>
                                            <span className="min-w-0 flex-1">
                                                <span className="block truncate font-semibold text-espresso">
                                                    <Highlight text={name} query={query} />
                                                </span>
                                                {sub && (
                                                    <span className="block truncate text-xs text-muted">{sub}</span>
                                                )}
                                            </span>
                                            <span className="shrink-0 rounded-full bg-toska-50 px-2.5 py-1 text-xs font-bold text-toska-dark">
                                                {formatIDRtoUSD(Number(item.price.toFixed(2)))}
                                            </span>
                                        </Link>
                                    </li>
                                );
                            })}
                        </ul>
                    </>
                )}

                {/* Petunjuk keyboard, hanya desktop */}
                <div className="hidden items-center justify-center gap-4 border-t border-sand-dark px-4 py-2 text-[11px] text-muted md:flex">
                    <span><kbd className="font-semibold">↑↓</kbd> navigate</span>
                    <span><kbd className="font-semibold">↵</kbd> open</span>
                    <span><kbd className="font-semibold">esc</kbd> close</span>
                </div>
            </div>
        </div>
    );
};