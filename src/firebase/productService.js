import {
    getFirestore,
    collection,
    doc,
    addDoc,
    getDoc,
    getDocs,
    updateDoc,
    deleteDoc,
    query,
    where,
    orderBy,
    limit,
    startAfter,
    serverTimestamp,
} from "firebase/firestore";
import { app } from "./firebaseConfig";

// Initialize Firestore
const db = getFirestore(app);

// Collection reference
const PRODUCTS_COLLECTION = "products";

/**
 * Get all products with Pagination support
 * @param {Object} options - Query options
 * @returns {Promise<Object>} - Object containing products array and lastVisible doc
 */
export const getAllProductsA = async (options = {}) => {
    try {
        const {
            category = null,
            brand = null,
            isListed = null,
            limitCount = 10,
            lastVisible = null,
            orderByField = "createdAt",
            orderDirection = "desc",
        } = options;

        let q = collection(db, PRODUCTS_COLLECTION);
        const constraints = [];

        // Add Filters
        if (category) {
            const normalized = category.toLowerCase();

            const categoryAliases = {
                "charging-adapters": [
                    "charging-adapters",
                    "Charging Adapters",
                    "charging adapters",
                    "adapters",
                    "adapter",
                ],
                cables: [
                    "cables",
                    "Cables",
                    "usb-cables",
                    "type-c-cables",
                    "usb-a-to-type-c-cables",
                    "type-c-to-type-c-cables",
                    "fast-charging-cables",
                    "USB Cables",
                    "Type-C Cables",
                    "Fast Charging Cables",
                ],
                "usb-cables": [
                    "usb-cables",
                    "USB Cables",
                    "usb cables",
                    "usb-a-to-type-c-cables",
                    "USB-A to Type-C Cables",
                    "usb-a to type-c cables",
                ],
                "usb-a-to-type-c-cables": [
                    "usb-a-to-type-c-cables",
                    "USB-A to Type-C Cables",
                    "usb-a to type-c cables",
                    "usb-cables",
                    "USB Cables",
                ],
                "type-c-cables": [
                    "type-c-cables",
                    "Type-C Cables",
                    "type-c cables",
                    "type-c-to-type-c-cables",
                    "Type-C to Type-C Cables",
                    "type-c to type-c cables",
                ],
                "type-c-to-type-c-cables": [
                    "type-c-to-type-c-cables",
                    "Type-C to Type-C Cables",
                    "type-c to type-c cables",
                    "type-c-cables",
                    "Type-C Cables",
                ],
                "fast-charging-cables": [
                    "fast-charging-cables",
                    "Fast Charging Cables",
                    "fast charging cables",
                ],
                "other-mobile-accessories": [
                    "other-mobile-accessories",
                    "Other Mobile Accessories",
                    "other mobile accessories",
                    "accessories",
                    "accessory",
                ],
                accessories: ["accessory", "accessories"],
            };

            const categoryList = categoryAliases[normalized] || [normalized];

            constraints.push(where("category", "in", categoryList));
        }

        if (brand) constraints.push(where("brand", "==", brand));
        if (isListed !== null)
            constraints.push(where("isListed", "==", isListed));

        // Add Ordering
        constraints.push(orderBy(orderByField, orderDirection));

        //  Add Pagination Cursor
        if (lastVisible) {
            constraints.push(startAfter(lastVisible));
        }

        // Add Limit
        if (limitCount) constraints.push(limit(limitCount));

        q = query(q, ...constraints);

        const querySnapshot = await getDocs(q);
        const products = [];

        querySnapshot.forEach((doc) => {
            const data = doc.data();
            const { id: _, ...cleanData } = data;

            products.push({
                id: doc.id,
                ...cleanData,
            });
        });

        const lastVisibleDoc =
            querySnapshot.docs[querySnapshot.docs.length - 1];

        console.log(`Fetched ${products.length} products`);

        return { products, lastVisible: lastVisibleDoc };
    } catch (error) {
        console.error("Error getting products:", error);
        throw error;
    }
};

/**
 * Create a new product
 * @param {Object} productData - Product data matching the schema
 * @returns {Promise<string>} - Document ID of created product
 */
export const createProduct = async (productData) => {
    try {
        const productWithTimestamp = {
            ...productData,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
        };

        const docRef = await addDoc(
            collection(db, PRODUCTS_COLLECTION),
            productWithTimestamp
        );

        console.log("Product created with ID:", docRef.id);
        return docRef.id;
    } catch (error) {
        console.error("Error creating product:", error);
        throw error;
    }
};

/**
 * Get a single product by ID
 * @param {string} productId - Document ID
 * @returns {Promise<Object|null>} - Product data or null if not found
 */
export const getProductById = async (productId) => {
    try {
        const docRef = doc(db, PRODUCTS_COLLECTION, productId);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
            const data = docSnap.data();
            const { id: _, ...cleanData } = data;

            return {
                id: docSnap.id,
                ...cleanData,
            };
        } else {
            console.log("No product found with ID:", productId);
            return null;
        }
    } catch (error) {
        console.error("Error getting product:", error);
        throw error;
    }
};

/**
 * Get all products
 * @param {Object} options - Query options
 * @returns {Promise<Array>} - Array of products
 */
