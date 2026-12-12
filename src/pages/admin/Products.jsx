import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Package,
    Plus,
    Search,
    Edit2,
    Trash2,
    MoreVertical,
    X,
    Upload,
    Loader2,
    Eye,
    EyeOff,
    ChevronDown,
    ChevronUp,
} from "lucide-react";
import { useAlert } from "../../context/AlertContext";
import {
    getAllProducts,
    createProduct,
    updateProduct,
    deleteProduct,
    toggleProductListing,
} from "../../firebase/productService";
import {
    uploadToCloudinary,
    uploadMultipleToCloudinary,
    validateImageFile,
} from "../../utils/cloudinaryService";

/* ----------------- Helpers ----------------- */
const slugify = (str = "") =>
    String(str)
        .toLowerCase()
        .trim()
        .replace(/[^\w\s-]/g, "")
        .replace(/\s+/g, "-");

const cartesianProduct = (arrays) => {
    if (!arrays.length) return [];
    return arrays.reduce(
        (acc, curr) => acc.flatMap((a) => curr.map((c) => ({ ...a, ...c }))),
        [{}]
    );
};

const buildOptionMaps = (options) => {
    // options: [{name, values: ['a','b']}, ...]
    // return arrays like [{color: 'black'}, {color:'white'}] etc per option
    return options.map((opt) => opt.values.map((v) => ({ [opt.name]: v })));
};

const attrsToKey = (attrs) =>
    Object.keys(attrs)
        .sort()
        .map((k) => `${k}:${attrs[k]}`)
        .join("|");

const generateSKU = ({ brand = "", name = "", attributes = {} }) => {
    const brandSlug = slugify(brand).slice(0, 6) || "BR";
    const nameSlug = slugify(name).slice(0, 8) || "PR";
    const attrPart = Object.values(attributes)
        .map((v) => slugify(String(v)).slice(0, 6))
        .join("-");
    const rnd = Math.random().toString(36).slice(2, 6).toUpperCase();
    return `SKU-${brandSlug.toUpperCase()}-${nameSlug.toUpperCase()}${
        attrPart ? "-" + attrPart.toUpperCase() : ""
    }-${rnd}`;
};

const nowServerTimestampPlaceholder = () => "<serverTimestamp>";

