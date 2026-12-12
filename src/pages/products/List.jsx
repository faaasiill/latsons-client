import React, {
    useState,
    useEffect,
    useMemo,
    useCallback,
    useRef,
} from "react";
import { motion, AnimatePresence } from "framer-motion";
import { getAllProductsA } from "../../firebase/productService";
import { useAlert } from "../../context/AlertContext";
import { useNavigate } from "react-router-dom";

const CATEGORIES = [
    { id: "charging-adapters", label: "Charging Adapters" },
    { id: "cables", label: "Cables" },
];

const List = () => {
    const [activeTab, setActiveTab] = useState(CATEGORIES[0].id);
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);
    const [lastDoc, setLastDoc] = useState(null);
    const [hasMore, setHasMore] = useState(true);

    const [selectedColor, setSelectedColor] = useState({});

    const observerRef = useRef(null);
    const { showAlert } = useAlert();
    const navigate = useNavigate();

    // Get Colors From Variants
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

    // Color parsing
    const resolveColor = useCallback((input) => {
        if (!input) return "#999";

        let color = String(input).trim().toLowerCase();

        // Remove unwanted characters
        color = color.replace(/['"]/g, "");

        // Case 1: Hex with #
        if (/^#([0-9a-f]{3,8})$/i.test(color)) {
            return color;
        }

        // Case 2: Hex without #
        if (/^([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(color)) {
            return "#" + color;
        }

        // Case 3: 0x-prefixed hex
        if (/^0x[0-9a-f]+$/i.test(color)) {
            return "#" + color.slice(2);
        }

        // Case 4: rgb/rgba() formats
        if (/^rgba?\(/.test(color)) {
            return color; // browser can parse it
        }

        // Case 5: Try CSS named colors (like "crimson")
        const testEl = document.createElement("div");
        testEl.style.color = color;
        if (testEl.style.color) {
            return color;
        }

        // Fallback
        return "#999";
    }, []);

    // Fetch products
    const fetchProducts = useCallback(
        async (loadMore = false) => {
            if (loading || loadingMore) return;
            if (loadMore && !hasMore) return;

            loadMore ? setLoadingMore(true) : setLoading(true);

            try {
                const result = await getAllProductsA({
                    category: activeTab,
                    isListed: true,
                    limitCount: 8,
                    lastVisible: loadMore ? lastDoc : null,
                });

                const fetched = result.products || [];

                if (loadMore) {
                    setProducts((prev) => [...prev, ...fetched]);
                } else {
                    setProducts(fetched);
                }

                setLastDoc(result.lastVisible || null);
                setHasMore(fetched.length === 8);
            } catch (error) {
                showAlert("error", error.message || "Failed to fetch products");
            } finally {
                loadMore ? setLoadingMore(false) : setLoading(false);
            }
        },
        [activeTab, lastDoc, hasMore, loading, loadingMore, showAlert]
    );

    // Reset when category changes
    useEffect(() => {
        setProducts([]);
        setLastDoc(null);
        setHasMore(true);
        fetchProducts();
    }, [activeTab]);

    // Infinite scroll observer
    useEffect(() => {
        if (!observerRef.current) return;

        const observer = new IntersectionObserver(
            (entries) => {
                const entry = entries[0];
                if (entry.isIntersecting && hasMore && !loadingMore) {
                    fetchProducts(true);
                }
            },
            { rootMargin: "300px" }
        );

        observer.observe(observerRef.current);

        return () => observer.disconnect();
    }, [fetchProducts, hasMore, loadingMore]);

    // price
    const getDisplayPrice = useCallback(
        (product) => {
            const selected = selectedColor[product.id];

            const variants = selected
                ? product.variants.filter((v) => {
                      const colorKey = Object.keys(v.attributes || {})[0];
                      return colorKey === selected;
                  })
                : product.variants;

            const active = variants?.filter((v) => v.active) || [];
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

    // image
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

    const isInStock = useCallback(
        (product) => {
            const selected = selectedColor[product.id];
            const variants = selected
                ? product.variants?.filter((v) => {
                      const colorKey = Object.keys(v.attributes || {})[0];
                      return colorKey === selected;
                  })
                : product.variants;

            return (variants || []).some(
                (v) => v.active !== false && Number(v.stock || 0) > 0
            );
        },
        [selectedColor]
    );

    // Swipe
    const [touchStart, setTouchStart] = useState(null);
    const [touchEnd, setTouchEnd] = useState(null);

    const handleTouchStart = (e) => setTouchStart(e.targetTouches[0].clientX);
    const handleTouchMove = (e) => setTouchEnd(e.targetTouches[0].clientX);
    const handleTouchEnd = () => {
        if (!touchStart || !touchEnd) return;
        const dist = touchStart - touchEnd;
        const idx = CATEGORIES.findIndex((c) => c.id === activeTab);

        if (dist > 60 && idx < CATEGORIES.length - 1) {
            setActiveTab(CATEGORIES[idx + 1].id);
        }
        if (dist < -60 && idx > 0) {
            setActiveTab(CATEGORIES[idx - 1].id);
        }
    };

    return (
        <div
            className="min-h-screen bg-black text-white"
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
        >
            {/* tabs */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="sticky top-0 z-50 bg-black/80 backdrop-blur-xl"
            >
                <div className="max-w-7xl mx-auto px-4">
                    <div className="flex border-b border-zinc-800">
                        {CATEGORIES.map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className="flex-1 py-3 relative"
                            >
                                <span
                                    className={`text-sm font-medium ${
                                        activeTab === tab.id
                                            ? "text-white"
                                            : "text-zinc-500"
                                    }`}
                                >
                                    {tab.label}
                                </span>
                                {activeTab === tab.id && (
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
                        ))}
                    </div>
                </div>
            </motion.div>

            {/* Products */}
            <div className="max-w-7xl mx-auto px-4 py-10">
                <AnimatePresence mode="wait">
                    {loading && products.length === 0 ? (
                        <motion.div
                            key="loader"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="flex justify-center items-center h-64"
                        >
                            <div className="w-8 h-8 border border-zinc-800 border-t-white rounded-full animate-spin"></div>
                        </motion.div>
                    ) : (
                        <motion.div
                            key={activeTab}
                            initial={{
                                opacity: 0,
                                x: 20,
                            }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.3 }}
                        >
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                                {products.map((product) => {
                                    const colors = extractColors(product);
                                    const available = isInStock(product);
                                    const specsPreview = Array.isArray(
                                        product.specifications
                                    )
                                        ? product.specifications[0]
                                        : typeof product.specifications ===
                                          "string"
                                        ? product.specifications.split("\n")[0]
                                        : product.keyFeatures?.[0];

                                    return (
                                        <motion.div
                                            key={product.id}
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ duration: 0.3 }}
                                            className="bg-zinc-900 rounded-2xl overflow-hidden group hover:bg-zinc-800/80 transition-colors"
                                        >
                                            <div className="aspect-square bg-zinc-800">
                                                <img
                                                    src={getDisplayImage(
                                                        product
                                                    )}
                                                    alt={product.name}
                                                    className="w-full h-full object-cover"
                                                />
                                            </div>

                                            <div className="p-5">
                                                <div className="flex items-start justify-between gap-2 mb-1">
                                                    <h3 className="text-lg font-semibold truncate">
                                                        {product.name}
                                                    </h3>
                                                    <span
                                                        className={`text-[11px] shrink-0 px-2 py-0.5 rounded-full ${
                                                            available
                                                                ? "bg-emerald-500/15 text-emerald-400"
                                                                : "bg-zinc-800 text-zinc-400"
                                                        }`}
                                                    >
                                                        {available
                                                            ? "In Stock"
                                                            : "Out of Stock"}
                                                    </span>
                                                </div>

                                                {product.modelNumber && (
                                                    <p className="text-zinc-500 text-xs mb-1 truncate">
                                                        Model:{" "}
                                                        {product.modelNumber}
                                                    </p>
                                                )}

                                                {product.description && (
                                                    <p className="text-zinc-400 text-xs mb-2 line-clamp-2">
                                                        {product.description}
                                                    </p>
                                                )}

                                                {specsPreview && (
                                                    <p className="text-zinc-500 text-xs mb-3 truncate">
                                                        {specsPreview}
                                                    </p>
                                                )}

                                                {colors.length > 0 && (
                                                    <div className="flex gap-2 mb-4 h-6">
                                                        {colors.map((color) => (
                                                            <button
                                                                key={color}
                                                                onClick={() =>
                                                                    setSelectedColor(
                                                                        (
                                                                            prev
                                                                        ) => ({
                                                                            ...prev,
                                                                            [product.id]:
                                                                                color,
                                                                        })
                                                                    )
                                                                }
                                                                className={`w-5 h-5 rounded-full border ${
                                                                    selectedColor[
                                                                        product
                                                                            .id
                                                                    ] === color
                                                                        ? "border-white scale-110"
                                                                        : "border-zinc-700"
                                                                } transition-transform`}
                                                                style={{
                                                                    backgroundColor:
                                                                        resolveColor(
                                                                            color
                                                                        ),
                                                                }}
                                                            />
                                                        ))}
                                                    </div>
                                                )}

                                                <div className="flex justify-between items-center">
                                                    <div>
                                                        <span className="text-xs text-zinc-500">
                                                            Starts from
                                                        </span>
                                                        <p className="text-lg font-bold">
                                                            {getDisplayPrice(
                                                                product
                                                            )}
                                                        </p>
                                                    </div>

                                                    <button
                                                        onClick={() =>
                                                            navigate(
                                                                `/products/${product.id}`
                                                            )
                                                        }
                                                        className="bg-blue-600 px-4 py-2 rounded-full text-sm"
                                                    >
                                                        {available
                                                            ? "Buy Now"
                                                            : "Enquire"}
                                                    </button>
                                                </div>
                                            </div>
                                        </motion.div>
                                    );
                                })}
                            </div>

                            {/* Infinite Scroll Trigger */}
                            <div
                                ref={observerRef}
                                className="h-20 flex justify-center items-center"
                            >
                                {loadingMore && (
                                    <div className="w-6 h-6 border border-zinc-700 border-t-white rounded-full animate-spin"></div>
                                )}
                            </div>

                            {!hasMore && products.length >= 10 && (
                                <div className="text-center text-zinc-500 py-10">
                                    You’ve reached the end.
                                </div>
                            )}

                            {products.length === 0 && !loading && (
                                <div className="text-center text-zinc-500 py-20">
                                    No products found.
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
