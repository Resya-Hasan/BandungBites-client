import type { ReactNode } from "react";
import {
    MdCancel,
    MdCheckCircle,
    MdLocalFireDepartment,
    MdNotificationsActive,
    MdRoomService,
    MdThumbUp
} from "react-icons/md";
import type { OrderStatus } from "../../types/order";

export const ADMIN_STATUS: Record<OrderStatus, { label: string; hint: string; badge: string; icon: ReactNode }> = {
    pending: {
        label: "New order",
        hint: "Waiting for the kitchen to start",
        badge: "bg-gold/25 text-roast",
        icon: <MdNotificationsActive />,
    },
    confirmed: {
        label: "Accepted",
        hint: "Accepted, kitchen can start",
        badge: "bg-toska-50 text-toska-dark",
        icon: <MdThumbUp />,
    },
    preparing: {
        label: "Cooking",
        hint: "The kitchen is preparing it",
        badge: "bg-sand text-roast",
        icon: <MdLocalFireDepartment />,
    },
    ready: {
        label: "Ready",
        hint: "Ready to serve or hand over",
        badge: "bg-toska-50 text-toska-dark",
        icon: <MdRoomService />,
    },
    completed: {
        label: "Done",
        hint: "Finished and handed over",
        badge: "bg-toska text-white",
        icon: <MdCheckCircle />,
    },
    cancelled: {
        label: "Cancelled",
        hint: "This order was cancelled",
        badge: "bg-red-100 text-red-700",
        icon: <MdCancel />,
    },
};

export const NEXT_STEP: Partial<Record<OrderStatus, { next: OrderStatus; label: string; icon: ReactNode }>> = {
    pending: { next: "confirmed", label: "Accept order", icon: <MdThumbUp /> },
    confirmed: { next: "preparing", label: "Start cooking", icon: <MdLocalFireDepartment /> },
    preparing: { next: "ready", label: "Mark as ready", icon: <MdRoomService /> },
    ready: { next: "completed", label: "Mark as done", icon: <MdCheckCircle /> },
};

export const ACTIVE: OrderStatus[] = ["pending", "confirmed", "preparing", "ready"];

export const statusOf = (o: { status?: OrderStatus }): OrderStatus => o.status ?? "pending";

export const minutesAgo = (iso: string) =>
    Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 60000));

export const agoText = (iso: string) => {
    const m = minutesAgo(iso);
    if (m < 1) return "Just now";
    if (m < 60) return `${m} min ago`;
    if (m < 1440) return `${Math.floor(m / 60)} h ago`;
    return new Date(iso).toLocaleDateString("en-US", { day: "numeric", month: "short" });
};