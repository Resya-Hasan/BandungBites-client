import type { ReactNode } from "react";

interface StatCardProps {
    icon: ReactNode;
    label: string;
    value: string;
    /** true = ikon di kiri teks di semua ukuran (dipakai Favorite page) */
    inline?: boolean;
}

const StatCard = ({ icon, label, value, inline = false }: StatCardProps) => (
    <div
        className={`flex items-center gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-sand-dark/60 transition duration-300 hover:-translate-y-1 hover:shadow-md ${inline
                ? ""
                : "flex-col text-center md:flex-row md:justify-center md:gap-4 md:text-left"
            }`}
    >
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cream text-xl">
            {icon}
        </span>
        <div className="min-w-0">
            <p className="truncate text-xl font-bold tabular-nums text-espresso md:text-2xl">{value}</p>
            <p className="text-xs text-muted md:text-sm">{label}</p>
        </div>
    </div>
);

export default StatCard;