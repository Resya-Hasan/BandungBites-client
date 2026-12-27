interface SkeletonProps {
    className?: string;
}

/** Blok dasar. Atur ukuran lewat className, mis. "h-5 w-3/4" */
export const Skeleton = ({ className = "" }: SkeletonProps) => (
    <div aria-hidden className={`animate-pulse rounded-lg bg-sand ${className}`} />
);

export const CardSkeleton = () => (
    <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-sand-dark/60">
        <Skeleton className="h-36 rounded-none xl:h-52" />
        <div className="space-y-3 p-4">
            <Skeleton className="h-4 w-16 rounded-full" />
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-5 w-20" />
        </div>
    </div>
);

export const CardGridSkeleton = ({ count = 8 }: { count?: number }) => (
    <div
        role="status"
        aria-busy="true"
        aria-label="Loading"
        className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4"
    >
        {Array.from({ length: count }, (_, i) => (
            <CardSkeleton key={i} />
        ))}
    </div>
);

/** Rail "Crowd favorites": ukuran sama dengan FeaturedCard supaya layout tidak loncat */
export const FeaturedRailSkeleton = ({ count = 4 }: { count?: number }) => (
    <div role="status" aria-busy="true" aria-label="Loading" className="space-y-5">
        <div className="space-y-2">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-40" />
        </div>
        <div className="flex gap-4 overflow-hidden pb-4 pt-1">
            {Array.from({ length: count }, (_, i) => (
                <Skeleton
                    key={i}
                    className="h-56 w-44 shrink-0 rounded-3xl sm:h-64 sm:w-56 md:h-80 md:w-72"
                />
            ))}
        </div>
    </div>
);

export const DetailSkeleton = () => (
    <div role="status" aria-busy="true" aria-label="Loading" className="mx-auto max-w-6xl px-4 py-8 md:py-12">
        <div className="grid gap-8 md:grid-cols-2 md:gap-12">
            <Skeleton className="aspect-square rounded-3xl" />
            <div className="space-y-4 py-2">
                <Skeleton className="h-10 w-3/4" />
                <Skeleton className="h-6 w-32 rounded-full" />
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-8 w-40" />
                <Skeleton className="h-14 w-full rounded-2xl" />
            </div>
        </div>
    </div>
);

export const ProfileSkeleton = () => (
    <div role="status" aria-busy="true" aria-label="Loading" className="mx-auto max-w-3xl px-4 py-8">
        <div className="overflow-hidden rounded-3xl bg-white shadow-lg">
            <Skeleton className="h-40 rounded-none" />
            <div className="space-y-4 px-8 pb-8">
                <Skeleton className="-mt-16 h-32 w-32 rounded-full border-4 border-white bg-sand-dark" />
                <Skeleton className="h-8 w-48" />
                <Skeleton className="h-5 w-32 rounded-full" />
            </div>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {Array.from({ length: 4 }, (_, i) => (
                <Skeleton key={i} className="h-24 rounded-2xl" />
            ))}
        </div>
    </div>
);