// ----------------------------------------------
// PRODUCT DETAILS – APPLE INSPIRED (FINAL VERSION)
// ----------------------------------------------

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

// -----------------------------------------------------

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

    // -----------------------------------------------------
    // LOAD PRODUCT + ADDRESS AUTO-FILL
    // -----------------------------------------------------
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

                // LOAD ADDRESS IF USER LOGGED IN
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

    // -----------------------------------------------------
    // PRODUCT DATA MEMOIZATION
    // -----------------------------------------------------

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

    // -----------------------------------------------------
    // PRICING
    // -----------------------------------------------------

    const totalPrice = (activeVariant?.price || 0) * quantity;

    // -----------------------------------------------------
    // RECOMMENDED
    // -----------------------------------------------------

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

    // -----------------------------------------------------
    // FORM HANDLERS
    // -----------------------------------------------------

    const handleForm = (e) =>
        setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleReminderForm = (e) =>
        setReminderData({ ...reminderData, [e.target.name]: e.target.value });

    // Converts user-given color into a valid CSS color
    const normalizeColor = (input) => {
        if (!input) return "#999"; // fallback gray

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

        // 🔥 CREATE ORDER IN FIREBASE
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

        // 🔥 REDUCE STOCK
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

        // 🔥 SEND MESSAGE
        if (!whatsappNumber) {
            showError("Sorry you cant purchase at this moment");
            return;
        }

        const msg = encodeURIComponent(
            `*New Order* 📦\n\n` +
                `Product: ${product.name}\n` +
                `Color: ${colors[selectedColor]}\n` +
                `Storage: ${storages[selectedStorage]}GB\n` +
                `Quantity: ${quantity}\n` +
                `Total: ₹${totalPrice.toLocaleString("en-IN")}\n\n` +
                `*Customer*\n` +
                `Name: ${formData.name}\n` +
                `Phone: ${formData.phone}\n` +
                `City: ${formData.city}\n` +
                `Pincode: ${formData.pincode}\n` +
                `Address: ${formData.address}`
        );

        window.open(`https://wa.me/${whatsappNumber}?text=${msg}`, "_blank");

        showSuccess("Order saved successfully");
        setShowCheckout(false);
    };

    // -----------------------------------------------------
    // OUT OF STOCK — AUTO OPEN REMINDER POPUP
    // -----------------------------------------------------

    useEffect(() => {
        if (!loading && activeVariant && activeVariant.stock === 0) {
            setShowReminder(true);
        }
    }, [activeVariant, loading]);

    // -----------------------------------------------------
    // REMINDER SUBMIT
    // -----------------------------------------------------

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
            `*Stock Alert Request* 🔔\n\n` +
                `Phone: ${reminderData.phone}\n` +
                `Product: ${product.name}\n` +
                `Variant: ${colors[selectedColor]} ${storages[selectedStorage]}GB\n` +
                `Qty Needed: ${reminderData.qty}`
        );

        window.open(`https://wa.me/9207928793?text=${msg}`, "_blank");

        setShowReminder(false);
        showSuccess("You will be notified when available.");
    };

    // -----------------------------------------------------
    // LOADING UI
    // -----------------------------------------------------

    if (loading)
        return (
            <div className="min-h-screen flex items-center justify-center bg-black text-white">
                <div className="w-10 h-10 border-4 border-zinc-700 border-t-white rounded-full animate-spin" />
            </div>
        );

    if (!product) return null;

    // -----------------------------------------------------
    // MAIN UI
    // -----------------------------------------------------

    return (
        <div className="min-h-screen bg-black text-white">
            {/* HEADER */}
            <div className="sticky top-0 bg-black/70 backdrop-blur-xl border-b border-zinc-800 px-6 py-4 z-40">
                <button
                    onClick={() => navigate(-1)}
                    className="flex items-center gap-2 text-zinc-400 hover:text-white"
                >
                    <ChevronLeft size={20} />
                    Back
                </button>
            </div>

            {/* CONTENT */}
            <div className="max-w-7xl mx-auto px-6 py-10 grid lg:grid-cols-2 gap-12">
                {/* IMAGE GALLERY */}
                <div>
                    <div className="rounded-3xl overflow-hidden bg-zinc-900 aspect-square">
                        <img
                            src={images[selectedImage]}
                            className="w-full h-full object-cover"
                        />
                    </div>

                    <div className="grid grid-cols-4 gap-3 mt-4">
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
                                    className="h-full w-full object-cover"
                                />
                            </button>
                        ))}
                    </div>
                </div>

                {/* PRODUCT INFO */}
                <div className="space-y-6 tracking-tight">
                    <h1 className="text-4xl font-semibold">{product.name}</h1>

                    <div className="text-3xl font-semibold">
                        ₹{totalPrice.toLocaleString("en-IN")}
                    </div>

                    <p className="text-zinc-400">{product.description}</p>

                    {/* COLOR */}
                    <div>
                        <div className="flex gap-3 mt-2">
                            {colors.map((c, i) => (
                                <button
                                    key={i}
                                    className={`w-8 h-8 rounded-full border ${
                                        selectedColor === i
                                            ? "border-white"
                                            : "border-zinc-700"
                                    }`}
                                    style={{
                                        backgroundColor: normalizeColor(c),
                                    }}
                                    onClick={() => {
                                        setSelectedColor(i);
                                        setSelectedStorage(0);
                                    }}
                                ></button>
                            ))}
                        </div>
                    </div>

                    {/* STORAGE */}
                    <div>
                        <div className="flex justify-between mb-1 text-sm">
                            <span>Storage</span>
                            <span className="text-zinc-400">
                                {storages[selectedStorage]}GB
                            </span>
                        </div>

                        <div className="grid grid-cols-4 gap-3">
                            {storages.map((s, i) => (
                                <button
                                    key={i}
                                    className={`py-3 rounded-xl border ${
                                        selectedStorage === i
                                            ? "bg-white text-black border-white"
                                            : "bg-zinc-900 border-zinc-700"
                                    }`}
                                    onClick={() => setSelectedStorage(i)}
                                >
                                    {s}GB
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* QUANTITY */}
                    <div>
                        <span className="text-sm">Quantity</span>

                        <div className="flex items-center gap-4 mt-3">
                            <button
                                className="w-10 h-10 bg-zinc-800 rounded-xl"
                                onClick={() =>
                                    setQuantity((q) => Math.max(1, q - 1))
                                }
                            >
                                –
                            </button>

                            <span className="text-xl">{quantity}</span>

                            <button
                                className="w-10 h-10 bg-zinc-800 rounded-xl"
                                onClick={() => setQuantity((q) => q + 1)}
                            >
                                +
                            </button>
                        </div>
                    </div>

                    {/* BUY NOW */}
                    {activeVariant.stock > 0 ? (
                        <button
                            className="w-full py-4 bg-white text-black rounded-full font-semibold"
                            onClick={() => setShowCheckout(true)}
                        >
                            Buy Now
                        </button>
                    ) : (
                        <button
                            className="w-full py-4 bg-zinc-800 text-white rounded-full font-semibold"
                            onClick={() => setShowReminder(true)}
                        >
                            Out of Stock — Notify Me
                        </button>
                    )}
                    {/* KEY FEATURES (APPLE STYLE BOXES) */}
                    {features.length > 0 && (
                        <div className="space-y-4 mt-8">
                            <h3 className="text-lg font-semibold tracking-tight">
                                Key Features
                            </h3>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {features.map((f, i) => (
                                    <div
                                        key={i}
                                        className="px-4 py-3 rounded-2xl bg-zinc-900/70 border border-zinc-800 text-zinc-300 text-sm hover:bg-zinc-900 transition-colors"
                                    >
                                        {f}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* ------------------------------ */}
            {/* CHECKOUT MODAL (APPLE STYLE) */}
            {/* ------------------------------ */}
            <Portal>
                <AnimatePresence>
                    {showCheckout && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 bg-black/70 backdrop-blur-md flex items-center justify-center z-[9999] text-white"
                            onClick={() => setShowCheckout(false)}
                        >
                            <motion.div
                                initial={{ scale: 0.93, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                exit={{ scale: 0.9, opacity: 0 }}
                                onClick={(e) => e.stopPropagation()}
                                className="bg-zinc-900/80 border border-zinc-700 rounded-2xl p-8 max-w-md w-full tracking-tight text-white"
                            >
                                <h2 className="text-2xl font-semibold mb-6">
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
                                                    className="mt-1 px-4 py-3 w-full bg-zinc-800 border border-zinc-700 rounded-xl"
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
                                            value={formData.address}
                                            rows={3}
                                            onChange={handleForm}
                                            className="mt-1 px-4 py-3 w-full bg-zinc-800 border border-zinc-700 rounded-xl"
                                        />
                                    </div>

                                    <button
                                        onClick={handleCheckoutSubmit}
                                        className="w-full py-4 bg-white text-black rounded-full font-semibold mt-4"
                                    >
                                        Pay ₹
                                        {totalPrice.toLocaleString("en-IN")}
                                    </button>
                                </div>
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </Portal>
            {/* ------------------------------ */}
            {/* REMINDER MODAL (AUTO ON OOS) */}
            {/* ------------------------------ */}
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
                                className="bg-zinc-900/80 border border-zinc-700 rounded-2xl p-8 max-w-md w-full tracking-tight text-white"
                            >
                                <h2 className="text-xl font-semibold mb-4">
                                    Notify Me When Available
                                </h2>

                                <div className="space-y-4">
                                    {/* PHONE IS ALWAYS ASKED */}
                                    <div>
                                        <label className="text-sm text-zinc-400">
                                            Phone Number
                                        </label>
                                        <input
                                            name="phone"
                                            value={reminderData.phone}
                                            onChange={handleReminderForm}
                                            className="px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-xl w-full mt-1"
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
                                                    className="px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-xl w-full mt-1"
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
                                                    className="px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-xl w-full mt-1"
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
                                                    className="px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-xl w-full mt-1"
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
                                            className="px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-xl w-full mt-1"
                                        />
                                    </div>

                                    <button
                                        className="w-full py-4 bg-white text-black rounded-full font-semibold mt-4"
                                        onClick={handleReminderSubmit}
                                    >
                                        Submit Request
                                    </button>
                                </div>
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </Portal>
        </div>
    );
};

export default React.memo(ProductDetails);
