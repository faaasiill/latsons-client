import { createContext, useContext, useState, useEffect } from "react";
import {
    getSingleUserAddress,
    saveOrUpdateUserAddress,
} from "../firebase/addressService";
import {
    signUpWithEmail,
    signInWithEmail,
    signInWithGoogle,
    logOut,
    resetPassword,
    onAuthChange,
    checkIsAdmin,
    updateUserPhoneNumber,
    updateUserProfile,
    getAllUsers,
    getActiveUsers,
    getDeactivatedUsers,
    adminUpdateUser,
    deactivateUser,
    reactivateUser,
    permanentlyDeleteUser,
    setUserAdminStatus,
} from "../firebase/authService";

// Create context
const AuthContext = createContext({});

// Custom hook to use auth context
export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
};

// AuthProvider component
export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isAdmin, setIsAdmin] = useState(false);

    // Listen to auth state changes
    useEffect(() => {
        const unsubscribe = onAuthChange(async (user) => {
            setUser(user);

            if (user) {
                // Check admin status
                const adminStatus = await checkIsAdmin(user.uid);
                setIsAdmin(adminStatus);
            } else {
                setIsAdmin(false);
            }

            setLoading(false);
        });

        return unsubscribe;
    }, []);

    // Sign up function
    const signup = async (email, password, name, phoneNumber) => {
        try {
            setLoading(true);
            const userData = await signUpWithEmail({
                email,
                password,
                name,
                phoneNumber,
            });
            return userData;
        } catch (error) {
            throw new Error(error);
        } finally {
            setLoading(false);
        }
    };

    // Sign in function
    const signin = async (email, password) => {
        try {
            setLoading(true);
            const userData = await signInWithEmail(email, password);
            return userData;
        } catch (error) {
            throw new Error(error);
        } finally {
            setLoading(false);
        }
    };

    // Google sign in function
    const signinWithGoogle = async (phoneNumber = "") => {
        try {
            setLoading(true);
            const userData = await signInWithGoogle({ phoneNumber });
            return userData;
        } catch (error) {
            throw new Error(error);
        } finally {
            setLoading(false);
        }
    };

    // Logout function
    const logoutUser = async () => {
        try {
            setLoading(true);
            await logOut();
        } catch (error) {
            throw new Error(error);
        } finally {
            setLoading(false);
        }
    };

    // Password reset function
    const forgotPassword = async (email) => {
        try {
            await resetPassword(email);
        } catch (error) {
            throw new Error(error);
        }
    };

    // Update phone number
    const updatePhone = async (phoneNumber) => {
        try {
            if (!user) throw new Error("No user logged in");
            await updateUserPhoneNumber(user.uid, phoneNumber);
            // Refresh user data
            setUser({ ...user, phoneNumber });
        } catch (error) {
            throw new Error(error);
        }
    };

    // Update profile
    const updateProfile = async (updates) => {
        try {
            if (!user) throw new Error("No user logged in");
            await updateUserProfile(user.uid, updates);
            // Refresh user data
            setUser({ ...user, ...updates });
        } catch (error) {
            throw new Error(error);
        }
    };

    const value = {
        user,
        loading,
        isAdmin,
        signup,
        signin,
        signinWithGoogle,
        logoutUser,
        forgotPassword,
        updatePhone,
        updateProfile,

        // Correct address functions
        getSingleUserAddress,
        saveOrUpdateUserAddress,

        // Admin functions
        getAllUsers,
        getActiveUsers,
        getDeactivatedUsers,
        adminUpdateUser,
        deactivateUser,
        reactivateUser,
        permanentlyDeleteUser,
        setUserAdminStatus,
    };

    return (
        <AuthContext.Provider value={value}>
            {!loading && children}
        </AuthContext.Provider>
    );
};
