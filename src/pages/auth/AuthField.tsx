import { useId, useState, type InputHTMLAttributes, type ReactNode } from "react";
import { MdVisibility, MdVisibilityOff } from "react-icons/md";

type AuthFieldProps = InputHTMLAttributes<HTMLInputElement> & {
    label: string;
    icon: ReactNode;
    error?: string;
};

export const AuthField = ({ label, icon, error, type = "text", ...props }: AuthFieldProps) => {
    const id = useId();
    const [show, setShow] = useState(false);
    const isPassword = type === "password";

    return (
        <div className="space-y-1.5">
            <label htmlFor={id} className="text-sm font-semibold text-espresso">
                {label}
            </label>

            <div
                className={`group flex items-center gap-3 rounded-xl border bg-cream/50 px-4 transition duration-300 focus-within:bg-white focus-within:ring-2 ${error
                        ? "border-red-400 focus-within:ring-red-400/30"
                        : "border-sand-dark focus-within:border-toska focus-within:ring-toska/30"
                    }`}
            >
                <span
                    aria-hidden
                    className={`text-lg transition-colors duration-300 ${error ? "text-red-400" : "text-muted group-focus-within:text-toska"
                        }`}
                >
                    {icon}
                </span>

                <input
                    {...props}
                    id={id}
                    type={isPassword && show ? "text" : type}
                    aria-invalid={!!error}
                    aria-describedby={error ? `${id}-error` : undefined}
                    className="w-full bg-transparent py-3 text-espresso outline-none placeholder:text-muted/60"
                />

                {isPassword && (
                    <button
                        type="button"
                        onClick={() => setShow((v) => !v)}
                        aria-label={show ? "Hide password" : "Show password"}
                        className="text-xl text-muted transition hover:text-roast active:scale-90"
                    >
                        {show ? <MdVisibilityOff /> : <MdVisibility />}
                    </button>
                )}
            </div>

            {error && (
                <p id={`${id}-error`} role="alert" className="text-sm text-red-500 motion-safe:animate-fade-up">
                    {error}
                </p>
            )}
        </div>
    );
};