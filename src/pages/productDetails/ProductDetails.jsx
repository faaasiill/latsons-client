import React, { useEffect, useState, useMemo, useCallback, useDeferredValue } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft } from "lucide-react";
import { useParams, useNavigate } from "react-router-dom";
import {
    getProductDetails,
    getListedProductsForDetails,
} from "../../firebase/productService";
import { useAlert } from "../../context/AlertContext";

const ProductDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { showError } = useAlert();

    const [product, setProduct] = useState(null);
    const [allProducts, setAllProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    const [selectedColor, setSelectedColor] = useState(0);
    const [selectedStorage, setSelectedStorage] = useState(0);
    const [selectedImage, setSelectedImage] = useState(0);
    const [quantity, setQuantity] = useState(1);

    const [showModal, setShowModal] = useState(false);

    const [formData, setFormData] = useState({
        name: "",
        phone: "",
        address: "",
        city: "",
        pincode: "",
    });

    // load product and recommended data
    useEffect(() => {
        let active = true;
        const load = async () => {
            try {
                const [p, all] = await Promise.all([
                    getProductDetails(id),
                    getListedProductsForDetails(),
                ]);

                if (!active) return;

                if (!p) {
                    showError("Product not found");
                    return;
                }

                setProduct(p);
                setAllProducts(all);
            } catch (err) {
                showError(err.message || "Failed to load product");
            } finally {
                setLoading(false);
            }
        };

        load();
        return () => {
            active = false;
        };
    }, [id]);

    // key features
    const features = useMemo(() => {
        if (!product?.keyFeatures?.[0]) return [];
        return product.keyFeatures[0]
            .split(",")
            .map((f) => f.trim())
            .filter(Boolean);
    }, [product]);

    // variant options
    const colors = useMemo(() => {
        return product?.options?.map((opt) => opt.name) || [];
    }, [product]);

    const storages = useMemo(() => {
        return product?.options?.[selectedColor]?.values || [];
    }, [product, selectedColor]);

    // active variant
    const activeVariant = useMemo(() => {
        if (!product) return null;
        const color = colors[selectedColor];
        const storage = storages[selectedStorage];

        return product.variants?.find(
            (v) => v.attributes?.[color] === storage
        );
    }, [product, colors, storages, selectedColor, selectedStorage]);

    // images
    const images = useMemo(() => {
        if (activeVariant?.images?.length > 0) return activeVariant.images;
        return product?.baseImages || [];
    }, [activeVariant, product]);

    // recommended products
    const recommended = useMemo(() => {
        if (!product || !allProducts.length) return [];

        const currentTags =
            product.keyFeatures?.[0]
                ?.toLowerCase()
                ?.split(",")
                ?.map((t) => t.trim()) || [];

        return allProducts
            .filter((p) => p.id !== product.id)
            .map((p) => {
                const tags =
                    p.keyFeatures?.[0]
                        ?.toLowerCase()
                        ?.split(",")
                        ?.map((t) => t.trim()) || [];

                const match = tags.filter((t) => currentTags.includes(t)).length;
                return { ...p, match };
            })
            .filter((p) => p.match >= 2)
            .sort((a, b) => b.match - a.match)
            .slice(0, 4);
    }, [product, allProducts]);

    const deferredRecommended = useDeferredValue(recommended);

    // handlers
    const handleColorChange = useCallback((i) => {
        setSelectedColor(i);
        setSelectedStorage(0);
        setSelectedImage(0);
    }, []);

    const handleStorageChange = useCallback((i) => {
        setSelectedStorage(i);
        setSelectedImage(0);
    }, []);

    const handleImageChange = useCallback((i) => {
        setSelectedImage(i);
    }, []);

    const handleFormChange = useCallback((e) => {
        setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    }, []);

    const handleSubmit = useCallback(() => {
        if (
            !formData.name ||
            !formData.phone ||
            !formData.address ||
            !formData.city ||
            !formData.pincode
        ) {
            showError("Please fill all fields");
            return;
        }

        const msg =
            `*New Order Received!*%0A%0A` +
            `*Product:* ${product.name}%0A` +
            `*Color:* ${colors[selectedColor]}%0A` +
            `*Storage:* ${storages[selectedStorage]}GB%0A` +
            `*Price:* ₹${activeVariant?.price}%0A` +
            `*Qty:* ${quantity}%0A%0A` +
            `*Customer Details*%0A` +
            `Name: ${formData.name}%0A` +
            `Phone: ${formData.phone}%0A` +
            `Address: ${formData.address}%0A` +
            `City: ${formData.city}%0A` +
            `Pincode: ${formData.pincode}`;

        window.open(`https://wa.me/9207928793?text=${msg}`, "_blank");
        setShowModal(false);
    }, [formData, product, selectedColor, selectedStorage, quantity, activeVariant]);

    if (loading)
        return (
            <div className="min-h-screen bg-black text-white flex items-center justify-center">
                <div className="w-8 h-8 border-4 border-zinc-700 border-t-white rounded-full animate-spin"></div>
            </div>
        );

    if (!product) return null;

    return (
        <div className="min-h-screen bg-black text-white">
            {/* header */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="sticky top-0 bg-black/80 backdrop-blur-xl border-b border-zinc-800 z-50"
            >
                <div className="max-w-7xl mx-auto px-4 py-4">
                    <button
                        onClick={() => navigate(-1)}
                        className="flex items-center gap-2 text-zinc-400 hover:text-white"
                    >
                        <ChevronLeft size={20} />
                        Back
                    </button>
                </div>
            </motion.div>

            <div className="max-w-7xl mx-auto px-4 py-10">
                <div className="grid lg:grid-cols-2 gap-12">
                    {/* image section */}
                    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
                        <div className="relative aspect-square rounded-3xl overflow-hidden bg-zinc-900">
                            <AnimatePresence mode="wait">
                                <motion.img
                                    key={selectedImage}
                                    src={images[selectedImage]}
                                    className="w-full h-full object-cover"
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.95 }}
                                    transition={{ duration: 0.25 }}
                                />
                            </AnimatePresence>
                        </div>

                        <div className="grid grid-cols-4 gap-3 mt-4">
                            {images.map((img, i) => (
                                <motion.button
                                    key={i}
                                    onClick={() => handleImageChange(i)}
                                    className={`aspect-square rounded-xl overflow-hidden border-2 ${
                                        selectedImage === i
                                            ? "border-white"
                                            : "border-zinc-700"
                                    }`}
                                    whileHover={{ scale: 1.05 }}
                                >
                                    <img src={img} className="w-full h-full object-cover" />
                                </motion.button>
                            ))}
                        </div>
                    </motion.div>

                    {/* product info */}
                    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
                        <h1 className="text-4xl lg:text-5xl font-semibold tracking-tighter">
                            {product.name}
                        </h1>

                        <div className="text-3xl tracking-tighter">
                            ₹ {activeVariant?.price?.toLocaleString("en-IN")}
                        </div>

                        <p className="text-zinc-400 tracking-tight">{product.description}</p>

                        {/* colors */}
                        <div className="space-y-3">
                            <div className="flex justify-between">
                                <span className="text-sm font-medium">Color</span>
                                <span className="text-zm text-zinc-400">{colors[selectedColor]}</span>
                            </div>

                            <div className="flex gap-3">
                                {colors.map((c, i) => (
                                    <motion.button
                                        key={c}
                                        onClick={() => handleColorChange(i)}
                                        className={`w-7 h-7 rounded-full border-full ${
                                            selectedColor === i
                                                ? "border-white scale-110"
                                                : "border-zinc-700"
                                        }`}
                                        style={{ backgroundColor: c.toLowerCase() }}
                                    />
                                ))}
                            </div>
                        </div>

                        {/* storage */}
                        <div className="space-y-3">
                            <div className="flex justify-between">
                                <span className="text-sm font-medium">Storage</span>
                                <span className="text-sm text-zinc-400">
                                    {storages[selectedStorage] < 10
                                        ? `${storages[selectedStorage]}TB`
                                        : `${storages[selectedStorage]}GB`}
                                </span>
                            </div>

                            <div className="grid grid-cols-4 gap-3">
                                {storages.map((s, i) => (
                                    <motion.button
                                        key={s}
                                        onClick={() => handleStorageChange(i)}
                                        className={`py-3 px-4 rounded-lg text-sm border transition-colors ${
                                            selectedStorage === i
                                                ? "bg-white text-black border-white"
                                                : "bg-zinc-900 border-zinc-700 hover:border-zinc-500"
                                        }`}
                                        whileHover={{ scale: 1.06 }}
                                        whileTap={{ scale: 0.95 }}
                                    >
                                        {s < 10 ? `${s}TB` : `${s}GB`}
                                    </motion.button>
                                ))}
                            </div>
                        </div>

                        {/* quantity */}
                        <div className="flex items-center gap-4">
                            <span className="text-sm font-medium">Quantity</span>

                            <div className="flex items-center gap-3">
                                <motion.button
                                    whileTap={{ scale: 0.9 }}
                                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                                    className="w-10 h-10 bg-zinc-900 rounded-lg flex items-center justify-center"
                                >
                                    –
                                </motion.button>

                                <span className="w-10 text-center">{quantity}</span>

                                <motion.button
                                    whileTap={{ scale: 0.9 }}
                                    onClick={() => setQuantity((q) => q + 1)}
                                    className="w-10 h-10 bg-zinc-900 rounded-lg flex items-center justify-center"
                                >
                                    +
                                </motion.button>
                            </div>
                        </div>

                        {/* buy */}
                        <motion.button
                            whileHover={{ scale: 1.02 }}
                            onClick={() => setShowModal(true)}
                            className="w-full py-4 bg-white text-black rounded-full font-semibold"
                        >
                            Buy Now
                        </motion.button>
                    </motion.div>
                </div>

                {/* key features */}
                <div className="mt-12">
                    <h2 className="text-2xl font-semibold mb-5">Key Features</h2>
                    <div className="grid sm:grid-cols-2 gap-4">
                        {features.map((f, i) => (
                            <div key={i} className="p-4 border border-zinc-700 rounded-xl text-zinc-300">
                                {f}
                            </div>
                        ))}
                    </div>
                </div>

                {/* recommended */}
                {deferredRecommended.length > 0 && (
                    <div className="mt-16">
                        <h2 className="text-2xl font-semibold mb-5">You May Also Like</h2>
                        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
                            {deferredRecommended.map((item) => (
                                <motion.div
                                    key={item.id}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.3 }}
                                    onClick={() => navigate(`/products/${item.id}`)}
                                    className="bg-zinc-900 rounded-2xl overflow-hidden group hover:bg-zinc-800/80 transition-colors cursor-pointer"
                                >
                                    <div className="aspect-square bg-zinc-800 relative overflow-hidden">
                                        <img
                                            src={item.baseImages?.[0] || "https://via.placeholder.com/300"}
                                            alt={item.name}
                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                        />
                                    </div>

                                    <div className="p-5">
                                        <h3 className="text-lg font-semibold mb-1 truncate">
                                            {item.name}
                                        </h3>

                                        <p className="text-zinc-400 text-sm mb-3">
                                            {item.brand || item.category}
                                        </p>

                                        <div className="flex items-center justify-between mt-auto">
                                            <div className="flex flex-col">
                                                <span className="text-xs text-zinc-500">Starts from</span>
                                                <span className="text-lg font-semibold">
                                                    ₹{" "}
                                                    {Math.min(
                                                        ...item.variants
                                                            .filter((v) => v.active)
                                                            .map((v) => v.price)
                                                    ).toLocaleString("en-IN")}
                                                </span>
                                            </div>

                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    navigate(`/products/${item.id}`);
                                                }}
                                                className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-full text-sm"
                                            >
                                                View
                                            </button>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* checkout modal */}
            <AnimatePresence>
                {showModal && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
                        onClick={() => setShowModal(false)}
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="bg-zinc-900 rounded-2xl p-6 max-w-md w-full border border-zinc-700"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <h2 className="text-2xl font-bold mb-6">Shipping Details</h2>

                            <div className="space-y-4">
                                {["name", "phone", "city", "pincode"].map((f) => (
                                    <div key={f}>
                                        <label className="block text-sm mb-1 capitalize">{f}</label>
                                        <input
                                            name={f}
                                            value={formData[f]}
                                            onChange={handleFormChange}
                                            className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-lg"
                                        />
                                    </div>
                                ))}

                                <div>
                                    <label className="block text-sm mb-1">Address</label>
                                    <textarea
                                        name="address"
                                        value={formData.address}
                                        onChange={handleFormChange}
                                        rows="3"
                                        className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-lg"
                                    ></textarea>
                                </div>

                                <div className="flex gap-3 pt-4">
                                    <button
                                        className="flex-1 py-3 bg-zinc-800 rounded-lg"
                                        onClick={() => setShowModal(false)}
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        className="flex-1 py-3 bg-white text-black rounded-lg font-semibold"
                                        onClick={handleSubmit}
                                    >
                                        Place Order
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default React.memo(ProductDetails);
