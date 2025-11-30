import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const List = () => {
    const [activeTab, setActiveTab] = useState("mobiles");
    const [touchStart, setTouchStart] = useState(null);
    const [touchEnd, setTouchEnd] = useState(null);

    const mobiles = [
        {
            id: 1,
            name: "iPhone 15 Pro Max",
            price: "$1,199",
            image: "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=800&q=80",
            colors: ["Titanium", "Blue", "White", "Black"],
        },
        {
            id: 2,
            name: "iPhone 15 Pro",
            price: "$999",
            image: "https://images.unsplash.com/photo-1696446702283-eb decba3a215?w=800&q=80",
            colors: ["Titanium", "Blue", "White", "Black"],
        },
        {
            id: 3,
            name: "iPhone 15 Plus",
            price: "$899",
            image: "https://images.unsplash.com/photo-1592286927505-34070a47a9ca?w=800&q=80",
            colors: ["Pink", "Yellow", "Green", "Blue", "Black"],
        },
        {
            id: 4,
            name: "iPhone 15",
            price: "$799",
            image: "https://images.unsplash.com/photo-1678652197831-2d180705cd2c?w=800&q=80",
            colors: ["Pink", "Yellow", "Green", "Blue", "Black"],
        },
        {
            id: 5,
            name: "iPhone 15 Pro Max",
            price: "$1,199",
            image: "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=800&q=80",
            colors: ["Titanium", "Blue", "White", "Black"],
        },
        {
            id: 6,
            name: "iPhone 15 Pro",
            price: "$999",
            image: "https://images.unsplash.com/photo-1696446702283-eb decba3a215?w=800&q=80",
            colors: ["Titanium", "Blue", "White", "Black"],
        },
        {
            id: 7,
            name: "iPhone 15 Plus",
            price: "$899",
            image: "https://images.unsplash.com/photo-1592286927505-34070a47a9ca?w=800&q=80",
            colors: ["Pink", "Yellow", "Green", "Blue", "Black"],
        },
        {
            id: 8,
            name: "iPhone 15",
            price: "$799",
            image: "https://images.unsplash.com/photo-1678652197831-2d180705cd2c?w=800&q=80",
            colors: ["Pink", "Yellow", "Green", "Blue", "Black"],
        },
    ];

    const accessories = [
        {
            id: 1,
            name: "AirPods Pro",
            price: "$249",
            image: "https://images.unsplash.com/photo-1606841837239-c5a1a4a07af7?w=800&q=80",
            category: "Audio",
        },
        {
            id: 2,
            name: "MagSafe Charger",
            price: "$39",
            image: "https://images.unsplash.com/photo-1625948515291-69613efd103f?w=800&q=80",
            category: "Charging",
        },
        {
            id: 3,
            name: "Leather Case",
            price: "$59",
            image: "https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?w=800&q=80",
            category: "Cases",
        },
        {
            id: 4,
            name: "Apple Watch Band",
            price: "$49",
            image: "https://images.unsplash.com/photo-1617043786394-f977fa12eddf?w=800&q=80",
            category: "Bands",
        },
        {
            id: 5,
            name: "Magic Keyboard",
            price: "$99",
            image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&q=80",
            category: "Keyboards",
        },
        {
            id: 6,
            name: "Magic Mouse",
            price: "$79",
            image: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=800&q=80",
            category: "Mice",
        },
    ];

    const products = activeTab === "mobiles" ? mobiles : accessories;

    // --- GLOBAL SWIPE HANDLERS ---
    const handleTouchStart = (e) => {
        setTouchEnd(null);
        setTouchStart(e.targetTouches[0].clientX);
    };

    const handleTouchMove = (e) => {
        setTouchEnd(e.targetTouches[0].clientX);
    };

    const handleTouchEnd = () => {
        if (!touchStart || !touchEnd) return;

        const distance = touchStart - touchEnd;
        const threshold = 60;

        if (distance > threshold && activeTab === "mobiles") {
            setActiveTab("accessories");
        }

        if (distance < -threshold && activeTab === "accessories") {
            setActiveTab("mobiles");
        }
    };

    return (
        <div
            className="min-h-screen bg-black text-white"
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
        >
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="sticky top-0 z-50 bg-black/80 backdrop-blur-xl "
            >
                {/* Tabs */}
                <div className="max-w-7xl mx-auto px-4">
                    <div className="flex border-b border-zinc-800">
                        <button
                            onClick={() => setActiveTab("mobiles")}
                            className="flex-1 py-3 relative"
                        >
                            <span
                                className={`text-sm font-medium ${
                                    activeTab === "mobiles"
                                        ? "text-white"
                                        : "text-zinc-500"
                                }`}
                            >
                                Mobiles
                            </span>
                            {activeTab === "mobiles" && (
                                <motion.div
                                    layoutId="activeTab"
                                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-white"
                                    transition={{
                                        type: "spring",
                                        stiffness: 500,
                                        damping: 30,
                                    }}
                                />
                            )}
                        </button>

                        <button
                            onClick={() => setActiveTab("accessories")}
                            className="flex-1 py-3 relative"
                        >
                            <span
                                className={`text-sm font-medium ${
                                    activeTab === "accessories"
                                        ? "text-white"
                                        : "text-zinc-500"
                                }`}
                            >
                                Accessories
                            </span>
                            {activeTab === "accessories" && (
                                <motion.div
                                    layoutId="activeTab"
                                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-white"
                                    transition={{
                                        type: "spring",
                                        stiffness: 500,
                                        damping: 30,
                                    }}
                                />
                            )}
                        </button>
                    </div>
                </div>
            </motion.div>

            {/* Products Grid */}
            <div className="max-w-7xl mx-auto px-4 py-10">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={activeTab}
                        initial={{
                            opacity: 0,
                            x: activeTab === "mobiles" ? -20 : 20,
                        }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{
                            opacity: 0,
                            x: activeTab === "mobiles" ? 20 : -20,
                        }}
                        transition={{ duration: 0.3 }}
                        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
                    >
                        {products.map((product) => (
                            <motion.div
                                key={product.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.3 }}
                                className="bg-zinc-900 rounded-2xl overflow-hidden"
                            >
                                <div className="aspect-square bg-zinc-800 overflow-hidden">
                                    <img
                                        src={product.image}
                                        alt={product.name}
                                        className="w-full h-full object-cover"
                                    />
                                </div>

                                <div className="p-5">
                                    <h3 className="text-lg font-semibold mb-1">
                                        {product.name}
                                    </h3>

                                    <p className="text-zinc-400 text-sm ">
                                        {activeTab === "mobiles"
                                            ? `${product.colors.length} colors`
                                            : product.category}
                                    </p>
                                    {activeTab === "mobiles" && (
                                        <div className="flex gap-2 mt-2 mb-3">
                                            {product.colors
                                                .slice(0, 4)
                                                .map((color, i) => (
                                                    <div
                                                        key={i}
                                                        className="w-6 h-6 rounded-full border border-zinc-700"
                                                        style={{
                                                            backgroundColor:
                                                                color.toLowerCase() ===
                                                                "titanium"
                                                                    ? "#8b8b8d"
                                                                    : color.toLowerCase() ===
                                                                      "white"
                                                                    ? "#f5f5f7"
                                                                    : color.toLowerCase() ===
                                                                      "black"
                                                                    ? "#1d1d1f"
                                                                    : color.toLowerCase() ===
                                                                      "blue"
                                                                    ? "#0071e3"
                                                                    : color.toLowerCase() ===
                                                                      "pink"
                                                                    ? "#ffc0cb"
                                                                    : color.toLowerCase() ===
                                                                      "yellow"
                                                                    ? "#ffd700"
                                                                    : color.toLowerCase() ===
                                                                      "green"
                                                                    ? "#90ee90"
                                                                    : color,
                                                        }}
                                                    />
                                                ))}
                                        </div>
                                    )}
                                    <div className="flex items-center justify-between">
                                        <span className="text-xl font-semibold">
                                            {product.price}
                                        </span>
                                        <button className="bg-blue-600 text-white px-4 py-2 rounded-full text-sm font-medium">
                                            Buy
                                        </button>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </motion.div>
                </AnimatePresence>
            </div>
        </div>
    );
};

export default List;
