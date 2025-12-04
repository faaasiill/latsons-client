import React, { useEffect, useState, useMemo } from "react";
import { motion } from "framer-motion";
import { getAllOrders, updateOrderStatus } from "../../firebase/orderService";
import { useAlert } from "../../context/AlertContext";
import Spinner from "../../components/common/Spinner";

const Orders = () => {
    const { showError, showSuccess } = useAlert();

    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    // Filters
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");

    // STATUS COLORS
    const getStatusStyles = (status) => {
        if (!status) return "bg-white/10 text-white/60 border-white/10";

        const s = status.toLowerCase();

        if (s === "pending")
            return "bg-yellow-500/10 text-yellow-400 border-yellow-400/20";

        if (s === "completed" || s === "received")
            return "bg-green-500/10 text-green-400 border-green-400/20";

        if (s === "reject")
            return "bg-red-500/10 text-red-400 border-red-400/20";

        return "bg-white/10 text-white/60 border-white/10";
    };

    // FETCH ORDERS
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

    // UPDATE STATUS
    const handleChangeStatus = async (id, status) => {
        try {
            await updateOrderStatus(id, status);
            showSuccess("Order status updated");
            loadOrders();
        } catch (err) {
            showError("Failed to update order");
        }
    };

    // FILTER + SEARCH
    const filteredOrders = useMemo(() => {
        const s = searchTerm.toLowerCase();

        return orders
            .filter((o) =>
                statusFilter === "all"
                    ? true
                    : o.status?.toLowerCase() === statusFilter
            )
            .filter((o) => {
                return (
                    o.id.toLowerCase().includes(s) ||
                    o.address?.name?.toLowerCase().includes(s) ||
                    o.address?.phone?.toLowerCase().includes(s) ||
                    o.productName?.toLowerCase().includes(s)
                );
            });
    }, [orders, searchTerm, statusFilter]);

    // LOADER
    if (loading) {
        return <Spinner />;
    }

    // UI
    return (
        <div className="space-y-8 max-w-7xl mx-auto">
            <h1 className="text-3xl font-light tracking-tight">orders</h1>

            {/* SEARCH + FILTER */}
            <div className="flex flex-col md:flex-row justify-between gap-4">
                <input
                    type="text"
                    placeholder="Search by name, phone, product or ID..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full md:w-80 bg-white/10 border border-white/10 rounded-lg px-4 py-2 text-sm placeholder-white/40 outline-none focus:border-white/30"
                />

                <div className="flex gap-2">
                    {["all", "pending", "completed", "reject"].map((f) => (
                        <button
                            key={f}
                            onClick={() => setStatusFilter(f)}
                            className={`px-4 py-2 text-xs rounded-lg border transition ${
                                statusFilter === f
                                    ? "bg-white/20 border-white/30 text-white"
                                    : "bg-white/5 border-white/10 text-white/60 hover:bg-white/10"
                            }`}
                        >
                            {f}
                        </button>
                    ))}
                </div>
            </div>

            {/* TABLE */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-xl border border-white/10 bg-white/5 backdrop-blur-sm overflow-hidden"
            >
                <div className="p-6 border-b border-white/10">
                    <h2 className="text-lg font-light tracking-tight">
                        {filteredOrders.length} orders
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
                                        className="px-6 py-4 text-left text-xs text-white/60"
                                    >
                                        {h}
                                    </th>
                                ))}
                            </tr>
                        </thead>

                        <tbody>
                            {filteredOrders.map((order, i) => (
                                <motion.tr
                                    key={order.id}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: i * 0.03 }}
                                    className="border-b border-white/5 hover:bg-white/5 transition"
                                >
                                    <td className="px-6 py-4 text-sm">
                                        {order.id}
                                    </td>

                                    <td className="px-6 py-4 text-sm">
                                        {order.address?.name}
                                    </td>

                                    <td className="px-6 py-4 text-sm">
                                        {order.address?.phone}
                                    </td>

                                    <td className="px-6 py-4 text-sm">
                                        {order.productName}
                                    </td>

                                    <td className="px-6 py-4 text-sm text-white/60">
                                        {order.color} / {order.storage}GB
                                    </td>

                                    <td className="px-6 py-4 text-sm">
                                        {order.quantity}
                                    </td>

                                    <td className="px-6 py-4 text-sm">
                                        ₹
                                        {order.totalPrice?.toLocaleString(
                                            "en-IN"
                                        )}
                                    </td>

                                    <td className="px-6 py-4">
                                        <div className="relative w-[130px]">
                                            <select
                                                value={order.status}
                                                onChange={(e) =>
                                                    handleChangeStatus(
                                                        order.id,
                                                        e.target.value
                                                    )
                                                }
                                                className={`appearance-none w-full px-3 py-1.5 rounded-lg text-xs tracking-tight border cursor-pointer transition ${getStatusStyles(
                                                    order.status
                                                )}`}
                                            >
                                                <option value="pending">
                                                    pending
                                                </option>
                                                <option value="completed">
                                                    completed
                                                </option>
                                                <option value="reject">
                                                    reject
                                                </option>
                                            </select>

                                            <div className="absolute right-2 top-1/2 -translate-y-1/2 text-white/50 pointer-events-none text-xs">
                                                ▼
                                            </div>
                                        </div>
                                    </td>
                                </motion.tr>
                            ))}

                            {filteredOrders.length === 0 && (
                                <tr>
                                    <td
                                        colSpan="8"
                                        className="text-center py-10 text-white/50"
                                    >
                                        No matching orders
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
