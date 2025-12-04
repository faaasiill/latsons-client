"use client";
import React, { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import { Search } from "lucide-react";
import { getAllOrders } from "../../firebase/orderService";

const AddressManagement = ({ selectedUser }) => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    // Filters
    const [search, setSearch] = useState("");
    const [uniqueOnly, setUniqueOnly] = useState(true);

    // Load all orders
    useEffect(() => {
        const load = async () => {
            try {
                const data = await getAllOrders();
                setOrders(data);
            } catch (err) {
                console.log(err);
            } finally {
                setLoading(false);
            }
        };
        load();
    }, []);

    // Extract address list
    const extractedAddresses = useMemo(() => {
        let list = orders.map((o) => ({
            id: o.id,
            uid: o.userId,
            name: o.address?.name || "",
            phone: o.address?.phone || "",
            city: o.address?.city || "",
            pincode: o.address?.pincode || "",
            full: o.address?.address || "",
        }));

        // If user clicked "Go to Address"
        if (selectedUser) {
            list = list.filter((a) => a.uid === selectedUser.uid);
            return list;
        }

        // If general view → unique filter logic
        if (!uniqueOnly) return list;

        const map = new Map();
        list.forEach((a) => {
            if (!map.has(a.phone)) map.set(a.phone, a);
        });

        return Array.from(map.values());
    }, [orders, uniqueOnly, selectedUser]);

    // Search filtering
    const filtered = useMemo(() => {
        const s = search.toLowerCase();
        return extractedAddresses.filter(
            (a) =>
                a.name.toLowerCase().includes(s) ||
                a.phone.toLowerCase().includes(s) ||
                a.city.toLowerCase().includes(s) ||
                a.pincode.toLowerCase().includes(s) ||
                a.full.toLowerCase().includes(s)
        );
    }, [extractedAddresses, search]);

    if (loading)
        return (
            <div className="text-center py-20 text-white/50 tracking-tight">
                Loading addresses…
            </div>
        );

    return (
        <div className="max-w-7xl mx-auto space-y-8 tracking-tight">
            <h1 className="text-3xl font-light">address management</h1>

            {/* Search & Filter Row */}
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                {/* Search */}
                <div className="relative w-full md:w-96">
                    <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search by name, phone, city, pincode…"
                        className="w-full px-4 py-2 bg-white/10 border border-white/10 rounded-lg text-sm placeholder-white/40 outline-none backdrop-blur-sm"
                    />
                    <Search
                        size={16}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40"
                    />
                </div>

                {/* Unique Filter Button */}
                {!selectedUser && (
                    <button
                        onClick={() => setUniqueOnly(!uniqueOnly)}
                        className={`px-4 py-2 rounded-lg border text-xs transition ${
                            uniqueOnly
                                ? "bg-white/20 border-white/30 text-white"
                                : "bg-white/5 border-white/10 text-white/60"
                        }`}
                    >
                        {uniqueOnly
                            ? "Showing unique customers"
                            : "Showing all addresses"}
                    </button>
                )}
            </div>

            {/* Address Table */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-xl border border-white/10 bg-white/5 backdrop-blur-sm overflow-hidden"
            >
                <div className="p-6 border-b border-white/10">
                    <h2 className="text-lg font-light">
                        addresses ({filtered.length})
                    </h2>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="border-b border-white/10">
                            <tr>
                                {[
                                    "name",
                                    "phone",
                                    "city",
                                    "pincode",
                                    "full address",
                                ].map((h) => (
                                    <th
                                        key={h}
                                        className="px-6 py-4 text-left text-xs text-white/60 font-normal"
                                    >
                                        {h}
                                    </th>
                                ))}
                            </tr>
                        </thead>

                        <tbody>
                            {filtered.map((a, i) => (
                                <motion.tr
                                    key={i}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: i * 0.03 }}
                                    className="border-b border-white/5 hover:bg-white/5 transition"
                                >
                                    <td className="px-6 py-4 text-sm">
                                        {a.name}
                                    </td>
                                    <td className="px-6 py-4 text-sm">
                                        {a.phone}
                                    </td>
                                    <td className="px-6 py-4 text-sm">
                                        {a.city}
                                    </td>
                                    <td className="px-6 py-4 text-sm">
                                        {a.pincode}
                                    </td>
                                    <td className="px-6 py-4 text-sm text-white/70 whitespace-pre-wrap">
                                        {a.full}
                                    </td>
                                </motion.tr>
                            ))}

                            {filtered.length === 0 && (
                                <tr>
                                    <td
                                        colSpan="5"
                                        className="px-6 py-10 text-center text-white/50"
                                    >
                                        No matching addresses.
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

export default AddressManagement;
