import {
    getAuth,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signInWithPopup,
    GoogleAuthProvider,
    signOut,
    onAuthStateChanged,
    sendPasswordResetEmail,
    updateProfile,
    setPersistence,
    browserLocalPersistence,
} from "firebase/auth";
import {
    getFirestore,
    doc,
    setDoc,
    getDoc,
    getDocs,
    updateDoc,
    deleteDoc,
    collection,
    query,
    where,
    serverTimestamp,
} from "firebase/firestore";
import { app } from "./firebaseConfig";

const auth = getAuth(app);
const db = getFirestore(app);
const googleProvider = new GoogleAuthProvider();

const USERS_COLLECTION = "users";

setPersistence(auth, browserLocalPersistence);

/**
 * Create user document in Firestore
 * @param {string} uid - User ID from Firebase Auth
 * @param {Object} userData - User data
 * @returns {Promise<void>}
 */
const createUserDocument = async (uid, userData) => {
    try {
        const userRef = doc(db, USERS_COLLECTION, uid);
        const userDoc = {
            ...userData,
            isAdmin: false, // Default to false
            isListed: true, // Active user by default
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
        };

        await setDoc(userRef, userDoc);
        console.log("User document created successfully");
    } catch (error) {
        console.error("Error creating user document:", error);
        throw error;
    }
};

/**
 * Get user document from Firestore
 * @param {string} uid - User ID
 * @returns {Promise<Object|null>}
 */
export const getUserDocument = async (uid) => {
    try {
        const userRef = doc(db, USERS_COLLECTION, uid);
        const userSnap = await getDoc(userRef);

        if (userSnap.exists()) {
            return {
                uid,
                ...userSnap.data(),
            };
        }
        return null;
    } catch (error) {
        console.error("Error getting user document:", error);
        throw error;
    }
};

/**
 * Sign up with email and password
 * @param {Object} userData - { email, password, name, phoneNumber }
 * @returns {Promise<Object>} - User object
 */
export const signUpWithEmail = async ({
    email,
    password,
    name,
    phoneNumber,
}) => {
    try {
        // Validate inputs
        if (!email || !password || !name || !phoneNumber) {
            throw new Error("All fields are required");
        }

        // Create auth user
        const userCredential = await createUserWithEmailAndPassword(
            auth,
            email,
            password
        );
        const user = userCredential.user;

        // Update display name
        await updateProfile(user, { displayName: name });

        // Create user document in Firestore
        await createUserDocument(user.uid, {
            email,
            name,
            phoneNumber,
            displayName: name,
        });

        // Get complete user data
        const userData = await getUserDocument(user.uid);

        return {
            uid: user.uid,
            email: user.email,
            ...userData,
        };
    } catch (error) {
        console.error("Error signing up:", error);

        // Handle specific Firebase errors
        if (error.code === "auth/email-already-in-use") {
            throw new Error("This email is already registered");
        } else if (error.code === "auth/weak-password") {
            throw new Error("Password should be at least 6 characters");
        } else if (error.code === "auth/invalid-email") {
            throw new Error("Invalid email address");
        }

        throw error;
    }
};

/**
 * Sign in with email and password
 * @param {string} email
 * @param {string} password
 * @returns {Promise<Object>} - User object
 */
export const signInWithEmail = async (email, password) => {
    try {
        if (!email || !password) {
            throw new Error("Email and password are required");
        }

        const userCredential = await signInWithEmailAndPassword(
            auth,
            email,
            password
        );
        const user = userCredential.user;

        // Get user data from Firestore
        const userData = await getUserDocument(user.uid);

        // Check if user is delisted (soft deleted)
        if (userData && userData.isListed === false) {
            await signOut(auth);
            throw new Error(
                "This account has been deactivated. Please contact support."
            );
        }

        return {
            uid: user.uid,
            email: user.email,
            ...userData,
        };
    } catch (error) {
        console.error("Error signing in:", error);

        if (error.code === "auth/user-not-found") {
            throw new Error("No user found with this email");
        } else if (error.code === "auth/wrong-password") {
            throw new Error("Incorrect password");
        } else if (error.code === "auth/invalid-email") {
            throw new Error("Invalid email address");
        } else if (error.code === "auth/invalid-credential") {
            throw new Error("Invalid email or password");
        }

        throw error;
    }
};

