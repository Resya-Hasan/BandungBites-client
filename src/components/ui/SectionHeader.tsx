import type { ReactNode } from "react";
import Reveal from "./Reveal";

interface SectionHeaderProps {
    title: string;
    subtitle?: string;
    action?: ReactNode;
    className?: string;
}

const SectionHeader = ({ title, subtitle, action, className = "" }: SectionHeaderProps) => (
    <Reveal className={`flex flex-col gap-4 md:flex-row md:items-end md:justify-between ${className}`}>
        <div>
            <h2 className="font-serif text-2xl font-bold text-espresso md:text-3xl">{title}</h2>
            {subtitle && <p className="text-sm text-muted">{subtitle}</p>}
        </div>
        {action}
    </Reveal>
);

export default SectionHeader;