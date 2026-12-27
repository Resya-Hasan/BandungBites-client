interface SpinnerProps {
    size?: "sm" | "md" | "lg";
    className?: string;
}

const SIZES = {
    sm: "h-4 w-4 border-2",
    md: "h-8 w-8 border-[3px]",
    lg: "h-12 w-12 border-4",
};

export const Spinner = ({ size = "sm", className = "" }: SpinnerProps) => (
    <span
        role="status"
        aria-label="Loading"
        className={`inline-block animate-spin rounded-full border-current border-t-transparent ${SIZES[size]} ${className}`}
    />
);

export const PageLoader = ({ label = "Loading…" }: { label?: string }) => (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 text-toska motion-safe:animate-fade-up">
        <Spinner size="lg" />
        <p className="text-sm text-muted">{label}</p>
    </div>
);