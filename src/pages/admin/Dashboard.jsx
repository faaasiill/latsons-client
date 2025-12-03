"use client";
import React, { useEffect, useState, useMemo } from "react";
import { motion } from "framer-motion";
import { TrendingUp, ShoppingCart, Package, BarChart } from "lucide-react";

import { getAllOrders } from "../../firebase/orderService";
import { getAllProducts } from "../../firebase/productService";

const Dashboard = () => {
    const [orders, setOrders] = useState([]);
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    // ----------------------------
    // FETCH DATA ONLY ONCE
    // ----------------------------
    useEffect(() => {
        let active = true;

        const load = async () => {
            try {
                const [orderList, productList] = await Promise.all([
                    getAllOrders(),
                    getAllProducts(),
                ]);

                if (!active) return;
                setOrders(orderList);
                setProducts(productList);
            } catch (err) {
                console.error("Dashboard Error:", err);
            } finally {
                setLoading(false);
            }
        };

        load();
        return () => (active = false);
    }, []);

    // ----------------------------
    // MEMOIZED COMPUTATIONS
    // ----------------------------
    const stats = useMemo(() => {
        if (loading) {
            return {
                revenue: 0,
                revenueChange: 0,
                totalOrders: 0,
                ordersChange: 0,
                totalProducts: 0,
                productsChange: 0,
            };
        }

        const now = Date.now();
        const THIRTY_DAYS = 30 * 24 * 60 * 60 * 1000;

        // Extract timestamp properly
        const getTime = (o) => o?.createdAt?.toMillis?.() || 0;

        // CURRENT 30 DAYS
        const currentOrders = orders.filter(
            (o) => now - getTime(o) <= THIRTY_DAYS
        );

        // PREVIOUS 30 DAYS
        const previousOrders = orders.filter(
            (o) =>
                now - getTime(o) > THIRTY_DAYS &&
                now - getTime(o) <= THIRTY_DAYS * 2
        );

        // Revenue calculator
        const revenueOf = (list) =>
            list
                .filter((o) => o.status?.toLowerCase() === "completed")
                .reduce((sum, o) => sum + Number(o.amount || 0), 0);

        const currentRevenue = revenueOf(currentOrders);
        const previousRevenue = revenueOf(previousOrders);

        // Safe growth calculation
        const grow = (current, previous) => {
            if (previous === 0 && current === 0) return 0;
            if (previous === 0 && current > 0) return 100;
            return ((current - previous) / previous) * 100;
        };

        return {
            revenue: currentRevenue,
            revenueChange: grow(currentRevenue, previousRevenue),

            totalOrders: currentOrders.length,
            ordersChange: grow(currentOrders.length, previousOrders.length),

            totalProducts: products.length,
            productsChange: products.length ? 5 : 0, // can customize
        };
    }, [orders, products, loading]);

    const statCards = [
        {
            label: "total revenue",
            value: `₹${stats.revenue.toLocaleString()}`,
            change: `${stats.revenueChange.toFixed(1)}%`,
            icon: TrendingUp,
        },
        {
            label: "total orders",
            value: stats.totalOrders,
            change: `${stats.ordersChange.toFixed(1)}%`,
            icon: ShoppingCart,
        },
        {
            label: "total products",
            value: stats.totalProducts,
            change: `${stats.productsChange.toFixed(1)}%`,
            icon: Package,
        },
        {
            label: "analytics score",
            value: "82.4",
            change: "+5.3%",
            icon: BarChart,
        },
    ];

    const recentOrders = useMemo(() => {
        return orders.slice(0, 5); // latest 5
    }, [orders]);

    if (loading) {
        return (
            <div className="text-center py-10 text-white/60">
                Loading dashboard...
            </div>
        );
    }

    return (
        <div className="space-y-6 max-w-7xl mx-auto">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {statCards.map((stat, index) => (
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

                            <span
                                className={`text-xs tracking-tight ${
                                    parseFloat(stat.change) > 0
                                        ? "text-green-400"
                                        : parseFloat(stat.change) < 0
                                        ? "text-red-400"
                                        : "text-white/60"
                                }`}
                            >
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
                                {[
                                    "order id",
                                    "customer",
                                    "amount",
                                    "status",
                                ].map((t) => (
                                    <th
                                        key={t}
                                        className="px-6 py-4 text-left text-xs tracking-tight text-white/60 font-normal"
                                    >
                                        {t}
                                    </th>
                                ))}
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
                                        #{order.id.slice(0, 6)}
                                    </td>

                                    <td className="px-6 py-4 text-sm tracking-tight capitalize">
                                        {order.customer || "Unknown"}
                                    </td>

                                    <td className="px-6 py-4 text-sm tracking-tight">
                                        ₹
                                        {Number(
                                            order.amount || 0
                                        ).toLocaleString()}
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
