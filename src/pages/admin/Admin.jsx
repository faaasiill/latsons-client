import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    LayoutDashboard,
    Package,
    Users,
    LogOut,
    Menu,
    X,
    ShoppingCart,
    SettingsIcon,
} from "lucide-react";

import Dashboard from "./Dashboard";
import Products from "./Products";
import UserManagement from "./UserManagement";
import AddressManagement from "./AddressManagement";
import Settings from "./Settings";
import Orders from "./Orders";
import { useAuth } from "../../context/AuthContext";
import { useAlert } from "../../context/AlertContext";

const Admin = () => {
    const [activeTab, setActiveTab] = useState("dashboard");
    const [sidebarOpen, setSidebarOpen] = useState(true);

    const { logoutUser } = useAuth();
    const { showSuccess, showError } = useAlert();

    const [selectedUserForAddress, setSelectedUserForAddress] = useState(null);

    // Auto close sidebar on mobile
    useEffect(() => {
        const checkMobile = () => {
            if (window.innerWidth < 1024) {
                setSidebarOpen(false);
            }
        };

        checkMobile();
        window.addEventListener("resize", checkMobile);
        return () => window.removeEventListener("resize", checkMobile);
    }, []);

    const navigation = [
        { id: "dashboard", label: "dashboard", icon: LayoutDashboard },
        { id: "products", label: "products", icon: Package },
        { id: "orders", label: "orders", icon: ShoppingCart },
        { id: "users", label: "users", icon: Users },
        { id: "address", label: "addresses", icon: Package },
        { id: "settings", label: "settings", icon: SettingsIcon },
    ];

    const renderContent = () => {
        switch (activeTab) {
            case "dashboard":
                return <Dashboard />;
            case "products":
                return <Products />;
            case "orders":
                return <Orders />;
            case "users":
                return (
                    <UserManagement
                        goToAddress={(user) => {
                            setSelectedUserForAddress(user);
                            setActiveTab("address");
                        }}
                    />
                );

            case "address":
                return (
                    <AddressManagement selectedUser={selectedUserForAddress} />
                );
            case "settings":
                return <Settings />;
            default:
                return <Dashboard />;
        }
    };

    const sidebarVariants = {
        hidden: { x: -256, opacity: 0 },
        visible: {
            x: 0,
            opacity: 1,
            transition: {
                duration: 0.7,
                ease: [0.25, 0.1, 0.25, 1],
                staggerChildren: 0.05,
                delayChildren: 0.1,
            },
        },
    };

    const itemVariants = {
        hidden: { opacity: 0, x: -20 },
        visible: {
            opacity: 1,
            x: 0,
            transition: { duration: 0.1, ease: "easeOut" },
        },
    };

    return (
        <div className="h-screen bg-black text-white flex">
            {/* Sidebar */}
            <AnimatePresence mode="wait">
                {sidebarOpen && (
                    <motion.aside
                        variants={sidebarVariants}
                        initial="hidden"
                        animate="visible"
                        exit="hidden"
                        className="fixed lg:relative z-40 h-screen w-64 border-r border-white/10 bg-black/50 backdrop-blur-xl"
                    >
                        <div className="flex flex-col h-full">
                            {/* Logo */}
                            <motion.div
                                variants={itemVariants}
                                className="p-6 border-b border-white/10 flex justify-between items-center"
                            >
                                <h1 className="text-xl tracking-tight font-light">
                                    latsons admin
                                </h1>
                                <button
                                    onClick={() => setSidebarOpen(false)}
                                    className="lg:hidden p-1 hover:bg-white/10 rounded transition-colors"
                                >
                                    <X size={20} />
                                </button>
                            </motion.div>

                            {/* Nav */}
                            <nav className="flex-1 p-4 space-y-1">
                                {navigation.map((item) => (
                                    <motion.button
                                        key={item.id}
                                        variants={itemVariants}
                                        onClick={() => setActiveTab(item.id)}
                                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm tracking-tight transition-all duration-300 ${
                                            activeTab === item.id
                                                ? "bg-white/10 text-white"
                                                : "text-white/60 hover:text-white hover:bg-white/5"
                                        }`}
                                    >
                                        <item.icon size={18} />
                                        <span>{item.label}</span>
                                    </motion.button>
                                ))}
                            </nav>

                            {/* Logout */}
                            <motion.div
                                variants={itemVariants}
                                className="p-4 border-t border-white/10"
                            >
                                <button
                                    onClick={async () => {
                                        try {
                                            await logoutUser();
                                            showSuccess(
                                                "Logged out successfully"
                                            );
                                        } catch (err) {
                                            showError("Logout failed");
                                        }
                                    }}
                                    className="w-full flex items-center gap-3 px-4 py-3 text-sm tracking-tight text-white/60 hover:text-white hover:bg-white/5 rounded-lg transition-all duration-300"
                                >
                                    <LogOut size={18} />
                                    <span>logout</span>
                                </button>
                            </motion.div>
                        </div>
                    </motion.aside>
                )}
            </AnimatePresence>

            {/* Overlay for mobile */}
            <AnimatePresence>
                {sidebarOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        onClick={() => setSidebarOpen(false)}
                        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-30 lg:hidden"
                    />
                )}
            </AnimatePresence>

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col h-screen lg:ml-0">
                {/* Header */}
                <header className="border-b border-white/10 bg-black/30 backdrop-blur-xl sticky top-0 z-30">
                    <div className="flex items-center px-6 py-4">
                        <button
                            onClick={() => setSidebarOpen(!sidebarOpen)}
                            className="lg:hidden p-2 hover:bg-white/5 rounded-lg transition-colors"
                        >
                            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
                        </button>

                        <div className="ml-auto flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-xs tracking-tight">
                                a
                            </div>
                        </div>
                    </div>
                </header>

                {/* Scrollable Content */}
                <main className="flex-1 overflow-auto">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={activeTab}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            transition={{ duration: 0.3 }}
                            className="p-6"
                        >
                            {renderContent()}
                        </motion.div>
                    </AnimatePresence>
                </main>
            </div>
        </div>
    );
};

export default Admin;
