import { useEffect, type ReactNode } from "react";
import { MdClose } from "react-icons/md";
import LoadingButton from "../ui/LoadingButton";

export const INPUT =
    "w-full rounded-xl border bg-cream/50 px-4 py-3 text-espresso outline-none transition placeholder:text-muted/60 focus:bg-white focus:ring-2";
export const inputClass = (error?: string) =>
    `${INPUT} ${error
        ? "border-red-400 focus:border-red-400 focus:ring-red-400/30"
        : "border-sand-dark focus:border-toska focus:ring-toska/30"
    }`;

export const PageHeader = ({ title, description, action,}: {
    title: string;
    description?: string;
    action?: ReactNode;
}) => (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between motion-safe:animate-fade-up">
        <div>
            <h1 className="font-serif text-3xl font-bold text-espresso md:text-4xl">{title}</h1>
            {description && <p className="mt-1 text-muted">{description}</p>}
        </div>
        {action}
    </div>
);

export const Modal = ({
    open,
    onClose,
    title,
    children,
    wide = false,
}: {
    open: boolean;
    onClose: () => void;
    title: string;
    children: ReactNode;
    wide?: boolean;
}) => {
    useEffect(() => {
        if (!open) return;
        const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
        document.addEventListener("keydown", onKey);
        document.body.style.overflow = "hidden";
        return () => {
            document.removeEventListener("keydown", onKey);
            document.body.style.overflow = "";
        };
    }, [open, onClose]);

    if (!open) return null;

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            className="fixed inset-0 z-60 flex items-end justify-center sm:items-center sm:p-4"
        >
            <div onClick={onClose} className="absolute inset-0 bg-espresso/50 backdrop-blur-sm" />
            <div
                className={`relative max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-white p-6 shadow-2xl motion-safe:animate-fade-up sm:rounded-3xl ${wide ? "sm:max-w-2xl" : "sm:max-w-md"
                    }`}
            >
                <div className="mb-5 flex items-start justify-between gap-4">
                    <h2 className="font-serif text-2xl font-bold text-espresso">{title}</h2>
                    <button
                        onClick={onClose}
                        aria-label="Close"
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xl text-muted transition hover:bg-sand active:scale-90"
                    >
                        <MdClose />
                    </button>
                </div>
                {children}
            </div>
        </div>
    );
};

export const ConfirmDialog = ({
    open,
    title,
    message,
    confirmLabel,
    cancelLabel = "No, go back",
    danger = false,
    loading = false,
    onConfirm,
    onClose,
}: {
    open: boolean;
    title: string;
    message: ReactNode;
    confirmLabel: string;
    cancelLabel?: string;
    danger?: boolean;
    loading?: boolean;
    onConfirm: () => void;
    onClose: () => void;
}) => (
    <Modal open={open} onClose={loading ? () => { } : onClose} title={title}>
        <div className="text-espresso/80">{message}</div>
        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <LoadingButton variant="soft" onClick={onClose} disabled={loading}>
                {cancelLabel}
            </LoadingButton>
            <LoadingButton
                variant={danger ? "danger" : "primary"}
                onClick={onConfirm}
                loading={loading}
                loadingText="Please wait…"
            >
                {confirmLabel}
            </LoadingButton>
        </div>
    </Modal>
);