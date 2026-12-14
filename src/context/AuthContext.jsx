import { createContext, useContext, useState, useEffect, useCallback } from "react";

const loadAuthService = () => import("../firebase/authService");
const loadAddressService = () => import("../firebase/addressService");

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

    useEffect(() => {
        let active = true;
        let unsubscribe = () => {};

        const initAuth = async () => {
            try {
                const { onAuthChange, checkIsAdmin } = await loadAuthService();
                if (!active) return;

                unsubscribe = onAuthChange(async (currentUser) => {
                    if (!active) return;
                    setUser(currentUser);

                    if (currentUser) {
                        const adminStatus = await checkIsAdmin(currentUser.uid);
                        if (active) setIsAdmin(adminStatus);
                    } else {
                        setIsAdmin(false);
                    }

                    if (active) setLoading(false);
                });
            } catch (err) {
                console.error("Auth init failed:", err);
                if (active) setLoading(false);
            }
        };

        const isPublicLanding =
            typeof window !== "undefined" &&
            ["/", "/aboutUs", "/contactUs"].includes(window.location.pathname);

        let timer = null;
        let started = false;
        const interactionEvents = ["pointerdown", "keydown", "scroll", "touchstart"];

        const startOnce = () => {
            if (started) return;
            started = true;
            interactionEvents.forEach((ev) =>
                window.removeEventListener(ev, startOnce)
            );
            initAuth();
        };

        if (isPublicLanding) {
            interactionEvents.forEach((ev) =>
                window.addEventListener(ev, startOnce, {
                    passive: true,
                    once: true,
                })
            );
            timer = setTimeout(startOnce, 5000);
        } else {
            timer = setTimeout(startOnce, 0);
        }

        return () => {
            active = false;
            if (timer !== null) clearTimeout(timer);
            interactionEvents.forEach((ev) =>
                window.removeEventListener(ev, startOnce)
            );
            unsubscribe();
        };
    }, []);

    // Sign up function
    const signup = useCallback(async (email, password, name, phoneNumber) => {
        try {
            setLoading(true);
            const { signUpWithEmail } = await loadAuthService();
            return await signUpWithEmail({
                email,
                password,
                name,
                phoneNumber,
            });
        } catch (error) {
            throw new Error(error);
        } finally {
            setLoading(false);
        }
    }, []);

    // Sign in function
    const signin = useCallback(async (email, password) => {
        try {
            setLoading(true);
            const { signInWithEmail } = await loadAuthService();
            return await signInWithEmail(email, password);
        } catch (error) {
            throw new Error(error);
        } finally {
            setLoading(false);
        }
    }, []);

    // Google sign in function
    const signinWithGoogle = useCallback(async (phoneNumber = "") => {
        try {
            setLoading(true);
            const { signInWithGoogle } = await loadAuthService();
            return await signInWithGoogle({ phoneNumber });
        } catch (error) {
            throw new Error(error);
        } finally {
            setLoading(false);
        }
    }, []);

    // Logout function
    const logoutUser = useCallback(async () => {
        try {
            setLoading(true);
            const { logOut } = await loadAuthService();
            await logOut();
        } catch (error) {
            throw new Error(error);
        } finally {
            setLoading(false);
        }
    }, []);

    // Password reset function
    const forgotPassword = useCallback(async (email) => {
        try {
            const { resetPassword } = await loadAuthService();
            await resetPassword(email);
        } catch (error) {
            throw new Error(error);
        }
    }, []);

    // Update phone number
    const updatePhone = useCallback(
        async (phoneNumber) => {
            try {
                if (!user) throw new Error("No user logged in");
                const { updateUserPhoneNumber } = await loadAuthService();
                await updateUserPhoneNumber(user.uid, phoneNumber);
                setUser({ ...user, phoneNumber });
            } catch (error) {
                throw new Error(error);
            }
        },
        [user]
    );

    // Update profile
    const updateProfile = useCallback(
        async (updates) => {
            try {
                if (!user) throw new Error("No user logged in");
                const { updateUserProfile } = await loadAuthService();
                await updateUserProfile(user.uid, updates);
                setUser({ ...user, ...updates });
            } catch (error) {
                throw new Error(error);
            }
        },
        [user]
    );

    const getSingleUserAddress = useCallback(async (...args) => {
        const { getSingleUserAddress: fn } = await loadAddressService();
        return fn(...args);
    }, []);

    const saveOrUpdateUserAddress = useCallback(async (...args) => {
        const { saveOrUpdateUserAddress: fn } = await loadAddressService();
        return fn(...args);
    }, []);

    const getAllUsers = useCallback(async (...args) => {
        const { getAllUsers: fn } = await loadAuthService();
        return fn(...args);
    }, []);

    const getActiveUsers = useCallback(async (...args) => {
        const { getActiveUsers: fn } = await loadAuthService();
        return fn(...args);
    }, []);

    const getDeactivatedUsers = useCallback(async (...args) => {
        const { getDeactivatedUsers: fn } = await loadAuthService();
        return fn(...args);
    }, []);

    const adminUpdateUser = useCallback(async (...args) => {
        const { adminUpdateUser: fn } = await loadAuthService();
        return fn(...args);
    }, []);

    const deactivateUser = useCallback(async (...args) => {
        const { deactivateUser: fn } = await loadAuthService();
        return fn(...args);
    }, []);

    const reactivateUser = useCallback(async (...args) => {
        const { reactivateUser: fn } = await loadAuthService();
        return fn(...args);
    }, []);

    const permanentlyDeleteUser = useCallback(async (...args) => {
        const { permanentlyDeleteUser: fn } = await loadAuthService();
        return fn(...args);
    }, []);

    const setUserAdminStatus = useCallback(async (...args) => {
        const { setUserAdminStatus: fn } = await loadAuthService();
        return fn(...args);
    }, []);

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
        getSingleUserAddress,
        saveOrUpdateUserAddress,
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
            {children}
        </AuthContext.Provider>
    );
};
