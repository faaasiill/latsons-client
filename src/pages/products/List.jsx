import React, { useState, useEffect, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { getAllProductsA } from "../../firebase/productService";
import { useAlert } from "../../context/AlertContext";
import { useNavigate } from "react-router-dom";

const List = () => {
    const [activeTab, setActiveTab] = useState("mobiles");
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);
    const [lastDoc, setLastDoc] = useState(null);
    const [hasMore, setHasMore] = useState(true);

    const [selectedColor, setSelectedColor] = useState({}); 
    // { productId: colorName }

    const { showAlert } = useAlert();
    const navigate = useNavigate();

    // get available colors
    const extractColors = useCallback((product) => {
        if (!product?.variants) return [];
        const colorSet = new Set();

        product.variants.forEach((v) => {
            if (v.attributes) {
                Object.keys(v.attributes).forEach((key) => colorSet.add(key));
            }
        });

        return [...colorSet];
    }, []);

    // safe color value
    const resolveColor = useCallback((color) => {
        if (!color) return "#999";
        const value = color.trim().toLowerCase();
        const hexRegex = /^#([0-9a-f]{3,8})$/i;
        if (hexRegex.test(value)) return value;

        const tmp = document.createElement("div");
        tmp.style.color = value;
        if (tmp.style.color) return value;

        return "#999";
    }, []);

    // fetch products
    const fetchProducts = useCallback(
        async (loadMore = false) => {
            if (loading || (loadMore && !hasMore)) return;

            loadMore ? setLoadingMore(true) : setLoading(true);

            try {
                const category = activeTab;
                const result = await getAllProductsA({
                    category,
                    isListed: true,
                    limitCount: 8,
                    lastVisible: loadMore ? lastDoc : null,
                });

                setLastDoc(result.lastVisible);
                setHasMore(result.products.length === 8);

                if (loadMore) {
                    setProducts((prev) => [...prev, ...result.products]);
                } else {
                    setProducts(result.products);
                }
            } catch (error) {
                showAlert("error", error.message || "Failed to fetch products");
            } finally {
                loadMore ? setLoadingMore(false) : setLoading(false);
            }
        },
        [activeTab, loading, hasMore, lastDoc, showAlert]
    );

    useEffect(() => {
        setProducts([]);
        setLastDoc(null);
        setHasMore(true);
        fetchProducts();
    }, [activeTab]);

    // price for selected color
    const getDisplayPrice = useCallback(
        (product) => {
            const selected = selectedColor[product.id];

            // if color selected - filter variants for this color
            const variants = selected
                ? product.variants.filter((v) => Object.keys(v.attributes)[0] === selected)
                : product.variants;

            const active = variants.filter((v) => v.active);

            if (active.length === 0) return "Out of Stock";

            const min = Math.min(...active.map((v) => v.price));

            return new Intl.NumberFormat("en-IN", {
                style: "currency",
                currency: "INR",
                maximumFractionDigits: 0,
            }).format(min);
        },
        [selectedColor]
    );

    // image for selected color
    const getDisplayImage = useCallback(
        (product) => {
            const selected = selectedColor[product.id];

            if (selected) {
                const match = product.variants.find(
                    (v) => Object.keys(v.attributes)[0] === selected
                );
                if (match?.images?.[0]) return match.images[0];
            }

            if (product.baseImages?.length > 0) return product.baseImages[0];
            if (product.variants?.[0]?.images?.[0])
                return product.variants[0].images[0];

            return "https://via.placeholder.com/400x400?text=No+Image";
        },
        [selectedColor]
    );

    // swipe handlers
    const [touchStart, setTouchStart] = useState(null);
    const [touchEnd, setTouchEnd] = useState(null);

    const handleTouchStart = (e) => setTouchStart(e.targetTouches[0].clientX);
    const handleTouchMove = (e) => setTouchEnd(e.targetTouches[0].clientX);
    const handleTouchEnd = () => {
        if (!touchStart || !touchEnd) return;
        const dist = touchStart - touchEnd;

        if (dist > 60 && activeTab === "mobiles") setActiveTab("accessories");
        if (dist < -60 && activeTab === "accessories") setActiveTab("mobiles");
    };

    return (
        <div
            className="min-h-screen bg-black text-white"
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
        >
            {/* tabs */}
            <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
                className="sticky top-0 z-50 bg-black/80 backdrop-blur-xl">
                <div className="max-w-7xl mx-auto px-4">
                    <div className="flex border-b border-zinc-800">
                        {["mobiles", "accessories"].map((tab) => (
                            <button key={tab} onClick={() => setActiveTab(tab)}
                                className="flex-1 py-3 relative capitalize">
                                <span className={`text-sm font-medium ${activeTab === tab ? "text-white" : "text-zinc-500"}`}>
                                    {tab}
                                </span>
                                {activeTab === tab && (
                                    <motion.div layoutId="activeTab"
                                        className="absolute bottom-0 left-0 right-0 h-0.5 bg-white"
                                        transition={{ type: "spring", stiffness: 500, damping: 30 }} />
                                )}
                            </button>
                        ))}
                    </div>
                </div>
            </motion.div>

            {/* products */}
            <div className="max-w-7xl mx-auto px-4 py-10">
                <AnimatePresence mode="wait">
                    {loading && products.length === 0 ? (
                        <motion.div key="loader" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }} className="flex justify-center items-center h-64">
                            <div className="w-8 h-8 border-4 border-zinc-800 border-t-white rounded-full animate-spin"></div>
                        </motion.div>
                    ) : (
                        <motion.div key={activeTab} initial={{ opacity: 0, x: activeTab === "mobiles" ? -20 : 20 }}
                            animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: activeTab === "mobiles" ? 20 : -20 }}
                            transition={{ duration: 0.3 }}>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                                {products.map((product) => {
                                    const colors = extractColors(product);

                                    return (
                                        <motion.div key={product.id}
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ duration: 0.3 }}
                                            className="bg-zinc-900 rounded-2xl overflow-hidden group hover:bg-zinc-800/80 transition-colors">
                                            <div className="aspect-square bg-zinc-800 relative overflow-hidden">
                                                <img src={getDisplayImage(product)} alt={product.name}
                                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                                            </div>

                                            <div className="p-5">
                                                <h3 className="text-lg font-semibold mb-1 truncate">{product.name}</h3>

                                                <p className="text-zinc-400 text-sm mb-3">
                                                    {activeTab === "mobiles" ? product.brand : product.category}
                                                </p>

                                                {/* color selector → updates variant */}
                                                {activeTab === "mobiles" && colors.length > 0 && (
                                                    <div className="flex gap-2 mb-4 h-6">
                                                        {colors.slice(0, 5).map((color) => (
                                                            <button
                                                                key={color}
                                                                onClick={() =>
                                                                    setSelectedColor((prev) => ({
                                                                        ...prev,
                                                                        [product.id]: color,
                                                                    }))
                                                                }
                                                                className={`w-5 h-5 rounded-full border ${
                                                                    selectedColor[product.id] === color
                                                                        ? "border-white scale-110"
                                                                        : "border-zinc-700"
                                                                } transition-transform`}
                                                                style={{ backgroundColor: resolveColor(color) }}
                                                            />
                                                        ))}
                                                    </div>
                                                )}

                                                {/* price */}
                                                <div className="flex justify-between items-center mt-auto">
                                                    <div className="flex flex-col">
                                                        <span className="text-xs text-zinc-500">Starts from</span>
                                                        <span className="text-lg font-semibold">
                                                            {getDisplayPrice(product)}
                                                        </span>
                                                    </div>

                                                    <button
                                                        onClick={() => navigate(`/products/${product.id}`)}
                                                        className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-full text-sm"
                                                    >
                                                        Buy
                                                    </button>
                                                </div>
                                            </div>
                                        </motion.div>
                                    );
                                })}
                            </div>

                            {/* load more */}
                            {hasMore && products.length > 0 && (
                                <div className="flex justify-center mt-10">
                                    <button
                                        onClick={() => fetchProducts(true)}
                                        disabled={loadingMore}
                                        className="bg-zinc-800 hover:bg-zinc-700 text-white px-8 py-3 rounded-full text-sm flex items-center gap-2 disabled:opacity-50"
                                    >
                                        {loadingMore ? (
                                            <>
                                                <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                                                Loading...
                                            </>
                                        ) : (
                                            "Load More Products"
                                        )}
                                    </button>
                                </div>
                            )}

                            {/* no products */}
                            {products.length === 0 && !loading && (
                                <div className="text-center py-20 text-zinc-500">
                                    No products found in this category.
                                </div>
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
};

export default List;