/* ----------------- Main Component ----------------- */
const Products = () => {
    const [products, setProducts] = useState([]);
    const [filteredProducts, setFilteredProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [filterCategory, setFilterCategory] = useState("all");
    const [filterStatus, setFilterStatus] = useState("all");
    const [showModal, setShowModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(null);
    const [editingProduct, setEditingProduct] = useState(null);
    const [showActionMenu, setShowActionMenu] = useState(null);
    const [menuPos, setMenuPos] = useState({ x: 0, y: 0 });
    const [activeProduct, setActiveProduct] = useState(null);

    const { showSuccess, showError, showWarning } = useAlert();

    useEffect(() => {
        fetchProducts();
    }, []);

    useEffect(() => {
        function handleClickOutside(e) {
            // Click outside closes menu
            if (!e.target.closest(".action-menu")) {
                setShowActionMenu(null);
                setActiveProduct(null);
            }
        }

        document.addEventListener("mousedown", handleClickOutside);
        return () =>
            document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    useEffect(() => {
        filterProductsList();
    }, [products, searchQuery, filterCategory, filterStatus]);

    const fetchProducts = async () => {
        try {
            setLoading(true);
            const allProducts = await getAllProducts();
            setProducts(allProducts || []);
        } catch (err) {
            showError("Failed to fetch products");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const filterProductsList = () => {
        let result = [...products];

        if (searchQuery) {
            const q = searchQuery.toLowerCase();
            result = result.filter(
                (p) =>
                    (p.name || "").toLowerCase().includes(q) ||
                    (p.modelNumber || "").toLowerCase().includes(q) ||
                    (p.brand || "").toLowerCase().includes(q) ||
                    (p.category || "").toLowerCase().includes(q) ||
                    (p.sku || "").toLowerCase().includes(q)
            );
        }

        if (filterCategory !== "all") {
            result = result.filter(
                (p) => (p.category || "") === filterCategory
            );
        }

        if (filterStatus !== "all") {
            result = result.filter((p) =>
                filterStatus === "active" ? p.isListed : !p.isListed
            );
        }

        setFilteredProducts(result);
    };

    const categories = useMemo(() => {
        const setC = new Set(
            products
                .map((p) => (p.category || "").toLowerCase())
                .filter(Boolean)
        );
        return ["all", ...Array.from(setC)];
    }, [products]);

    /* Actions */
    const handleAddProduct = () => {
        setEditingProduct(null);
        setShowModal(true);
    };

    const handleEditProduct = (product) => {
        setEditingProduct(product);
        setShowModal(true);
        setShowActionMenu(null);
    };

    const handleDeleteProduct = async (productId) => {
        try {
            await deleteProduct(productId);
            showSuccess("Product deleted successfully");
            await fetchProducts();
            setShowDeleteModal(null);
        } catch (err) {
            showError("Failed to delete product");
            console.error(err);
        }
    };

    const handleToggleListing = async (productId) => {
        try {
            await toggleProductListing(productId);
            showSuccess("Product status updated");
            await fetchProducts();
            setShowActionMenu(null);
        } catch (err) {
            showError("Failed to update product status");
            console.error(err);
        }
    };

    const getTotalStock = (variants) =>
        variants?.reduce((s, v) => s + (v.stock || 0), 0) || 0;
    const getLowestPrice = (variants) =>
        !variants || variants.length === 0
            ? 0
            : Math.min(...variants.map((v) => Number(v.price || 0)));

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <Loader2 className="animate-spin" size={40} />
            </div>
        );
    }

    return (
        <div className="space-y-6 max-w-7xl mx-auto px-4">
            {/* Header */}
            <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
                <div>
                    <h1 className="text-2xl tracking-tight font-light">
                        products
                    </h1>
                    <p className="text-sm text-white/60 mt-1">
                        {filteredProducts.length}{" "}
                        {filteredProducts.length === 1 ? "product" : "products"}{" "}
                        found
                    </p>
                </div>
                <button
                    onClick={handleAddProduct}
                    className="flex items-center gap-2 px-4 py-2 bg-white text-black rounded-lg hover:bg-white/90 transition-colors text-sm tracking-tight"
                >
                    <Plus size={16} />
                    add product
                </button>
            </div>

            {/* Search & Filter */}
            <div className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1 relative">
                    <Search
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40"
                        size={18}
                    />
                    <input
                        type="text"
                        placeholder="search products by name, brand, category..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-lg text-sm tracking-tight focus:outline-none focus:border-white/20 transition-colors placeholder:text-white/40"
                    />
                </div>

                <select
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value)}
                    className="px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-white/30 transition-colors"
                >
                    {categories.map((cat) => (
                        <option key={cat} value={cat}>
                            {cat}
                        </option>
                    ))}
                </select>

                <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-white/30 transition-colors"
                >
                    <option value="all">all status</option>
                    <option value="active">active</option>
                    <option value="inactive">inactive</option>
                </select>
            </div>

            {/* Products Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {filteredProducts.length === 0 ? (
                    <div className="col-span-full text-center py-12 text-white/40">
                        no products found
                    </div>
                ) : (
                    filteredProducts.map((product, index) => (
                        <motion.div
                            key={product.id || index}
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: index * 0.03 }}
                            className="group relative rounded-xl border border-white/10 bg-white/5 overflow-hidden hover:bg-white/[0.07] transition-all"
                        >
                            {/* Image */}
                            <div className="aspect-square bg-white/5 relative overflow-hidden">
                                {product.baseImages?.[0] ||
                                product.variants?.[0]?.images?.[0] ? (
                                    <img
                                        src={
                                            product.baseImages?.[0] ||
                                            product.variants?.[0]?.images?.[0]
                                        }
                                        alt={product.name}
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center">
                                        <Package
                                            size={48}
                                            className="text-white/20"
                                        />
                                    </div>
                                )}
                                {!product.isListed && (
                                    <div className="absolute top-2 left-2 px-2 py-1 bg-red-500/20 text-red-400 text-xs rounded">
                                        unlisted
                                    </div>
                                )}
                            </div>

                            {/* Info */}
                            <div className="p-4 space-y-2">
                                <div className="flex justify-between items-start gap-2">
                                    <div className="flex-1 min-w-0">
                                        <h3 className="text-sm tracking-tight font-medium mb-1 truncate">
                                            {product.name}
                                        </h3>
                                        <p className="text-xs tracking-tight text-white/60 truncate">
                                            {product.brand} • {product.category}
                                        </p>
                                    </div>
                                    <div className="relative">
                                        <button
                                            onClick={(e) => {
                                                // If same product clicked → close
                                                if (
                                                    activeProduct?.id ===
                                                        product.id &&
                                                    showActionMenu
                                                ) {
                                                    setShowActionMenu(null);
                                                    setActiveProduct(null);
                                                    return;
                                                }

                                                // Otherwise open menu
                                                const rect =
                                                    e.currentTarget.getBoundingClientRect();
                                                setMenuPos({
                                                    x: rect.right - 176, // menu width ~176px
                                                    y: rect.bottom + 8,
                                                });

                                                setActiveProduct(product);
                                                setShowActionMenu(product.id);
                                            }}
                                            className="p-1 hover:bg-white/10 rounded transition-colors"
                                        >
                                            <MoreVertical size={16} />
                                        </button>

                                        <AnimatePresence>
                                            {showActionMenu &&
                                                activeProduct && (
                                                    <motion.div
                                                        initial={{
                                                            opacity: 0,
                                                            scale: 0.9,
                                                            y: -6,
                                                        }}
                                                        animate={{
                                                            opacity: 1,
                                                            scale: 1,
                                                            y: 0,
                                                        }}
                                                        exit={{
                                                            opacity: 0,
                                                            scale: 0.9,
                                                            y: -6,
                                                        }}
                                                        className="fixed action-menu z-[999] w-44 bg-zinc-900 border border-white/10 rounded-lg shadow-xl"
                                                        style={{
                                                            top: menuPos.y,
                                                            left: menuPos.x,
                                                        }}
                                                    >
                                                        <button
                                                            onClick={() => {
                                                                handleEditProduct(
                                                                    activeProduct
                                                                );
                                                                setShowActionMenu(
                                                                    null
                                                                );
                                                            }}
                                                            className="w-full px-4 py-2 text-left text-sm hover:bg-white/5 flex items-center gap-2"
                                                        >
                                                            <Edit2 size={14} />{" "}
                                                            edit
                                                        </button>

                                                        <button
                                                            onClick={() => {
                                                                handleToggleListing(
                                                                    activeProduct.id
                                                                );
                                                                setShowActionMenu(
                                                                    null
                                                                );
                                                            }}
                                                            className="w-full px-4 py-2 text-left text-sm hover:bg-white/5 flex items-center gap-2"
                                                        >
                                                            {activeProduct.isListed ? (
                                                                <EyeOff
                                                                    size={14}
                                                                />
                                                            ) : (
                                                                <Eye
                                                                    size={14}
                                                                />
                                                            )}
                                                            {activeProduct.isListed
                                                                ? "unlist"
                                                                : "list"}
                                                        </button>

                                                        <button
                                                            onClick={() => {
                                                                setShowDeleteModal(
                                                                    activeProduct
                                                                );
                                                                setShowActionMenu(
                                                                    null
                                                                );
                                                                setActiveProduct(
                                                                    null
                                                                );
                                                            }}
                                                            className="w-full px-4 py-2 text-left text-sm hover:bg-red-500/10 text-red-400 flex items-center gap-2"
                                                        >
                                                            <Trash2 size={14} />{" "}
                                                            delete
                                                        </button>
                                                    </motion.div>
                                                )}
                                        </AnimatePresence>
                                    </div>
                                </div>

                                <div className="flex justify-between items-center pt-2 border-t border-white/10">
                                    <span className="text-sm tracking-tight font-light">
                                        ₹
                                        {Number(
                                            getLowestPrice(product.variants)
                                        ).toLocaleString("en-IN")}
                                    </span>
                                    <span
                                        className={`text-xs tracking-tight ${
                                            getTotalStock(product.variants) > 0
                                                ? "text-green-400"
                                                : "text-red-400"
                                        }`}
                                    >
                                        {getTotalStock(product.variants) > 0
                                            ? `stock: ${getTotalStock(
                                                  product.variants
                                              )}`
                                            : "out of stock"}
                                    </span>
                                </div>

                                {product.variants?.length > 0 && (
                                    <div className="text-xs text-white/40 pt-1">
                                        {product.variants.length} variant
                                        {product.variants.length > 1 ? "s" : ""}
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    ))
                )}
            </div>

            {/* Modal */}
            {showModal && (
                <ProductModal
                    product={editingProduct}
                    onClose={() => {
                        setShowModal(false);
                        setEditingProduct(null);
                    }}
                    onSave={async () => {
                        await fetchProducts();
                        setShowModal(false);
                        setEditingProduct(null);
                    }}
                    showSuccess={showSuccess}
                    showError={showError}
                    showWarning={showWarning}
                />
            )}

            {/* Delete Modal */}
            <AnimatePresence>
                {showDeleteModal && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[100] p-4"
                        onClick={() => setShowDeleteModal(null)}
                    >
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.95, opacity: 0 }}
                            onClick={(e) => e.stopPropagation()}
                            className="bg-zinc-900 border border-white/10 rounded-xl p-6 max-w-md w-full"
                        >
                            <div className="flex justify-between items-start mb-4">
                                <h3 className="text-lg font-light tracking-tight">
                                    confirm deletion
                                </h3>
                                <button
                                    onClick={() => setShowDeleteModal(null)}
                                    className="p-1 hover:bg-white/10 rounded transition-colors"
                                >
                                    <X size={18} />
                                </button>
                            </div>

                            <p className="text-sm text-white/60 mb-6">
                                are you sure you want to delete{" "}
                                <span className="text-white">
                                    {showDeleteModal.name}
                                </span>
                                ? this action cannot be undone.
                            </p>

                            <div className="flex gap-3">
                                <button
                                    onClick={() => setShowDeleteModal(null)}
                                    className="flex-1 px-4 py-2 bg-white/5 hover:bg-white/10 rounded-lg text-sm transition-colors"
                                >
                                    cancel
                                </button>
                                <button
                                    onClick={() =>
                                        handleDeleteProduct(showDeleteModal.id)
                                    }
                                    className="flex-1 px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg text-sm transition-colors"
                                >
                                    delete
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

/* ----------------- ProductModal Component ----------------- */
const ProductModal = ({
    product,
    onClose,
    onSave,
    showSuccess,
    showError,
    showWarning,
}) => {
    // Pre-fill but keep normalized shape
    const [formData, setFormData] = useState(() => ({
        id: product?.id || "",
        name: product?.name || "",
        modelNumber: product?.modelNumber || "",
        description: product?.description || "",
        category: product?.category || "",
        brand: product?.brand || "Latsons Originals",
        baseImages: product?.baseImages ? [...product.baseImages] : [],
        options: product?.options
            ? JSON.parse(JSON.stringify(product.options))
            : [], // [{name, values:[]}]
        variants: product?.variants
            ? JSON.parse(JSON.stringify(product.variants))
            : [],
        keyFeatures: product?.keyFeatures || [],
        specifications: Array.isArray(product?.specifications)
            ? product.specifications
            : typeof product?.specifications === "string"
            ? product.specifications.split("\n").filter(Boolean)
            : [],
        condition: product?.condition || "new",
        country: product?.country || "IN",
        isListed: product?.isListed ?? true,
        createdAt: product?.createdAt || null,
        updatedAt: product?.updatedAt || null,
    }));

    const [uploading, setUploading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [expandedVariant, setExpandedVariant] = useState(null);

    // Utility setter
    const update = (field, value) =>
        setFormData((prev) => ({ ...prev, [field]: value }));

    /* ---------- Image upload helpers ---------- */
    const validateAndUploadFiles = async (files, uploadFolder, onProgress) => {
        const fileArray = Array.from(files || []);
        const validFiles = [];
        const invalidFiles = [];

        for (const file of fileArray) {
            const res = validateImageFile(file);
            if (res.valid) validFiles.push(file);
            else invalidFiles.push(`${file.name}: ${res.error}`);
        }

        if (invalidFiles.length) {
            showWarning(`Skipped invalid files: ${invalidFiles.join("; ")}`);
        }
        if (!validFiles.length) return [];

        try {
            const urls = await uploadMultipleToCloudinary(
                validFiles,
                uploadFolder,
                onProgress
            );
            return urls;
        } catch (err) {
            showError("Failed to upload images");
            console.error(err);
            return [];
        }
    };

    const handleBaseImageUpload = async (e) => {
        const files = e.target.files;
        if (!files?.length) return;
        setUploading(true);
        const urls = await validateAndUploadFiles(files, "latsons/products");
        if (urls.length) {
            update("baseImages", [...formData.baseImages, ...urls]);
            showSuccess(`${urls.length} base image(s) uploaded`);
        }
        setUploading(false);
    };

    const removeBaseImage = (index) => {
        update(
            "baseImages",
            formData.baseImages.filter((_, i) => i !== index)
        );
    };

    /* ---------- Options & Variants ---------- */
    const addOption = () =>
        update("options", [...formData.options, { name: "", values: [] }]);

    const updateOption = (index, field, value) => {
        const opts = formData.options.map((o, i) =>
            i === index ? { ...o, [field]: value } : o
        );
        update("options", opts);
    };

    const removeOption = (index) => {
        const newOpts = formData.options.filter((_, i) => i !== index);
        update("options", newOpts);
        // if options changed, regenerate variants to keep consistency
        regenerateVariantsFromOptions(newOpts);
    };

    const regenerateVariantsFromOptions = (optionsArg = formData.options) => {
        const options = optionsArg || [];
        if (!options.length) return;

        const existing = formData.variants || [];

        const existingKeys = new Set(
            existing.map((v) => {
                const a = v.attributes || {};
                const k = Object.keys(a)[0];
                return `${k}:${a[k]}`;
            })
        );

        const variantsToAdd = [];

        for (const opt of options) {
            const optName = opt.name;
            const values = opt.values || [];

            for (const value of values) {
                const key = `${optName}:${value}`;

                if (existingKeys.has(key)) continue;

                variantsToAdd.push({
                    variantId: `variant-${Date.now() + Math.random() * 1000}`,
                    attributes: {
                        [optName]: value,
                    },
                    price: "",
                    colorName: "",
                    images: [],
                    stock: "",
                    sku: generateSKU({
                        brand: formData.brand,
                        name: formData.name,
                        attributes: { [optName]: value },
                    }),
                    active: true,
                });
            }
        }

        update("variants", [...existing, ...variantsToAdd]);
    };

    /* ---------- Variant manipulation ---------- */
    const addVariantManually = () => {
        const v = {
            variantId: `variant-${Date.now()}`,
            attributes: {},
            price: 0,
            colorName: "", // Changed from compareAt
            images: [],
            stock: 0,
            sku: generateSKU({
                brand: formData.brand,
                name: formData.name,
                attributes: {},
            }),
            active: true,
        };
        update("variants", [...formData.variants, v]);
        setExpandedVariant(formData.variants.length);
    };

    const updateVariant = (index, field, value) => {
        const vs = formData.variants.map((v, i) =>
            i === index ? { ...v, [field]: value } : v
        );
        update("variants", vs);
    };

    const removeVariant = (index) => {
        const vs = formData.variants.filter((_, i) => i !== index);
        update("variants", vs);
        setExpandedVariant(null);
    };

    const handleVariantImageUpload = async (variantIndex, e) => {
        const files = e.target.files;
        if (!files?.length) return;
        setUploading(true);
        const urls = await validateAndUploadFiles(files, "latsons/variants");
        if (urls.length) {
            const vs = formData.variants.map((v, i) =>
                i === variantIndex
                    ? { ...v, images: [...(v.images || []), ...urls] }
                    : v
            );
            update("variants", vs);
            showSuccess(`${urls.length} variant image(s) uploaded`);
        }
        setUploading(false);
    };

    const removeVariantImage = (variantIndex, imageIndex) => {
        const vs = formData.variants.map((v, i) =>
            i === variantIndex
                ? { ...v, images: v.images.filter((_, j) => j !== imageIndex) }
                : v
        );
        update("variants", vs);
    };

    /* ---------- Save ---------- */
    const validateForm = () => {
        if (!formData.name?.trim()) {
            showWarning("Product name is required");
            return false;
        }
        if (!formData.brand?.trim()) {
            showWarning("Product brand is required");
            return false;
        }
        if (!formData.category?.trim()) {
            showWarning("Product category is required");
            return false;
        }
        if (!formData.variants || formData.variants.length === 0) {
            showWarning("Add at least one variant");
            return false;
        }
        // ensure each variant has numeric price & stock
        for (const v of formData.variants) {
            if (isNaN(Number(v.price))) {
                showWarning("Every variant must have a numeric price");
                return false;
            }
            if (isNaN(Number(v.stock))) {
                showWarning("Every variant must have a numeric stock");
                return false;
            }
        }
        return true;
    };

    const handleSave = async () => {
        if (!validateForm()) return;

        const cleanedVariants = (formData.variants || []).map((v) => ({
            variantId: v.variantId || `variant-${Date.now()}`,
            attributes: v.attributes || {},
            price: Number(v.price || 0),
            colorName: v.colorName || "", // Changed from compareAt
            images: v.images || [],
            stock: Number(v.stock || 0),
            sku:
                v.sku ||
                generateSKU({
                    brand: formData.brand,
                    name: formData.name,
                    attributes: v.attributes || {},
                }),
            active: typeof v.active === "boolean" ? v.active : true,
        }));

        const payload = {
            name: formData.name,
            modelNumber: formData.modelNumber || "",
            description: formData.description || "",
            category: formData.category,
            brand: formData.brand,
            baseImages: formData.baseImages || [],
            options: formData.options || [],
            variants: cleanedVariants,
            keyFeatures: Array.isArray(formData.keyFeatures)
                ? formData.keyFeatures
                : typeof formData.keyFeatures === "string"
                ? formData.keyFeatures.split("\n").filter(Boolean)
                : [],
            specifications: Array.isArray(formData.specifications)
                ? formData.specifications
                : typeof formData.specifications === "string"
                ? formData.specifications.split("\n").filter(Boolean)
                : [],
            condition: formData.condition || "new",
            country: formData.country || "IN",
            isListed: !!formData.isListed,
        };

        try {
            setSaving(true);
            if (product?.id) {
                await updateProduct(product.id, payload);
                showSuccess("Product updated");
            } else {
                await createProduct(payload);
                showSuccess("Product created");
            }
            await onSave();
        } catch (err) {
            console.error(err);
            showError("Failed to save product");
        } finally {
            setSaving(false);
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[100] p-4 overflow-y-auto"
            onClick={onClose}
        >
            <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-zinc-900 border border-white/10 rounded-xl p-6 max-w-4xl w-full my-8 max-h-[90vh] overflow-y-auto"
            >
                <div className="flex justify-between items-start mb-6">
                    <h2 className="text-xl font-light tracking-tight">
                        {product ? "edit product" : "add product"}
                    </h2>
                    <button
                        onClick={onClose}
                        className="p-1 hover:bg-white/10 rounded transition-colors"
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="space-y-6">
                    {/* Basic */}
                    <div className="space-y-4">
                        <h3 className="text-sm font-medium text-white/80">
                            basic information
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-1">
                                <label className="text-xs text-white/60 px-1">
                                    Product Name *
                                </label>
                                <input
                                    type="text"
                                    placeholder="e.g., Latsons 20W PD Fast Adapter"
                                    value={formData.name}
                                    onChange={(e) =>
                                        update("name", e.target.value)
                                    }
                                    className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-white/30"
                                />
                            </div>

                            <div className="space-y-1">
                                <label className="text-xs text-white/60 px-1">
                                    Model Number
                                </label>
                                <input
                                    type="text"
                                    placeholder="e.g., LO-PD20-01"
                                    value={formData.modelNumber}
                                    onChange={(e) =>
                                        update("modelNumber", e.target.value)
                                    }
                                    className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-white/30"
                                />
                            </div>

                            <div className="space-y-1">
                                <label className="text-xs text-white/60 px-1">
                                    Brand *
                                </label>
                                <input
                                    type="text"
                                    placeholder="e.g., Latsons Originals"
                                    value={formData.brand}
                                    onChange={(e) =>
                                        update("brand", e.target.value)
                                    }
                                    className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-white/30"
                                />
                            </div>

                            <div className="space-y-1">
                                <label className="text-xs text-white/60 px-1">
                                    Category *
                                </label>
                                <select
                                    value={formData.category}
                                    onChange={(e) =>
                                        update("category", e.target.value)
                                    }
                                    className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-white/30"
                                >
                                    <option value="">Select category</option>
                                    <option value="charging-adapters">
                                        Charging Adapters
                                    </option>
                                    <option value="cables">Cables</option>
                                    <option value="usb-a-to-type-c-cables">
                                        USB-A to Type-C Cables
                                    </option>
                                    <option value="type-c-to-type-c-cables">
                                        Type-C to Type-C Cables
                                    </option>
                                    <option value="fast-charging-cables">
                                        Fast Charging Cables
                                    </option>
                                    <option value="other-mobile-accessories">
                                        Other Mobile Accessories
                                    </option>
                                    {formData.category === "accessories" && (
                                        <option value="accessories">
                                            Accessories (Legacy)
                                        </option>
                                    )}
                                </select>
                            </div>

                            <div className="space-y-1">
                                <label className="text-xs text-white/60 px-1">
                                    Condition
                                </label>
                                <select
                                    value={formData.condition}
                                    onChange={(e) =>
                                        update("condition", e.target.value)
                                    }
                                    className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-white/30"
                                >
                                    <option value="new">New</option>
                                </select>
                            </div>
                        </div>

                        <div className="space-y-1">
                            <label className="text-xs text-white/60 px-1">
                                Description
                            </label>
                            <textarea
                                placeholder="Full product description"
                                value={formData.description}
                                onChange={(e) =>
                                    update("description", e.target.value)
                                }
                                rows={3}
                                className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-white/30 resize-none"
                            />
                        </div>
                    </div>

                    {/* Base Images */}
                    <div className="space-y-4">
                        <h3 className="text-sm font-medium text-white/80">
                            base images
                        </h3>
                        <div className="flex flex-wrap gap-2">
                            {formData.baseImages.map((url, i) => (
                                <div
                                    key={i}
                                    className="relative w-20 h-20 rounded-lg overflow-hidden border border-white/10"
                                >
                                    <img
                                        src={url}
                                        alt=""
                                        className="w-full h-full object-cover"
                                    />
                                    <button
                                        onClick={() => removeBaseImage(i)}
                                        className="absolute top-1 right-1 p-1 bg-red-500 rounded-full hover:bg-red-600 transition-colors"
                                    >
                                        <X size={12} />
                                    </button>
                                </div>
                            ))}

                            <label className="w-20 h-20 flex items-center justify-center border-2 border-dashed border-white/20 rounded-lg hover:border-white/40 cursor-pointer transition-colors">
                                <input
                                    type="file"
                                    multiple
                                    accept="image/*"
                                    onChange={handleBaseImageUpload}
                                    className="hidden"
                                    disabled={uploading}
                                />
                                {uploading ? (
                                    <Loader2
                                        size={20}
                                        className="animate-spin"
                                    />
                                ) : (
                                    <Upload size={20} />
                                )}
                            </label>
                        </div>
                    </div>

                    {/* Options */}
                    <div className="space-y-4">
                        <div className="flex justify-between items-center">
                            <h3 className="text-sm font-medium text-white/80">
                                options
                            </h3>
                            <button
                                onClick={addOption}
                                className="text-xs px-3 py-1 bg-white/5 hover:bg-white/10 rounded transition-colors"
                            >
                                + add option
                            </button>
                        </div>

                        {formData.options.map((opt, i) => (
                            <div key={i} className="flex gap-2">
                                <input
                                    type="text"
                                    placeholder="Option name (e.g., color)"
                                    value={opt.name}
                                    onChange={(e) =>
                                        updateOption(i, "name", e.target.value)
                                    }
                                    className="flex-1 px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-sm focus:outline-none"
                                />
                                <input
                                    type="text"
                                    placeholder="Values (comma separated)"
                                    value={opt.values.join(", ")}
                                    onChange={(e) =>
                                        updateOption(
                                            i,
                                            "values",
                                            e.target.value
                                                .split(",")
                                                .map((v) => v.trim())
                                        )
                                    }
                                    className="flex-1 px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-sm focus:outline-none"
                                />
                                <button
                                    onClick={() => removeOption(i)}
                                    className="p-2 text-red-400 hover:bg-red-500/10 rounded transition-colors"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        ))}
                    </div>

                    {/* Variants */}
                    <div className="space-y-4">
                        <div className="flex justify-between items-center">
                            <h3 className="text-sm font-medium text-white/80">
                                variants *
                            </h3>
                            <div className="flex gap-2">
                                <button
                                    onClick={() =>
                                        regenerateVariantsFromOptions()
                                    }
                                    className="text-xs px-3 py-1 bg-white/5 hover:bg-white/10 rounded transition-colors"
                                >
                                    generate from options
                                </button>
                                <button
                                    onClick={addVariantManually}
                                    className="text-xs px-3 py-1 bg-white/5 hover:bg-white/10 rounded transition-colors"
                                >
                                    + add variant
                                </button>
                            </div>
                        </div>

                        {formData.variants.map((variant, i) => (
                            <div
                                key={i}
                                className="border border-white/10 rounded-lg p-4 space-y-3"
                            >
                                <div className="flex justify-between items-center">
                                    <button
                                        onClick={() =>
                                            setExpandedVariant(
                                                expandedVariant === i ? null : i
                                            )
                                        }
                                        className="flex items-center gap-2 text-sm"
                                    >
                                        {expandedVariant === i ? (
                                            <ChevronUp size={16} />
                                        ) : (
                                            <ChevronDown size={16} />
                                        )}{" "}
                                        Variant {i + 1}
                                    </button>
                                    <div className="flex items-center gap-2">
                                        <div className="text-xs text-white/50">
                                            {variant.sku}
                                        </div>
                                        <button
                                            onClick={() => removeVariant(i)}
                                            className="text-red-400 hover:bg-red-500/10 p-1 rounded transition-colors"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </div>

                                {expandedVariant === i && (
                                    <div className="space-y-3 pt-3 border-t border-white/10">
                                        <div className="grid grid-cols-2 gap-3">
                                            <input
                                                type="text"
                                                placeholder="Variant ID (optional)"
                                                value={variant.variantId}
                                                onChange={(e) =>
                                                    updateVariant(
                                                        i,
                                                        "variantId",
                                                        e.target.value
                                                    )
                                                }
                                                className="px-3 py-2 bg-white/5 border border-white/10 rounded text-sm focus:outline-none"
                                            />
                                            <input
                                                type="text"
                                                placeholder="SKU (auto if empty)"
                                                value={variant.sku}
                                                onChange={(e) =>
                                                    updateVariant(
                                                        i,
                                                        "sku",
                                                        e.target.value
                                                    )
                                                }
                                                className="px-3 py-2 bg-white/5 border border-white/10 rounded text-sm focus:outline-none"
                                            />

                                            <input
                                                type="number"
                                                placeholder="Price (INR)"
                                                value={variant.price}
                                                onChange={(e) =>
                                                    updateVariant(
                                                        i,
                                                        "price",
                                                        Number(e.target.value)
                                                    )
                                                }
                                                className="px-3 py-2 bg-white/5 border border-white/10 rounded text-sm focus:outline-none"
                                            />
                                            <input
                                                type="text"
                                                placeholder="Color Name (optional)"
                                                value={variant.colorName || ""}
                                                onChange={(e) =>
                                                    updateVariant(
                                                        i,
                                                        "colorName",
                                                        e.target.value
                                                    )
                                                }
                                                className="px-3 py-2 bg-white/5 border border-white/10 rounded text-sm focus:outline-none"
                                            />

                                            <input
                                                type="number"
                                                placeholder="Stock"
                                                value={variant.stock}
                                                onChange={(e) =>
                                                    updateVariant(
                                                        i,
                                                        "stock",
                                                        Number(e.target.value)
                                                    )
                                                }
                                                className="px-3 py-2 bg-white/5 border border-white/10 rounded text-sm focus:outline-none"
                                            />
                                            <input
                                                type="text"
                                                placeholder="Attributes preview (auto)"
                                                value={Object.entries(
                                                    variant.attributes || {}
                                                )
                                                    .map(
                                                        ([k, v]) => `${k}: ${v}`
                                                    )
                                                    .join(", ")}
                                                readOnly
                                                className="px-3 py-2 bg-white/10 border border-white/10 rounded text-sm focus:outline-none"
                                            />
                                        </div>

                                        {/* Variant Images */}
                                        <div className="space-y-2">
                                            <label className="text-xs text-white/60">
                                                Variant Images
                                            </label>
                                            <div className="flex flex-wrap gap-2">
                                                {(variant.images || []).map(
                                                    (url, j) => (
                                                        <div
                                                            key={j}
                                                            className="relative w-16 h-16 rounded border border-white/10 overflow-hidden"
                                                        >
                                                            <img
                                                                src={url}
                                                                alt=""
                                                                className="w-full h-full object-cover"
                                                            />
                                                            <button
                                                                onClick={() =>
                                                                    removeVariantImage(
                                                                        i,
                                                                        j
                                                                    )
                                                                }
                                                                className="absolute top-0 right-0 p-0.5 bg-red-500 rounded-bl"
                                                            >
                                                                <X size={10} />
                                                            </button>
                                                        </div>
                                                    )
                                                )}
                                                <label className="w-16 h-16 flex items-center justify-center border border-dashed border-white/20 rounded hover:border-white/40 cursor-pointer">
                                                    <input
                                                        type="file"
                                                        multiple
                                                        accept="image/*"
                                                        onChange={(e) =>
                                                            handleVariantImageUpload(
                                                                i,
                                                                e
                                                            )
                                                        }
                                                        className="hidden"
                                                        disabled={uploading}
                                                    />
                                                    {uploading ? (
                                                        <Loader2
                                                            size={16}
                                                            className="animate-spin"
                                                        />
                                                    ) : (
                                                        <Upload size={16} />
                                                    )}
                                                </label>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>

                    {/* Key Features */}
                    <div className="space-y-4">
                        <h3 className="text-sm font-medium text-white/80">
                            key features
                        </h3>
                        <textarea
                            placeholder="Enter features (one per line)"
                            value={(formData.keyFeatures || []).join("\n")}
                            onChange={(e) =>
                                update(
                                    "keyFeatures",
                                    e.target.value.split("\n").filter(Boolean)
                                )
                            }
                            rows={4}
                            className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-sm focus:outline-none resize-none"
                        />
                    </div>

                    {/* Technical Specifications */}
                    <div className="space-y-4">
                        <h3 className="text-sm font-medium text-white/80">
                            technical specifications
                        </h3>
                        <textarea
                            placeholder="Enter specifications (one per line, e.g., Connector: USB Type-C)"
                            value={(formData.specifications || []).join("\n")}
                            onChange={(e) =>
                                update(
                                    "specifications",
                                    e.target.value.split("\n").filter(Boolean)
                                )
                            }
                            rows={4}
                            className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-sm focus:outline-none resize-none"
                        />
                    </div>

                    {/* Listing */}
                    <div className="flex items-center gap-3">
                        <input
                            type="checkbox"
                            id="isListed"
                            checked={formData.isListed}
                            onChange={(e) =>
                                update("isListed", e.target.checked)
                            }
                            className="w-4 h-4 rounded"
                        />
                        <label htmlFor="isListed" className="text-sm">
                            List this product (visible to customers)
                        </label>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-3 pt-4 border-t border-white/10">
                        <button
                            onClick={onClose}
                            disabled={saving}
                            className="flex-1 px-4 py-2 bg-white/5 hover:bg-white/10 rounded-lg text-sm transition-colors disabled:opacity-50"
                        >
                            cancel
                        </button>
                        <button
                            onClick={handleSave}
                            disabled={saving || uploading}
                            className="flex-1 px-4 py-2 bg-white text-black rounded-lg hover:bg-white/90 text-sm transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                        >
                            {saving ? (
                                <>
                                    <Loader2
                                        size={16}
                                        className="animate-spin"
                                    />{" "}
                                    saving...
                                </>
                            ) : product ? (
                                "update product"
                            ) : (
                                "create product"
                            )}
                        </button>
                    </div>
                </div>
            </motion.div>
        </motion.div>
    );
};

export default Products;
