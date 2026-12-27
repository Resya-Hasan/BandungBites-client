import LoadingButton from "./LoadingButton";

interface ErrorStateProps {
    message: string;
    onRetry?: () => void;
    className?: string;
}

const ErrorState = ({ message, onRetry, className = "" }: ErrorStateProps) => (
    <div
        role="alert"
        className={`flex flex-col items-center gap-4 rounded-3xl bg-white px-6 py-14 text-center shadow-sm motion-safe:animate-fade-up ${className}`}
    >
        <span className="text-5xl" aria-hidden>😕</span>
        <p className="text-muted">{message}</p>
        {onRetry && (
            <LoadingButton onClick={onRetry} className="rounded-xl px-5 py-2.5">
                Try Again
            </LoadingButton>
        )}
    </div>
);

export default ErrorState;