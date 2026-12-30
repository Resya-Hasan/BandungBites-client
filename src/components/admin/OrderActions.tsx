import { useState } from "react";
import type { Order, OrderStatus } from "../../types/order";
import LoadingButton from "../ui/LoadingButton";
import { ConfirmDialog } from "./ui";
import { NEXT_STEP, statusOf } from "./adminOrderStatus";

interface Props {
    order: Order;
    onUpdate: (id: string, status: OrderStatus) => Promise<void>;
}

const OrderActions = ({ order, onUpdate }: Props) => {
    const step = NEXT_STEP[statusOf(order)];
    const [busy, setBusy] = useState(false);
    const [confirmCancel, setConfirmCancel] = useState(false);

    if (!step) return null;

    const run = async (status: OrderStatus) => {
        setBusy(true);
        await onUpdate(order._id, status);
        setBusy(false);
        setConfirmCancel(false);
    };

    return (
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <LoadingButton
                onClick={() => run(step.next)}
                loading={busy && !confirmCancel}
                loadingText="Saving…"
                disabled={busy}
                className="py-3.5 text-base sm:flex-1"
            >
                <span className="text-xl">{step.icon}</span> {step.label}
            </LoadingButton>

            <button
                onClick={() => setConfirmCancel(true)}
                disabled={busy}
                className="rounded-2xl px-4 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50 active:scale-95 disabled:opacity-50"
            >
                Cancel order
            </button>

            <ConfirmDialog
                open={confirmCancel}
                danger
                loading={busy}
                title={`Cancel order #${order.orderNumber}?`}
                message="The customer will see this order as cancelled. You can't undo this."
                confirmLabel="Yes, cancel order"
                onConfirm={() => run("cancelled")}
                onClose={() => setConfirmCancel(false)}
            />
        </div>
    );
};

export default OrderActions;