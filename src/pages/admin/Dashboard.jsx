import React from "react";
import { motion } from "framer-motion";
import { TrendingUp, ShoppingCart, Package, Eye } from "lucide-react";

// Dashboard Component
const Dashboard = () => {
    const stats = [
        {
            label: "total revenue",
            value: "₹1,24,580",
            change: "+12.5%",
            icon: TrendingUp,
        },
        {
            label: "total orders",
            value: "342",
            change: "+8.2%",
            icon: ShoppingCart,
        },
        { label: "total products", value: "89", change: "+3", icon: Package },
        { label: "page views", value: "12.4k", change: "+15.3%", icon: Eye },
    ];

    const recentOrders = [
        {
            id: "#1234",
            customer: "john doe",
            product: "iphone 15 pro",
            amount: "₹1,29,900",
            status: "completed",
        },
        {
            id: "#1235",
            customer: "jane smith",
            product: "macbook air",
            amount: "₹99,900",
            status: "processing",
        },
        {
            id: "#1236",
            customer: "mike johnson",
            product: "airpods pro",
            amount: "₹24,900",
            status: "completed",
        },
    ];

    return (
        <div className="space-y-6 max-w-7xl mx-auto">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {stats.map((stat, index) => (
                    <motion.div
                        key={stat.label}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="p-6 rounded-xl border border-white/10 bg-white/5 backdrop-blur-sm hover:bg-white/[0.07] transition-colors"
                    >
                        <div className="flex items-start justify-between mb-4">
                            <div className="p-2 rounded-lg bg-white/10">
                                <stat.icon size={20} />
                            </div>
                            <span className="text-xs tracking-tight text-green-400">
                                {stat.change}
                            </span>
                        </div>
                        <h3 className="text-2xl font-light tracking-tight mb-1">
                            {stat.value}
                        </h3>
                        <p className="text-sm tracking-tight text-white/60">
                            {stat.label}
                        </p>
                    </motion.div>
                ))}
            </div>

            {/* Recent Orders */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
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
                                <th className="px-6 py-4 text-left text-xs tracking-tight text-white/60 font-normal">
                                    order id
                                </th>
                                <th className="px-6 py-4 text-left text-xs tracking-tight text-white/60 font-normal">
                                    customer
                                </th>
                                <th className="px-6 py-4 text-left text-xs tracking-tight text-white/60 font-normal">
                                    product
                                </th>
                                <th className="px-6 py-4 text-left text-xs tracking-tight text-white/60 font-normal">
                                    amount
                                </th>
                                <th className="px-6 py-4 text-left text-xs tracking-tight text-white/60 font-normal">
                                    status
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {recentOrders.map((order, index) => (
                                <motion.tr
                                    key={order.id}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: 0.5 + index * 0.1 }}
                                    className="border-b border-white/5 hover:bg-white/5 transition-colors"
                                >
                                    <td className="px-6 py-4 text-sm tracking-tight">
                                        {order.id}
                                    </td>
                                    <td className="px-6 py-4 text-sm tracking-tight">
                                        {order.customer}
                                    </td>
                                    <td className="px-6 py-4 text-sm tracking-tight text-white/60">
                                        {order.product}
                                    </td>
                                    <td className="px-6 py-4 text-sm tracking-tight">
                                        {order.amount}
                                    </td>
                                    <td className="px-6 py-4">
                                        <span
                                            className={`inline-flex px-2 py-1 rounded-full text-xs tracking-tight ${
                                                order.status === "completed"
                                                    ? "bg-green-500/10 text-green-400"
                                                    : "bg-yellow-500/10 text-yellow-400"
                                            }`}
                                        >
                                            {order.status}
                                        </span>
                                    </td>
                                </motion.tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </motion.div>
        </div>
    );
};

export default Dashboard;