import { MdDeliveryDining, MdTakeoutDining } from "react-icons/md";
import { FaBowlFood } from "react-icons/fa6";
import type { OrderStatus } from "../../types/order";

export const STATUS_STYLE: Record<OrderStatus, { label: string; className: string; active: boolean }> = {
    pending: { label: "Pending", className: "bg-gold/25 text-roast", active: true },
    confirmed: { label: "Confirmed", className: "bg-toska-50 text-toska-dark", active: true },
    preparing: { label: "Preparing", className: "bg-sand text-roast", active: true },
    ready: { label: "Ready", className: "bg-toska-50 text-toska-dark", active: true },
    completed: { label: "Completed", className: "bg-toska text-white", active: false },
    cancelled: { label: "Cancelled", className: "bg-red-100 text-red-700", active: false },
};

export const formatDate = (iso: string) =>
    new Date(iso).toLocaleString("en-US", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });

export const StatusBadge = ({ status }: { status?: OrderStatus }) => {
    if (!status) return null;
    const s = STATUS_STYLE[status];
    return (
        <span
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${s.className}`}
        >
            {s.active && (
                <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-current opacity-50" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-current" />
                </span>
            )}
            {s.label}
        </span>
    );
};

export const OrderTypeLabel = ({ type, tableNumber }: { type: string; tableNumber?: string }) => {
    if (type === "delivery")
        return (
            <span className="inline-flex items-center gap-1.5">
                <MdDeliveryDining className="text-xl text-gold" /> Delivery
            </span>
        );
    if (type === "takeaway")
        return (
            <span className="inline-flex items-center gap-1.5">
                <MdTakeoutDining className="text-xl text-roast" /> Takeaway
            </span>
        );
    return (
        <span className="inline-flex items-center gap-1.5">
            <FaBowlFood className="text-lg text-toska" />
            {tableNumber ? `Table ${tableNumber}` : "Dine-in"}
        </span>
    );
};