export const getAllProducts = async (options = {}) => {
    try {
        const {
            category = null,
            brand = null,
            isListed = null,
            limitCount = null,
            orderByField = "createdAt",
            orderDirection = "desc",
        } = options;

        let q = collection(db, PRODUCTS_COLLECTION);
        const constraints = [];

        // Add filters
        if (category) constraints.push(where("category", "==", category));
        if (brand) constraints.push(where("brand", "==", brand));
        if (isListed !== null)
            constraints.push(where("isListed", "==", isListed));

        // Add ordering
        constraints.push(orderBy(orderByField, orderDirection));

        // Add limit
        if (limitCount) constraints.push(limit(limitCount));

        q = query(q, ...constraints);

        const querySnapshot = await getDocs(q);
        const products = [];

        querySnapshot.forEach((doc) => {
            const data = doc.data();

            const { id: _, ...cleanData } = data;

            products.push({
                id: doc.id,
                ...cleanData,
            });
        });

        console.log(`Fetched ${products.length} products`);
        return products;
    } catch (error) {
        console.error("Error getting products:", error);
        throw error;
    }
};

/**
 * Update a product
 * @param {string} productId - Document ID
 * @param {Object} updates - Fields to update
 * @returns {Promise<void>}
 */
export const updateProduct = async (productId, updates) => {
    try {
        const docRef = doc(db, PRODUCTS_COLLECTION, productId);

        const updateData = {
            ...updates,
            updatedAt: serverTimestamp(),
        };

        await updateDoc(docRef, updateData);
        console.log("Product updated successfully:", productId);
    } catch (error) {
        console.error("Error updating product:", error);
        throw error;
    }
};

/**
 * Delete a product
 * @param {string} productId - Document ID
 * @returns {Promise<void>}
 */
export const deleteProduct = async (productId) => {
    try {
        const docRef = doc(db, PRODUCTS_COLLECTION, productId);
        await deleteDoc(docRef);
        console.log("Product deleted successfully:", productId);
    } catch (error) {
        console.error("Error deleting product:", error);
        throw error;
    }
};

/**
 * Get products by category
 * @param {string} category - Category name
 * @returns {Promise<Array>} - Array of products
 */
export const getProductsByCategory = async (category) => {
    return getAllProducts({ category });
};

/**
 * Get products by brand
 * @param {string} brand - Brand name
 * @returns {Promise<Array>} - Array of products
 */
export const getProductsByBrand = async (brand) => {
    return getAllProducts({ brand });
};

/**
 * Get listed products only
 * @returns {Promise<Array>} - Array of listed products
 */
export const getListedProducts = async () => {
    return getAllProducts({ isListed: true });
};

/**
 * Update product variant
 * @param {string} productId - Document ID
 * @param {string} variantId - Variant ID to update
 * @param {Object} variantUpdates - Variant fields to update
 * @returns {Promise<void>}
 */
export const updateProductVariant = async (
    productId,
    variantId,
    variantUpdates
) => {
    try {
        const product = await getProductById(productId);

        if (!product) {
            throw new Error("Product not found");
        }

        const updatedVariants = product.variants.map((variant) => {
            if (variant.variantId === variantId) {
                return { ...variant, ...variantUpdates };
            }
            return variant;
        });

        await updateProduct(productId, { variants: updatedVariants });
        console.log("Variant updated successfully");
    } catch (error) {
        console.error("Error updating variant:", error);
        throw error;
    }
};

/**
 * Update product stock for a variant
 * @param {string} productId - Document ID
 * @param {string} variantId - Variant ID
 * @param {number} newStock - New stock value
 * @returns {Promise<void>}
 */
export const updateVariantStock = async (productId, variantId, newStock) => {
    return updateProductVariant(productId, variantId, { stock: newStock });
};

/**
 * Toggle product listing status
 * @param {string} productId - Document ID
 * @returns {Promise<void>}
 */
export const toggleProductListing = async (productId) => {
    try {
        const product = await getProductById(productId);

        if (!product) {
            throw new Error("Product not found");
        }

        await updateProduct(productId, { isListed: !product.isListed });
        console.log("Product listing status toggled");
    } catch (error) {
        console.error("Error toggling listing:", error);
        throw error;
    }
};

/**
 * Safe product fetcher for product details page
 */
export const getProductDetails = async (productId) => {
    try {
        if (!productId || typeof productId !== "string") {
            console.error("Invalid product ID:", productId);
            return null;
        }

        const docRef = doc(db, PRODUCTS_COLLECTION, productId);
        const snapshot = await getDoc(docRef);

        if (!snapshot.exists()) return null;

        const raw = snapshot.data();
        const { id: _, ...clean } = raw;

        return { id: snapshot.id, ...clean };
    } catch (err) {
        console.error("getProductDetails error:", err);
        return null;
    }
};

export const getListedProductsForDetails = async () => {
    try {
        const q = query(
            collection(db, PRODUCTS_COLLECTION),
            where("isListed", "==", true)
        );

        const snap = await getDocs(q);
        const list = [];

        snap.forEach((docSnap) => {
            const data = docSnap.data();
            const { id: _, ...clean } = data;
            list.push({ id: docSnap.id, ...clean });
        });

        return list;
    } catch (err) {
        console.error("Error loading listed products:", err);
        return [];
    }
};
