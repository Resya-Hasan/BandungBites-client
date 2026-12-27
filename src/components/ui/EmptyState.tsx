import type { ReactNode } from "react";

interface EmptyStateProps {
    icon: ReactNode;
    title: string;
    description?: string;
    action?: ReactNode;
    className?: string;
}

const EmptyState = ({ icon, title, description, action, className = "" }: EmptyStateProps) => (
    <div
        className={`flex flex-col items-center gap-3 rounded-3xl bg-white px-6 py-14 text-center shadow-sm ring-1 ring-sand-dark/60 motion-safe:animate-fade-up ${className}`}
    >
        <span className="text-5xl motion-safe:animate-float" aria-hidden>
            {icon}
        </span>
        <p className="font-serif text-xl font-bold text-espresso">{title}</p>
        {description && <p className="text-muted">{description}</p>}
        {action}
    </div>
);

export default EmptyState;