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

// ============ VALIDATION UTILITIES ============
const validators = {
    name: (value) => {
        if (!value.trim()) return "Name is required";
        if (value.trim().length < 3)
            return "Name must be at least 3 characters";
        if (!/^[a-zA-Z\s.]+$/.test(value))
            return "Name can only contain letters and spaces";
        return "";
    },

    phone: (value) => {
        if (!value.trim()) return "Phone number is required";
        const cleaned = value.replace(/\s+/g, "");
        if (!/^[6-9]\d{9}$/.test(cleaned))
            return "Enter a valid 10-digit Indian phone number";
        return "";
    },

    city: (value) => {
        if (!value.trim()) return "City is required";
        if (value.trim().length < 3)
            return "City name must be at least 3 characters";
        if (!/^[a-zA-Z\s]+$/.test(value))
            return "City can only contain letters";
        return "";
    },

    pincode: (value) => {
        if (!value.trim()) return "Pincode is required";
        if (!/^[1-9][0-9]{5}$/.test(value))
            return "Enter a valid 6-digit Indian pincode";
        return "";
    },

    address: (value) => {
        if (!value.trim()) return "Address is required";
        if (value.trim().length < 10)
            return "Address must be at least 10 characters";
        if (value.trim().length > 200)
            return "Address must not exceed 200 characters";
        return "";
    },
};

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

    // Form validation errors
    const [formErrors, setFormErrors] = useState({});
    const [reminderErrors, setReminderErrors] = useState({});

    // Helper function to format variant option values safely
    const formatOptionValue = (val) => {
        if (val === undefined || val === null) return "";
        return String(val).trim();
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

    const specifications = useMemo(() => {
        if (!product?.specifications) return [];
        if (Array.isArray(product.specifications)) {
            return product.specifications.filter(Boolean);
        }
        if (typeof product.specifications === "string") {
            return product.specifications
                .split("\n")
                .map((s) => s.trim())
                .filter(Boolean);
        }
        if (typeof product.specifications === "object") {
            return Object.entries(product.specifications).map(
                ([k, v]) => `${k}: ${v}`
            );
        }
        return [];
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

    // FORM HANDLERS WITH VALIDATION
    const handleForm = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });

        // Clear error for this field when user starts typing
        if (formErrors[name]) {
            setFormErrors({ ...formErrors, [name]: "" });
        }
    };

    const handleReminderForm = (e) => {
        const { name, value } = e.target;
        setReminderData({ ...reminderData, [name]: value });

        // Clear error for this field
        if (reminderErrors[name]) {
            setReminderErrors({ ...reminderErrors, [name]: "" });
        }
    };

    // Validate entire form
    const validateForm = () => {
        const errors = {};
        Object.keys(formData).forEach((field) => {
            const error = validators[field]?.(formData[field]);
            if (error) errors[field] = error;
        });
        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    // Validate reminder form
    const validateReminderForm = () => {
        const errors = {};
        const phoneError = validators.phone(reminderData.phone);
        if (phoneError) errors.phone = phoneError;

        if (reminderData.qty < 1) errors.qty = "Quantity must be at least 1";

        setReminderErrors(errors);
        return Object.keys(errors).length === 0;
    };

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

    // CHECKOUT SUBMIT WITH VALIDATION
    const handleCheckoutSubmit = async () => {
        // Validate form
        if (!validateForm()) {
            showError("Please fix all form errors");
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

        // SEND MESSAGE - FIXED FOR DIRECT REDIRECT
        if (!whatsappNumber) {
            showError("Sorry you cant purchase at this moment");
            return;
        }

        const msg = encodeURIComponent(
            `*New Order*\n\n` +
                `Product: ${product.name}\n` +
                `Color: ${
                    activeVariant?.colorName || colors[selectedColor]}\n` +
                `Option: ${formatOptionValue(storages[selectedStorage])}\n` +
                `Quantity: ${quantity}\n` +
                `Total: Rs${totalPrice.toLocaleString("en-IN")}\n\n` +
                `*Customer*\n` +
                `Name: ${formData.name}\n` +
                `Phone: ${formData.phone}\n` +
                `City: ${formData.city}\n` +
                `Pincode: ${formData.pincode}\n` +
                `Address: ${formData.address}`
        );

        // Direct WhatsApp redirect - works on all devices
        const cleanNumber = whatsappNumber.replace(/[^0-9]/g, "");
        const whatsappURL = `https://wa.me/${cleanNumber}?text=${msg}`;

        // Try direct location change first (better for mobile)
        try {
            window.location.href = whatsappURL;
        } catch (e) {
            // Fallback to window.open
            window.open(whatsappURL, "_blank");
        }

        showSuccess("Order saved successfully");

        // Small delay before closing modal to ensure redirect happens
        setTimeout(() => {
            setShowCheckout(false);
        }, 500);
    };

    // OUT OF STOCK — AUTO OPEN REMINDER POPUP
    useEffect(() => {
        if (!loading && activeVariant && activeVariant.stock === 0) {
            setShowReminder(true);
        }
    }, [activeVariant, loading]);

    // REMINDER SUBMIT WITH VALIDATION
    const handleReminderSubmit = async () => {
        if (!validateReminderForm()) {
            showError("Please fix all form errors");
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
                `Variant: ${colors[selectedColor]} ${formatOptionValue(
                    storages[selectedStorage]
                )}\n` +
                `Qty Needed: ${reminderData.qty}`
        );

        // Direct WhatsApp redirect for reminder
        const whatsappURL = `https://wa.me/9207928793?text=${msg}`;

        try {
            window.location.href = whatsappURL;
        } catch (e) {
            window.open(whatsappURL, "_blank");
        }

        showSuccess("You will be notified when available.");

        setTimeout(() => {
            setShowReminder(false);
        }, 500);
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
                    <div>
                        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight">
                            {product.name}
                        </h1>
                        {product.modelNumber && (
                            <p className="text-sm text-zinc-400 mt-1">
                                Model: {product.modelNumber}
                            </p>
                        )}
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="text-3xl sm:text-4xl font-bold">
                            ₹{totalPrice.toLocaleString("en-IN")}
                        </div>
                        <span
                            className={`text-xs px-3 py-1 rounded-full ${
                                activeVariant?.stock > 0
                                    ? "bg-emerald-500/15 text-emerald-400"
                                    : "bg-zinc-800 text-zinc-400"
                            }`}
                        >
                            {activeVariant?.stock > 0
                                ? "In Stock"
                                : "Out of Stock"}
                        </span>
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

                    {/* VARIANT OPTION */}
                    {storages.length > 0 && (
                        <div>
                            <div className="text-sm text-zinc-400 mb-3">
                                Variant:{" "}
                                {formatOptionValue(storages[selectedStorage])}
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
                                        {formatOptionValue(s)}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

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

                    {/* BUY NOW / ENQUIRY */}
                    {activeVariant?.stock > 0 ? (
                        <div className="space-y-3">
                            <button
                                onClick={() => setShowCheckout(true)}
                                className="w-full py-4 bg-white text-black rounded-full font-semibold text-lg"
                            >
                                Buy Now
                            </button>
                            {whatsappNumber && (
                                <a
                                    href={`https://wa.me/${whatsappNumber.replace(
                                        /[^0-9]/g,
                                        ""
                                    )}?text=${encodeURIComponent(
                                        `Hi Latsons Originals, I have an enquiry about ${product.name}${
                                            product.modelNumber
                                                ? ` (Model: ${product.modelNumber})`
                                                : ""
                                        }.`
                                    )}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="block w-full py-3.5 text-center bg-zinc-900 hover:bg-zinc-800 text-white rounded-full font-medium text-sm border border-zinc-700 transition-colors"
                                >
                                    Enquire on WhatsApp
                                </a>
                            )}
                        </div>
                    ) : (
                        <button
                            onClick={() => setShowReminder(true)}
                            className="w-full py-4 bg-zinc-800 text-white rounded-full font-semibold text-lg border border-zinc-700"
                        >
                            Out of Stock — Enquire / Notify Me
                        </button>
                    )}

                    {/* TECHNICAL SPECIFICATIONS */}
                    {specifications.length > 0 && (
                        <div className="pt-8 border-t border-zinc-800">
                            <h3 className="text-xl font-semibold mb-4">
                                Technical Specifications
                            </h3>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {specifications.map((spec, i) => (
                                    <div
                                        key={i}
                                        className="p-4 bg-zinc-900 rounded-xl border border-zinc-800 text-sm text-zinc-300"
                                    >
                                        {spec}
                                    </div>
                                ))}
                            </div>
                        </div>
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
                                                    className={`px-3 py-2.5 sm:px-4 sm:py-3 bg-zinc-800 border rounded-xl w-full mt-1 text-sm ${
                                                        formErrors[f]
                                                            ? "border-red-500"
                                                            : "border-zinc-700"
                                                    }`}
                                                />
                                                {formErrors[f] && (
                                                    <p className="text-red-400 text-xs mt-1">
                                                        {formErrors[f]}
                                                    </p>
                                                )}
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
                                            className={`px-3 py-2.5 sm:px-4 sm:py-3 bg-zinc-800 border rounded-xl w-full mt-1 text-sm ${
                                                formErrors.address
                                                    ? "border-red-500"
                                                    : "border-zinc-700"
                                            }`}
                                        />
                                        {formErrors.address && (
                                            <p className="text-red-400 text-xs mt-1">
                                                {formErrors.address}
                                            </p>
                                        )}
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
                                            className={`px-3 py-2.5 sm:px-4 sm:py-3 bg-zinc-800 border rounded-xl w-full mt-1 text-sm ${
                                                reminderErrors.phone
                                                    ? "border-red-500"
                                                    : "border-zinc-700"
                                            }`}
                                        />
                                        {reminderErrors.phone && (
                                            <p className="text-red-400 text-xs mt-1">
                                                {reminderErrors.phone}
                                            </p>
                                        )}
                                    </div>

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
                                            className={`px-3 py-2.5 sm:px-4 sm:py-3 bg-zinc-800 border rounded-xl w-full mt-1 text-sm ${
                                                reminderErrors.qty
                                                    ? "border-red-500"
                                                    : "border-zinc-700"
                                            }`}
                                        />
                                        {reminderErrors.qty && (
                                            <p className="text-red-400 text-xs mt-1">
                                                {reminderErrors.qty}
                                            </p>
                                        )}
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
