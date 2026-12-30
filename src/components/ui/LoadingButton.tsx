import type { ButtonHTMLAttributes } from "react";
import { Spinner } from "./Spinner";

type Variant = "primary" | "outline" | "soft" | "danger";

interface LoadingButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    loading?: boolean;
    loadingText?: string;
    variant?: Variant;
}

const VARIANTS: Record<Variant, string> = {
    primary: "bg-roast text-white shadow-md hover:bg-espresso hover:shadow-lg",
    outline: "border-2 border-roast text-roast hover:bg-roast/10",
    soft: "bg-sand text-roast hover:bg-sand-dark",
    danger: "bg-red-600 text-white shadow-md hover:bg-red-700",
};

const LoadingButton = ({
    loading = false,
    loadingText,
    variant = "primary",
    disabled,
    className = "",
    children,
    ...props
}: LoadingButtonProps) => (
    <button
        {...props}
        disabled={disabled || loading}
        aria-busy={loading}
        className={`inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-3 font-semibold transition active:scale-[0.97] disabled:pointer-events-none disabled:opacity-60 ${VARIANTS[variant]} ${className}`}
    >
        {loading && <Spinner />}
        {loading ? (loadingText ?? children) : children}
    </button>
);

export default LoadingButton;