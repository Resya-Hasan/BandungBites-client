
export interface UserOrder {
    _id: string;
    name: string;
    email: string;
}

export interface OrderItem {
    menuItemId: string;
    name_id: string;
    name_en: string;
    price: number;
    quantity: number;
    notesItem: string;
    subtotal: number;
}

export type OrderStatus = "pending" | "preparing" | "ready" | "completed" | "cancelled";

export interface Order {
    _id: string;
    orderNumber: string;
    user: UserOrder;
    type: string;
    items: OrderItem[];
    deliveryAddress: string;
    tableNumber: string;
    totalAmount: number;
    notes: string;
    createdAt: string;
    updatedAt: string;
    status?: OrderStatus;
}

export interface ResponseOrders {
    statusCode: number;
    success: boolean;
    message: string;
    data: Order[];
}

export interface ResponseOrder {
    statusCode: number;
    success: boolean;
    message: string;
    data: Order;
}