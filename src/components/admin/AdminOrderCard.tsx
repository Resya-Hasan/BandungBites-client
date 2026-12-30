import { MdDeliveryDining, MdTableRestaurant, MdTakeoutDining } from "react-icons/md";
import type { Order, OrderStatus } from "../../types/order";
import { formatIDRtoUSD } from "../../utils/currency";
import OrderActions from "./OrderActions";
import { ADMIN_STATUS, agoText, minutesAgo, statusOf } from "./adminOrderStatus";

interface Props {
    order: Order;
    onUpdate: (id: string, status: OrderStatus) => Promise<void>;
}

const AdminOrderCard = ({ order, onUpdate }: Props) => {
    const status = statusOf(order);
    const s = ADMIN_STATUS[status];
    const late = status === "pending" && minutesAgo(order.createdAt) >= 10;
    // const isDelivery = order.type === "delivery";

    return (
        <article
            className={`space-y-4 rounded-3xl bg-white p-5 shadow-sm ring-1 transition duration-300 hover:shadow-lg hover:shadow-roast/10 md:p-6 ${late ? "ring-2 ring-red-300" : "ring-sand-dark/60"
                }`}
        >
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <p className="font-serif text-2xl font-bold text-espresso">#{order.orderNumber}</p>
                    <p className={`text-sm ${late ? "font-semibold text-red-600" : "text-muted"}`}>
                        {late ? `Waiting ${minutesAgo(order.createdAt)} min` : agoText(order.createdAt)}
                    </p>
                </div>
                <div className="text-right">
                    <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold ${s.badge}`}
                    >
                        <span className="text-lg">{s.icon}</span> {s.label}
                    </span>
                    <p className="mt-1 text-xs text-muted">{s.hint}</p>
                </div>
            </div>

            <div className="flex items-start gap-2 rounded-2xl bg-cream px-4 py-3 text-sm font-medium text-espresso">
                <span className="mt-0.5 text-xl text-toska">
                    {order.type === "delivery" ? <MdDeliveryDining /> : order.type === "takeaway" ? <MdTakeoutDining /> : <MdTableRestaurant />}
                </span>
                {order.type === "delivery" ? (
                    <span>Deliver to: <b>{order.deliveryAddress}</b></span>
                ) : order.type === "takeaway" ? (
                    <span>Customer will <b>pick up at the counter</b></span>
                ) : (
                    <span>Serve at <b>table {order.tableNumber}</b></span>
                )}
            </div>

            <ul className="divide-y divide-sand-dark">
                {order.items.map((it, i) => (
                    <li key={`${it.menuItemId}-${i}`} className="flex gap-3 py-2.5 first:pt-0 last:pb-0">
                        <span className="flex h-8 w-9 shrink-0 items-center justify-center rounded-lg bg-sand text-sm font-bold text-roast">
                            {it.quantity}×
                        </span>
                        <div className="min-w-0 flex-1">
                            <p className="font-semibold text-espresso">{it.name_en}</p>
                            {it.notesItem && <p className="text-sm italic text-roast">“{it.notesItem}”</p>}
                        </div>
                    </li>
                ))}
            </ul>

            {order.notes && (
                <p className="rounded-xl bg-gold/15 px-4 py-2 text-sm text-roast">
                    <b>Customer note:</b> {order.notes}
                </p>
            )}

            <div className="flex items-center justify-between border-t border-sand-dark pt-3">
                <span className="text-muted">Total</span>
                <span className="text-xl font-bold text-toska">{formatIDRtoUSD(order.totalAmount)}</span>
            </div>

            <OrderActions order={order} onUpdate={onUpdate} />
        </article>
    );
};

export default AdminOrderCard;