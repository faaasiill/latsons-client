import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { getAllOrders, updateOrderStatus } from "../../firebase/orderService";
import { useAlert } from "../../context/AlertContext";

const Orders = () => {
    const { showSuccess, showError } = useAlert();

    const [loading, setLoading] = useState(true);
    const [orders, setOrders] = useState([]);

    // Load all orders
    const loadOrders = async () => {
        try {
            const data = await getAllOrders();
            setOrders(data);
        } catch (err) {
            showError("Failed to load orders");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadOrders();
    }, []);

    const handleChangeStatus = async (id, status) => {
        try {
            await updateOrderStatus(id, status);
            showSuccess("Order status updated");
            loadOrders(); // refresh list
        } catch (err) {
            showError("Failed to update status");
        }
    };

    if (loading)
        return (
            <div className="text-center py-20 text-zinc-400 tracking-tight">
                Loading Orders…
            </div>
        );

    return (
        <div className="space-y-8 max-w-7xl mx-auto tracking-tight">
            {/* Title */}
            <h1 className="text-3xl font-light tracking-tight">orders</h1>

            {/* Orders Table */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-xl border border-white/10 bg-white/5 backdrop-blur-sm overflow-hidden"
            >
                <div className="p-6 border-b border-white/10">
                    <h2 className="text-lg tracking-tight font-light">
                        recent orders
                    </h2>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="border-b border-white/10">
                            <tr>
                                {[
                                    "order id",
                                    "name",
                                    "phone",
                                    "product",
                                    "variant",
                                    "qty",
                                    "amount",
                                    "status",
                                ].map((h) => (
                                    <th
                                        key={h}
                                        className="px-6 py-4 text-left text-xs tracking-tight text-white/60 font-normal"
                                    >
                                        {h}
                                    </th>
                                ))}
                            </tr>
                        </thead>

                        <tbody>
                            {orders.map((order, index) => (
                                <motion.tr
                                    key={order.id}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: index * 0.05 }}
                                    className="border-b border-white/5 hover:bg-white/5 transition-colors"
                                >
                                    <td className="px-6 py-4 text-sm tracking-tight">
                                        {order.id}
                                    </td>

                                    <td className="px-6 py-4 text-sm tracking-tight">
                                        {order.customer?.name}
                                    </td>

                                    <td className="px-6 py-4 text-sm tracking-tight">
                                        {order.customer?.phone}
                                    </td>

                                    <td className="px-6 py-4 text-sm tracking-tight">
                                        {order.product?.name}
                                    </td>

                                    <td className="px-6 py-4 text-sm tracking-tight text-white/60">
                                        {order.product?.color} /{" "}
                                        {order.product?.storage}GB
                                    </td>

                                    <td className="px-6 py-4 text-sm tracking-tight">
                                        {order.product?.qty}
                                    </td>

                                    <td className="px-6 py-4 text-sm tracking-tight">
                                        ₹{order.product?.total?.toLocaleString("en-IN")}
                                    </td>

                                    {/* STATUS DROPDOWN */}
                                    <td className="px-6 py-4">
                                        <select
                                            value={order.status}
                                            onChange={(e) =>
                                                handleChangeStatus(
                                                    order.id,
                                                    e.target.value
                                                )
                                            }
                                            className="bg-black/30 border border-white/10 rounded-lg px-3 py-2 text-sm tracking-tight cursor-pointer"
                                        >
                                            <option value="pending">pending</option>
                                            <option value="completed">
                                                completed
                                            </option>
                                            <option value="reject">reject</option>
                                        </select>
                                    </td>
                                </motion.tr>
                            ))}

                            {orders.length === 0 && (
                                <tr>
                                    <td
                                        colSpan="8"
                                        className="text-center py-10 text-white/50"
                                    >
                                        No orders found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </motion.div>
        </div>
    );
};

export default Orders;