/**
 * Sign in with Google
 * @param {Object} additionalData - { phoneNumber } (optional for existing users)
 * @returns {Promise<Object>} - User object
 */
export const signInWithGoogle = async (additionalData = {}) => {
    try {
        const result = await signInWithPopup(auth, googleProvider);
        const user = result.user;

        // Check if user document exists
        let userData = await getUserDocument(user.uid);

        // If new user, create document
        if (!userData) {
            const { phoneNumber = "" } = additionalData;

            await createUserDocument(user.uid, {
                email: user.email,
                name: user.displayName,
                displayName: user.displayName,
                phoneNumber,
                photoURL: user.photoURL || "",
                provider: "google",
            });

            userData = await getUserDocument(user.uid);
        } else {
            // Check if user is delisted (soft deleted)
            if (userData.isListed === false) {
                await signOut(auth);
                throw new Error(
                    "This account has been deactivated. Please contact support."
                );
            }
        }

        return {
            uid: user.uid,
            email: user.email,
            displayName: user.displayName,
            photoURL: user.photoURL,
            ...userData,
        };
    } catch (error) {
        console.error("Error signing in with Google:", error);

        if (error.code === "auth/popup-closed-by-user") {
            throw new Error("Sign-in popup was closed");
        } else if (error.code === "auth/cancelled-popup-request") {
            throw new Error("Sign-in was cancelled");
        }

        throw error;
    }
};

/**
 * Update user phone number (for Google sign-in users)
 * @param {string} uid - User ID
 * @param {string} phoneNumber
 * @returns {Promise<void>}
 */
export const updateUserPhoneNumber = async (uid, phoneNumber) => {
    try {
        const userRef = doc(db, USERS_COLLECTION, uid);
        await updateDoc(userRef, {
            phoneNumber,
            updatedAt: serverTimestamp(),
        });
        console.log("Phone number updated successfully");
    } catch (error) {
        console.error("Error updating phone number:", error);
        throw error;
    }
};

/**
 * Update user profile
 * @param {string} uid - User ID
 * @param {Object} updates - Fields to update
 * @returns {Promise<void>}
 */
export const updateUserProfile = async (uid, updates) => {
    try {
        const userRef = doc(db, USERS_COLLECTION, uid);
        await updateDoc(userRef, {
            ...updates,
            updatedAt: serverTimestamp(),
        });
        console.log("User profile updated successfully");
    } catch (error) {
        console.error("Error updating user profile:", error);
        throw error;
    }
};

/**
 * Sign out
 * @returns {Promise<void>}
 */
export const logOut = async () => {
    try {
        await signOut(auth);
        console.log("User signed out successfully");
    } catch (error) {
        console.error("Error signing out:", error);
        throw error;
    }
};

/**
 * Send password reset email
 * @param {string} email
 * @returns {Promise<void>}
 */
export const resetPassword = async (email) => {
    try {
        await sendPasswordResetEmail(auth, email);
        console.log("Password reset email sent");
    } catch (error) {
        console.error("Error sending password reset email:", error);

        if (error.code === "auth/user-not-found") {
            throw new Error("No user found with this email");
        } else if (error.code === "auth/invalid-email") {
            throw new Error("Invalid email address");
        }

        throw error;
    }
};

/**
 * Get current user
 * @returns {Object|null} - Current user or null
 */
export const getCurrentUser = () => {
    return auth.currentUser;
};

/**
 * Check if user is admin
 * @param {string} uid - User ID
 * @returns {Promise<boolean>}
 */
export const checkIsAdmin = async (uid) => {
    try {
        const userData = await getUserDocument(uid);
        return userData?.isAdmin || false;
    } catch (error) {
        console.error("Error checking admin status:", error);
        return false;
    }
};

/**
 * Auth state observer
 * @param {Function} callback - Called with user object when auth state changes
 * @returns {Function} - Unsubscribe function
 */
export const onAuthChange = (callback) => {
    return onAuthStateChanged(auth, async (user) => {
        if (user) {
            // User is signed in
            const userData = await getUserDocument(user.uid);

            // Check if user is delisted
            if (userData && userData.isListed === false) {
                await signOut(auth);
                callback(null);
                return;
            }

            callback({
                uid: user.uid,
                email: user.email,
                displayName: user.displayName,
                photoURL: user.photoURL,
                ...userData,
            });
        } else {
            // User is signed out
            callback(null);
        }
    });
};

