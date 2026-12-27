import { useMemo, useState } from "react";

const NO_SCROLLBAR = "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden";

interface TagFilterProps {
    tags: [string, number][];
    total: number;
    active: string;
    onChange: (tag: string) => void;
    limit?: number;
}

const TagFilter = ({ tags, total, active, onChange, limit = 8 }: TagFilterProps) => {
    const [showAll, setShowAll] = useState(false);

    const shown = useMemo(() => {
        if (showAll || tags.length <= limit) return tags;
        const top = tags.slice(0, limit);
        // tag aktif selalu terlihat walau di luar batas
        const current = tags.find(([t]) => t === active);
        return current && !top.some(([t]) => t === active) ? [...top, current] : top;
    }, [tags, showAll, active, limit]);

    if (tags.length === 0) return null;

    return (
        <div className="relative">
            {/* Mobile: satu baris scroll + fade. Desktop: wrap */}
            <div
                className={`flex gap-2 overflow-x-auto pb-1 pr-10 md:flex-wrap md:overflow-visible md:pr-0 ${NO_SCROLLBAR}`}
            >
                {([["All", total], ...shown] as [string, number][]).map(([tag, count]) => {
                    const isActive = active === tag;
                    return (
                        <button
                            key={tag}
                            onClick={() => onChange(tag)}
                            aria-pressed={isActive}
                            className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition duration-300 active:scale-95 ${isActive
                                    ? "bg-roast text-white shadow-md"
                                    : "bg-white text-roast ring-1 ring-sand-dark hover:bg-sand"
                                }`}
                        >
                            {tag}
                            <span className={`ml-1.5 text-xs ${isActive ? "text-white/70" : "text-muted"}`}>
                                {count}
                            </span>
                        </button>
                    );
                })}

                {tags.length > limit && (
                    <button
                        onClick={() => setShowAll((v) => !v)}
                        className="hidden shrink-0 rounded-full px-4 py-2 text-sm font-semibold text-toska-dark transition hover:bg-toska-50 active:scale-95 md:block"
                    >
                        {showAll ? "Show less" : `+${tags.length - limit} more`}
                    </button>
                )}
            </div>

            {/* fade kanan, hanya mobile */}
            <div className="pointer-events-none absolute inset-y-0 right-0 w-12 bg-linear-to-l from-sand to-transparent md:hidden" />
        </div>
    );
};

export default TagFilter;