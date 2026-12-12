import { getOrdersMe } from "../../api/orderApi";
import { useEffect, useState } from "react";

const Order = () => {
    const [orders, setOrders] = useState<any[]>([]);

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const response = await getOrdersMe();
                console.log("Fetched orders:", response);
                setOrders(response.data);
            } catch (error) {
                console.error("Error fetching orders:", error);
            }
        };

        fetchOrders();
    }, []);

    if (orders.length === 0) {
        return (
            <div className="text-center py-16">
                <h2 className="text-xl font-bold">
                    You haven't placed any orders yet.
                </h2>
                <p className="text-gray-500 mt-2">
                    Your orders will appear here.
                </p>
            </div>
        );
    }

    return (
        <div>
            <h1>Order Page</h1>
            {/* Add your order page content here */}
        </div>
    );
}

export default Order;