// ========== ADMIN FUNCTIONS ==========

/**
 * Get all users (Admin only)
 * @param {Object} options - Query options
 * @returns {Promise<Array>} - Array of users
 */
export const getAllUsers = async (options = {}) => {
    try {
        const { isListed = null, isAdmin = null } = options;

        let q = collection(db, USERS_COLLECTION);
        const constraints = [];

        // Add filters
        if (isListed !== null)
            constraints.push(where("isListed", "==", isListed));
        if (isAdmin !== null) constraints.push(where("isAdmin", "==", isAdmin));

        if (constraints.length > 0) {
            q = query(q, ...constraints);
        }

        const querySnapshot = await getDocs(q);
        const users = [];

        querySnapshot.forEach((doc) => {
            users.push({
                uid: doc.id,
                ...doc.data(),
            });
        });

        return users;
    } catch (error) {
        console.error("Error getting users:", error);
        throw error;
    }
};

/**
 * Get active users only (Admin only)
 * @returns {Promise<Array>}
 */
export const getActiveUsers = async () => {
    return getAllUsers({ isListed: true });
};

/**
 * Get deactivated users only (Admin only)
 * @returns {Promise<Array>}
 */
export const getDeactivatedUsers = async () => {
    return getAllUsers({ isListed: false });
};

/**
 * Update user by admin (Admin only)
 * @param {string} uid - User ID
 * @param {Object} updates - Fields to update
 * @returns {Promise<void>}
 */
export const adminUpdateUser = async (uid, updates) => {
    try {
        const userRef = doc(db, USERS_COLLECTION, uid);

        // Prevent updating certain fields
        const { uid: _, createdAt, ...allowedUpdates } = updates;

        await updateDoc(userRef, {
            ...allowedUpdates,
            updatedAt: serverTimestamp(),
        });
        console.log("User updated by admin successfully");
    } catch (error) {
        console.error("Error updating user by admin:", error);
        throw error;
    }
};

/**
 * Soft delete user - set isListed to false (Admin only)
 * @param {string} uid - User ID
 * @returns {Promise<void>}
 */
export const deactivateUser = async (uid) => {
    try {
        const userRef = doc(db, USERS_COLLECTION, uid);
        await updateDoc(userRef, {
            isListed: false,
            updatedAt: serverTimestamp(),
        });
        console.log("User deactivated successfully");
    } catch (error) {
        console.error("Error deactivating user:", error);
        throw error;
    }
};

/**
 * Reactivate user - set isListed to true (Admin only)
 * @param {string} uid - User ID
 * @returns {Promise<void>}
 */
export const reactivateUser = async (uid) => {
    try {
        const userRef = doc(db, USERS_COLLECTION, uid);
        await updateDoc(userRef, {
            isListed: true,
            updatedAt: serverTimestamp(),
        });
        console.log("User reactivated successfully");
    } catch (error) {
        console.error("Error reactivating user:", error);
        throw error;
    }
};

/**
 * Hard delete user - permanently remove from Firestore (Admin only)
 * WARNING: This cannot be undone!
 * @param {string} uid - User ID
 * @returns {Promise<void>}
 */
export const permanentlyDeleteUser = async (uid) => {
    try {
        const userRef = doc(db, USERS_COLLECTION, uid);
        await deleteDoc(userRef);
        console.log("User permanently deleted");
    } catch (error) {
        console.error("Error permanently deleting user:", error);
        throw error;
    }
};

/**
 * Set user admin status (Super Admin only)
 * @param {string} uid - User ID
 * @param {boolean} isAdmin - Admin status
 * @returns {Promise<void>}
 */
export const setUserAdminStatus = async (uid, isAdmin) => {
    try {
        const userRef = doc(db, USERS_COLLECTION, uid);
        await updateDoc(userRef, {
            isAdmin,
            updatedAt: serverTimestamp(),
        });
        console.log(`User admin status set to ${isAdmin}`);
    } catch (error) {
        console.error("Error setting admin status:", error);
        throw error;
    }
};

export { auth };
