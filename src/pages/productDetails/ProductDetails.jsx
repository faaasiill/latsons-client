import React, {
    useEffect,
    useState,
    useMemo,
    useCallback,
    useDeferredValue,
} from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft } from "lucide-react";
import { useParams, useNavigate } from "react-router-dom";
import { getWhatsAppSettings } from "../../firebase/whatsappSettingsService";
import { createOrder } from "../../firebase/orderService";
import {
    getProductDetails,
    getListedProductsForDetails,
    updateVariantStock,
} from "../../firebase/productService";
import {
    getSingleUserAddress,
    saveOrUpdateUserAddress,
    saveStockReminder,
} from "../../firebase/addressService";
import { useAuth } from "../../context/AuthContext";
import { useAlert } from "../../context/AlertContext";
import Portal from "../../components/Portals/Portal";
import Spinner from "../../components/common/Spinner";

const ProductDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const { showError, showSuccess } = useAlert();

    const [product, setProduct] = useState(null);
    const [allProducts, setAllProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedColor, setSelectedColor] = useState(0);
    const [selectedStorage, setSelectedStorage] = useState(0);
    const [selectedImage, setSelectedImage] = useState(0);
    const [quantity, setQuantity] = useState(1);
    const [showCheckout, setShowCheckout] = useState(false);
    const [showReminder, setShowReminder] = useState(false);
    const [hasSavedAddress, setHasSavedAddress] = useState(false);
    const [originalAddress, setOriginalAddress] = useState(null);
    const [whatsappNumber, setWhatsappNumber] = useState(null);

    const [formData, setFormData] = useState({
        name: "",
        phone: "",
        city: "",
        pincode: "",
        address: "",
    });

    const [reminderData, setReminderData] = useState({
        phone: "",
        qty: 1,
    });

    // Helper function to format storage
    const formatStorage = (storage) => {
        const numStorage = parseFloat(storage);
        if (numStorage < 10) {
            return `${storage}TB`;
        }
        return `${storage}GB`;
    };

    // LOAD PRODUCT + ADDRESS AUTO-FILL
    useEffect(() => {
        let active = true;
        const load = async () => {
            try {
                const [p, all] = await Promise.all([
                    getProductDetails(id),
                    getListedProductsForDetails(),
                ]);
                const settings = await getWhatsAppSettings();
                setWhatsappNumber(settings?.activeNumber || null);

                if (!active) return;

                if (!p) {
                    showError("Product not found");
                    navigate("/");
                    return;
                }

                setProduct(p);
                setAllProducts(all);

                if (user) {
                    const saved = await getSingleUserAddress(user.uid);
                    if (saved) {
                        let cleaned = {
                            name: saved.name || "",
                            phone: saved.phone || "",
                            city: saved.city || "",
                            pincode: saved.pincode || "",
                            address: saved.address || "",
                        };
                        setFormData(cleaned);
                        setOriginalAddress(cleaned);
                        setHasSavedAddress(true);
                        setReminderData((prev) => ({
                            ...prev,
                            phone: saved.phone || "",
                        }));
                    }
                }
            } catch (err) {
                console.log(err);
                showError("Failed to load product");
            } finally {
                setLoading(false);
            }
        };
        load();
        return () => (active = false);
    }, [id, user]);

    // PRODUCT DATA MEMOIZATION
    const features = useMemo(() => {
        if (!product?.keyFeatures?.[0]) return [];
        return product.keyFeatures[0].split(",").map((f) => f.trim());
    }, [product]);

    const colors = useMemo(
        () => product?.options?.map((opt) => opt.name) || [],
        [product]
    );

    const storages = useMemo(() => {
        return product?.options?.[selectedColor]?.values || [];
    }, [product, selectedColor]);

    const activeVariant = useMemo(() => {
        if (!product) return null;
        const color = colors[selectedColor];
        const storage = storages[selectedStorage];
        return product.variants?.find((v) => v.attributes?.[color] === storage);
    }, [product, colors, storages, selectedColor, selectedStorage]);

    const images = useMemo(() => {
        if (activeVariant?.images?.length > 0) return activeVariant.images;
        return product?.baseImages || [];
    }, [activeVariant, product]);

    // PRICING
    const totalPrice = (activeVariant?.price || 0) * quantity;

    // RECOMMENDED
    const recommended = useMemo(() => {
        if (!product || !allProducts.length) return [];
        const tags =
            product.keyFeatures?.[0]
                ?.toLowerCase()
                ?.split(",")
                ?.map((t) => t.trim()) || [];
        return allProducts
            .filter((p) => p.id !== product.id)
            .map((p) => {
                const t2 =
                    p.keyFeatures?.[0]
                        ?.toLowerCase()
                        ?.split(",")
                        ?.map((t) => t.trim()) || [];
                const match = t2.filter((tt) => tags.includes(tt)).length;
                return { ...p, match };
            })
            .filter((p) => p.match >= 2)
            .sort((a, b) => b.match - a.match)
            .slice(0, 4);
    }, [product, allProducts]);

    const deferredRecommended = useDeferredValue(recommended);

    // FORM HANDLERS
    const handleForm = (e) =>
        setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleReminderForm = (e) =>
        setReminderData({ ...reminderData, [e.target.name]: e.target.value });

    // Converts user-given color into a valid CSS color
    const normalizeColor = (input) => {
        if (!input) return "#999";
        let color = input.trim().toLowerCase();

        // If input is a hex without '#'
        if (/^[0-9a-f]{6}$/i.test(color)) {
            return `#${color}`;
        }

        // If input already a hex with '#'
        if (/^#[0-9a-f]{3,6}$/i.test(color)) {
            return color;
        }

        // Try validating as a normal CSS color name
        const isValidCssColor = (c) => {
            const s = new Option().style;
            s.color = c;
            return s.color !== "";
        };

        if (isValidCssColor(color)) return color;

        // If "Midnight Black", "Space Gray" etc → convert readable names
        const namedMap = {
            "space black": "#0b0b0d",
            "space black ": "#0b0b0d",
            "space gray": "#4a4a4f",
            midnight: "#191970",
            starlight: "#eae5d9",
            "natural titanium": "#aca49c",
            "blue titanium": "#2f3e56",
            white: "#ffffff",
            black: "#000000",
            pink: "#ffc0cb",
        };

        if (namedMap[color]) return namedMap[color];

        // Last fallback
        return "#999"; // neutral gray
    };

    // CHECKOUT SUBMIT
    const handleCheckoutSubmit = async () => {
        if (
            !formData.name ||
            !formData.phone ||
            !formData.city ||
            !formData.pincode ||
            !formData.address
        ) {
            showError("Please fill all form fields");
            return;
        }

        // SAVE ADDRESS ONLY IF CHANGED
        if (user) {
            if (JSON.stringify(formData) !== JSON.stringify(originalAddress)) {
                await saveOrUpdateUserAddress(user.uid, formData);
                setOriginalAddress(formData);
                showSuccess("Address updated");
            }
        }

        // CREATE ORDER IN FIREBASE
        try {
            await createOrder({
                userId: user?.uid || null,
                productId: product.id,
                productName: product.name,
                color: colors[selectedColor],
                storage: storages[selectedStorage],
                variantId: activeVariant.variantId,
                quantity,
                price: activeVariant.price,
                totalPrice,
                address: formData,
            });
            console.log("Order saved to Firestore");
        } catch (err) {
            console.log(err);
            showError("Failed to save order");
            return;
        }

        // REDUCE STOCK
        try {
            const newStock = Math.max(0, activeVariant.stock - quantity);
            await updateVariantStock(
                product.id,
                activeVariant.variantId,
                newStock
            );
        } catch (err) {
            console.log("Stock Update Failed:", err);
        }

        // SEND MESSAGE
        if (!whatsappNumber) {
            showError("Sorry you cant purchase at this moment");
            return;
        }
        const msg = encodeURIComponent(
            `*New Order*\n\n` +
                `Product: ${product.name}\n` +
                `Color: ${colors[selectedColor]}\n` +
                `Storage: ${formatStorage(storages[selectedStorage])}\n` +
                `Quantity: ${quantity}\n` +
                `Total: Rs${totalPrice.toLocaleString("en-IN")}\n\n` +
                `*Customer*\n` +
                `Name: ${formData.name}\n` +
                `Phone: ${formData.phone}\n` +
                `City: ${formData.city}\n` +
                `Pincode: ${formData.pincode}\n` +
                `Address: ${formData.address}`
        );

        // Detect mobile and use appropriate URL scheme
        const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
        const whatsappURL = isMobile
            ? `whatsapp://send?phone=${whatsappNumber}&text=${msg}`
            : `https://wa.me/${whatsappNumber}?text=${msg}`;

        window.location.href = whatsappURL;

        showSuccess("Order saved successfully");
        setShowCheckout(false);
    };

    // OUT OF STOCK — AUTO OPEN REMINDER POPUP
    useEffect(() => {
        if (!loading && activeVariant && activeVariant.stock === 0) {
            setShowReminder(true);
        }
    }, [activeVariant, loading]);

    // REMINDER SUBMIT
    const handleReminderSubmit = async () => {
        if (!reminderData.phone) {
            showError("Enter phone number");
            return;
        }

        await saveStockReminder({
            uid: user?.uid || null,
            phone: reminderData.phone,
            qty: reminderData.qty,
            productId: product.id,
            variantId: activeVariant.variantId,
        });

        const msg = encodeURIComponent(
            `*Stock Alert Request*\n\n` +
                `Phone: ${reminderData.phone}\n` +
                `Product: ${product.name}\n` +
                `Variant: ${colors[selectedColor]} ${formatStorage(
                    storages[selectedStorage]
                )}\n` +
                `Qty Needed: ${reminderData.qty}`
        );

        // Detect mobile and use appropriate URL scheme
        const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
        const whatsappURL = isMobile
            ? `whatsapp://send?phone=9207928793&text=${msg}`
            : `https://wa.me/9207928793?text=${msg}`;

        window.location.href = whatsappURL;

        setShowReminder(false);
        showSuccess("You will be notified when available.");
    };

    // LOADING UI
    if (loading) return <Spinner />;
    if (!product) return null;

    // MAIN UI
    return (
        <div className="min-h-screen bg-black text-white pb-20">
            {/* HEADER */}
            <div className="px-4 py-4 sm:px-6 border-b border-zinc-800">
                <button
                    onClick={() => navigate(-1)}
                    className="flex items-center gap-2 text-zinc-400 hover:text-white"
                >
                    <ChevronLeft size={20} />
                    Back
                </button>
            </div>

            {/* CONTENT */}
            <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 grid lg:grid-cols-2 gap-8 lg:gap-12">
                {/* IMAGE GALLERY */}
                <div className="space-y-4">
                    <motion.div
                        key={selectedImage}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="aspect-square rounded-2xl overflow-hidden bg-zinc-900"
                    >
                        <img
                            src={images[selectedImage]}
                            alt={product.name}
                            className="w-full h-full object-cover"
                        />
                    </motion.div>

                    <div className="grid grid-cols-4 gap-3">
                        {images.map((img, i) => (
                            <button
                                key={i}
                                onClick={() => setSelectedImage(i)}
                                className={`rounded-xl overflow-hidden border ${
                                    selectedImage === i
                                        ? "border-white"
                                        : "border-zinc-700"
                                }`}
                            >
                                <img
                                    src={img}
                                    alt=""
                                    className="w-full aspect-square object-cover"
                                />
                            </button>
                        ))}
                    </div>
                </div>

                {/* PRODUCT INFO */}
                <div className="space-y-6">
                    <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight">
                        {product.name}
                    </h1>

                    <div className="text-3xl sm:text-4xl font-bold">
                        ₹{totalPrice.toLocaleString("en-IN")}
                    </div>

                    <p className="text-zinc-400 leading-relaxed">
                        {product.description}
                    </p>

                    {/* COLOR */}
                    <div>
                        <div className="text-sm text-zinc-400 mb-3">
                            Color:{" "}
                            {activeVariant?.colorName || colors[selectedColor]}
                        </div>
                        <div className="flex gap-3">
                            {colors.map((c, i) => {
                                const color = colors[i];
                                const storage = storages[0];
                                const variant = product.variants?.find(
                                    (v) => v.attributes?.[color] === storage
                                );
                                const displayName = variant?.colorName || c;

                                return (
                                    <button
                                        key={i}
                                        onClick={() => {
                                            setSelectedColor(i);
                                            setSelectedStorage(0);
                                        }}
                                        className={`w-10 h-10 rounded-full border-2 ${
                                            selectedColor === i
                                                ? "border-white"
                                                : "border-zinc-700"
                                        }`}
                                        style={{
                                            backgroundColor:
                                                normalizeColor(displayName),
                                        }}
                                        title={displayName}
                                    />
                                );
                            })}
                        </div>
                    </div>

                    {/* STORAGE */}
                    <div>
                        <div className="text-sm text-zinc-400 mb-3">
                            Storage {formatStorage(storages[selectedStorage])}
                        </div>
                        <div className="flex gap-3 flex-wrap">
                            {storages.map((s, i) => (
                                <button
                                    key={i}
                                    onClick={() => setSelectedStorage(i)}
                                    className={`px-5 py-2.5 rounded-full border ${
                                        selectedStorage === i
                                            ? "border-white bg-white text-black"
                                            : "border-zinc-700 text-white"
                                    }`}
                                >
                                    {formatStorage(s)}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* QUANTITY */}
                    <div>
                        <div className="text-sm text-zinc-400 mb-3">
                            Quantity
                        </div>
                        <div className="flex items-center gap-4">
                            <button
                                onClick={() =>
                                    setQuantity((q) => Math.max(1, q - 1))
                                }
                                className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center"
                            >
                                –
                            </button>
                            <span className="text-lg font-semibold w-8 text-center">
                                {quantity}
                            </span>
                            <button
                                onClick={() => setQuantity((q) => q + 1)}
                                className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center"
                            >
                                +
                            </button>
                        </div>
                    </div>

                    {/* BUY NOW */}
                    {activeVariant.stock > 0 ? (
                        <button
                            onClick={() => setShowCheckout(true)}
                            className="w-full py-4 bg-white text-black rounded-full font-semibold text-lg"
                        >
                            Buy Now
                        </button>
                    ) : (
                        <button
                            onClick={() => setShowReminder(true)}
                            className="w-full py-4 bg-zinc-800 text-white rounded-full font-semibold text-lg border border-zinc-700"
                        >
                            Out of Stock — Notify Me
                        </button>
                    )}

                    {/* KEY FEATURES (APPLE STYLE BOXES) */}
                    {features.length > 0 && (
                        <div className="pt-8 border-t border-zinc-800">
                            <h3 className="text-xl font-semibold mb-4">
                                Key Features
                            </h3>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {features.map((f, i) => (
                                    <div
                                        key={i}
                                        className="p-4 bg-zinc-900 rounded-xl border border-zinc-800 text-sm text-zinc-300"
                                    >
                                        {f}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* CHECKOUT MODAL */}
            <Portal>
                <AnimatePresence>
                    {showCheckout && (
                        <motion.div
                            className="fixed inset-0 bg-black/70 backdrop-blur-md flex items-center justify-center p-4 z-[9999] text-white"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setShowCheckout(false)}
                        >
                            <motion.div
                                initial={{ scale: 0.93 }}
                                animate={{ scale: 1 }}
                                exit={{ scale: 0.9 }}
                                onClick={(e) => e.stopPropagation()}
                                className="bg-zinc-900/80 border border-zinc-700 rounded-2xl p-5 sm:p-8 max-w-md w-full tracking-tight text-white max-h-[85vh] overflow-y-auto"
                            >
                                <h2 className="text-xl sm:text-2xl font-semibold mb-5">
                                    Shipping Details
                                </h2>

                                <div className="space-y-4">
                                    {["name", "phone", "city", "pincode"].map(
                                        (f) => (
                                            <div key={f}>
                                                <label className="text-sm text-zinc-400 capitalize">
                                                    {f}
                                                </label>
                                                <input
                                                    name={f}
                                                    value={formData[f]}
                                                    onChange={handleForm}
                                                    className="px-3 py-2.5 sm:px-4 sm:py-3 bg-zinc-800 border border-zinc-700 rounded-xl w-full mt-1 text-sm"
                                                />
                                            </div>
                                        )
                                    )}

                                    <div>
                                        <label className="text-sm text-zinc-400">
                                            Address
                                        </label>
                                        <textarea
                                            name="address"
                                            rows={3}
                                            value={formData.address}
                                            onChange={handleForm}
                                            className="px-3 py-2.5 sm:px-4 sm:py-3 bg-zinc-800 border border-zinc-700 rounded-xl w-full mt-1 text-sm"
                                        />
                                    </div>

                                    <button
                                        onClick={handleCheckoutSubmit}
                                        className="w-full py-3.5 sm:py-4 bg-white text-black rounded-full font-semibold mt-4 text-sm sm:text-base"
                                    >
                                        Pay ₹
                                        {totalPrice.toLocaleString("en-IN")}
                                    </button>
                                </div>
                                <div className="h-3 sm:h-0"></div>
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </Portal>

            {/* REMINDER MODAL */}
            <Portal>
                <AnimatePresence>
                    {showReminder && (
                        <motion.div
                            className="fixed inset-0 bg-black/70 backdrop-blur-md flex items-center justify-center p-4 z-[9999] text-white"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setShowReminder(false)}
                        >
                            <motion.div
                                initial={{ scale: 0.93 }}
                                animate={{ scale: 1 }}
                                exit={{ scale: 0.9 }}
                                onClick={(e) => e.stopPropagation()}
                                className="bg-zinc-900/80 border border-zinc-700 rounded-2xl p-5 sm:p-8 max-w-md w-full tracking-tight text-white max-h-[85vh] overflow-y-auto"
                            >
                                <h2 className="text-xl sm:text-2xl font-semibold mb-5">
                                    Notify Me When Available
                                </h2>

                                <div className="space-y-4">
                                    {/* PHONE */}
                                    <div>
                                        <label className="text-sm text-zinc-400">
                                            Phone Number
                                        </label>
                                        <input
                                            name="phone"
                                            value={reminderData.phone}
                                            onChange={handleReminderForm}
                                            className="px-3 py-2.5 sm:px-4 sm:py-3 bg-zinc-800 border border-zinc-700 rounded-xl w-full mt-1 text-sm"
                                        />
                                    </div>

                                    {/* ADDRESS ONLY IF NO SAVED ADDRESS */}
                                    {!hasSavedAddress && (
                                        <>
                                            <div>
                                                <label className="text-sm text-zinc-400">
                                                    City
                                                </label>
                                                <input
                                                    name="city"
                                                    onChange={
                                                        handleReminderForm
                                                    }
                                                    className="px-3 py-2.5 sm:px-4 sm:py-3 bg-zinc-800 border border-zinc-700 rounded-xl w-full mt-1 text-sm"
                                                />
                                            </div>

                                            <div>
                                                <label className="text-sm text-zinc-400">
                                                    Pincode
                                                </label>
                                                <input
                                                    name="pincode"
                                                    onChange={
                                                        handleReminderForm
                                                    }
                                                    className="px-3 py-2.5 sm:px-4 sm:py-3 bg-zinc-800 border border-zinc-700 rounded-xl w-full mt-1 text-sm"
                                                />
                                            </div>

                                            <div>
                                                <label className="text-sm text-zinc-400">
                                                    Address
                                                </label>
                                                <textarea
                                                    name="address"
                                                    rows={3}
                                                    onChange={
                                                        handleReminderForm
                                                    }
                                                    className="px-3 py-2.5 sm:px-4 sm:py-3 bg-zinc-800 border border-zinc-700 rounded-xl w-full mt-1 text-sm"
                                                />
                                            </div>
                                        </>
                                    )}

                                    <div>
                                        <label className="text-sm text-zinc-400">
                                            Quantity Needed
                                        </label>
                                        <input
                                            type="number"
                                            min="1"
                                            name="qty"
                                            value={reminderData.qty}
                                            onChange={handleReminderForm}
                                            className="px-3 py-2.5 sm:px-4 sm:py-3 bg-zinc-800 border border-zinc-700 rounded-xl w-full mt-1 text-sm"
                                        />
                                    </div>

                                    <button
                                        className="w-full py-3.5 sm:py-4 bg-white text-black rounded-full font-semibold mt-4 text-sm sm:text-base"
                                        onClick={handleReminderSubmit}
                                    >
                                        Submit Request
                                    </button>
                                </div>
                                <div className="h-3 sm:h-0"></div>
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </Portal>
        </div>
    );
};

export default React.memo(ProductDetails);
