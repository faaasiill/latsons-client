import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    MoreVertical,
    Search,
    UserCheck,
    UserX,
    Shield,
    ShieldOff,
    Trash2,
    X,
    ArrowUpRight,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useAlert } from "../../context/AlertContext";
import Portal from "../../components/Portals/Portal";

const UserManagement = ({ goToAddress }) => {
    const [users, setUsers] = useState([]);
    const [filteredUsers, setFilteredUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [filterRole, setFilterRole] = useState("all");
    const [filterStatus, setFilterStatus] = useState("all");

    const [activeMenuUser, setActiveMenuUser] = useState(null);
    const [menuPosition, setMenuPosition] = useState({ top: 0, left: 0 });

    const [showDeleteModal, setShowDeleteModal] = useState(null);

    const {
        getAllUsers,
        deactivateUser,
        reactivateUser,
        setUserAdminStatus,
        permanentlyDeleteUser,
        user: currentUser,
    } = useAuth();

    const { showSuccess, showError, showWarning } = useAlert();

    //    FETCH USERS
    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            setLoading(true);
            const all = await getAllUsers();
            setUsers(all);
        } catch (err) {
            showError("Failed to fetch users");
        } finally {
            setLoading(false);
        }
    };

    //    FILTER USERS
    useEffect(() => {
        let filtered = [...users];

        if (searchQuery) {
            filtered = filtered.filter(
                (u) =>
                    u.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    u.email
                        ?.toLowerCase()
                        .includes(searchQuery.toLowerCase()) ||
                    u.phoneNumber?.includes(searchQuery)
            );
        }

        if (filterRole !== "all") {
            filtered = filtered.filter((u) =>
                filterRole === "admin" ? u.isAdmin : !u.isAdmin
            );
        }

        if (filterStatus !== "all") {
            filtered = filtered.filter((u) =>
                filterStatus === "active" ? u.isListed : !u.isListed
            );
        }

        setFilteredUsers(filtered);
    }, [users, searchQuery, filterRole, filterStatus]);

    //    MENU - TOGGLE & POSITION
    const openMenu = (event, user) => {
        // Toggle same user menu
        if (activeMenuUser?.uid === user.uid) {
            closeMenu();
            return;
        }

        const rect = event.currentTarget.getBoundingClientRect();
        setMenuPosition({
            top: rect.bottom + 8,
            left: rect.right - 190,
        });

        setActiveMenuUser(user);
    };

    const closeMenu = () => setActiveMenuUser(null);

    //    CLOSE MENU ON OUTSIDE CLICK & ESC
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (!activeMenuUser) return;

            if (
                !e.target.closest(".user-action-menu") &&
                !e.target.closest(".menu-btn")
            ) {
                closeMenu();
            }
        };

        const handleEsc = (e) => {
            if (e.key === "Escape") closeMenu();
        };

        document.addEventListener("mousedown", handleClickOutside);
        document.addEventListener("keydown", handleEsc);

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("keydown", handleEsc);
        };
    }, [activeMenuUser]);

    //    USER ACTIONS
    const handleToggleStatus = async (uid, status) => {
        try {
            status ? await deactivateUser(uid) : await reactivateUser(uid);
            showSuccess("Status updated");
            fetchUsers();
        } catch (err) {
            showError("Failed to update");
        } finally {
            closeMenu();
        }
    };

    const handleToggleAdmin = async (uid, isAdmin) => {
        if (uid === currentUser?.uid) {
            showWarning("You cannot modify your own admin role");
            return;
        }

        try {
            await setUserAdminStatus(uid, !isAdmin);
            showSuccess("Admin updated");
            fetchUsers();
        } catch {
            showError("Failed");
        } finally {
            closeMenu();
        }
    };

    const handleDeleteUser = async (uid) => {
        if (uid === currentUser?.uid) {
            showWarning("You cannot delete yourself");
            return;
        }

        try {
            await permanentlyDeleteUser(uid);
            showSuccess("User deleted");
            fetchUsers();
        } catch {
            showError("Failed");
        } finally {
            setShowDeleteModal(null);
        }
    };

    //    DATE FORMATTER
    const formatDate = (ts) => {
        if (!ts) return "N/A";
        const d = ts.toDate ? ts.toDate() : new Date(ts.seconds * 1000);
        return d.toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
        });
    };

    //    LOADING
    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="animate-spin w-12 h-12 border-t-2 border-b-2 border-white/60 rounded-full"></div>
            </div>
        );
    }

    //    RENDER
    return (
        <div className="space-y-6 max-w-7xl mx-auto px-4">
            <h1 className="text-2xl font-light tracking-tight">
                user management
            </h1>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1">
                    <Search
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40"
                        size={18}
                    />
                    <input
                        type="text"
                        placeholder="search..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 bg-white/5 border border-white/10 rounded-lg text-sm"
                    />
                </div>

                <select
                    value={filterRole}
                    onChange={(e) => setFilterRole(e.target.value)}
                    className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-sm"
                >
                    <option value="all">all roles</option>
                    <option value="admin">admin only</option>
                    <option value="customer">customer only</option>
                </select>

                <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-sm"
                >
                    <option value="all">all status</option>
                    <option value="active">active only</option>
                    <option value="inactive">inactive only</option>
                </select>
            </div>

            {/* Table */}
            <div className="rounded-xl border border-white/10 bg-white/5 backdrop-blur-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="border-b border-white/10 text-white/60 text-xs">
                            <tr>
                                <th className="px-6 py-4 text-left">user</th>
                                <th className="px-6 py-4 text-left">contact</th>
                                <th className="px-6 py-4 text-left">role</th>
                                <th className="px-6 py-4 text-left">status</th>
                                <th className="px-6 py-4 text-left">joined</th>
                                <th className="px-6 py-4 text-left">actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {filteredUsers.map((user, i) => (
                                <motion.tr
                                    key={user.uid}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: i * 0.05 }}
                                    className="border-b border-white/5 hover:bg-white/5"
                                >
                                    <td className="px-6 py-4 flex items-center gap-3">
                                        {user.photoURL ? (
                                            <img
                                                src={user.photoURL}
                                                className="w-8 h-8 rounded-full"
                                            />
                                        ) : (
                                            <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-xs">
                                                {user.name
                                                    ?.charAt(0)
                                                    .toUpperCase()}
                                            </div>
                                        )}
                                        {user.name}
                                    </td>

                                    <td className="px-6 py-4 text-white/60">
                                        <div>{user.email}</div>
                                        {user.phoneNumber && (
                                            <div className="text-xs text-white/40">
                                                {user.phoneNumber}
                                            </div>
                                        )}
                                    </td>

                                    <td className="px-6 py-4">
                                        <span
                                            className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs ${
                                                user.isAdmin
                                                    ? "bg-purple-500/10 text-purple-400"
                                                    : "bg-blue-500/10 text-blue-400"
                                            }`}
                                        >
                                            {user.isAdmin && (
                                                <Shield size={12} />
                                            )}
                                            {user.isAdmin
                                                ? "admin"
                                                : "customer"}
                                        </span>
                                    </td>

                                    <td className="px-6 py-4">
                                        <span
                                            className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs ${
                                                user.isListed
                                                    ? "bg-green-500/10 text-green-400"
                                                    : "bg-red-500/10 text-red-400"
                                            }`}
                                        >
                                            {user.isListed ? (
                                                <UserCheck size={12} />
                                            ) : (
                                                <UserX size={12} />
                                            )}
                                            {user.isListed
                                                ? "active"
                                                : "inactive"}
                                        </span>
                                    </td>

                                    <td className="px-6 py-4 text-white/60">
                                        {formatDate(user.createdAt)}
                                    </td>

                                    <td className="px-6 py-4">
                                        <button
                                            onClick={(e) => openMenu(e, user)}
                                            className="menu-btn p-1 hover:bg-white/10 rounded"
                                        >
                                            <MoreVertical size={16} />
                                        </button>
                                    </td>
                                    <td className="px-6 py-4 items-center gap-2">
                                        {/* Go to Address Button */}
                                        <button
                                            onClick={() => goToAddress(user)}
                                            className="px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 text-xs hover:bg-blue-500/30 transition flex items-center gap-1"
                                        >
                                            <span>address</span>
                                            <ArrowUpRight
                                                size={13}
                                                className="mt-[1px]"
                                            />
                                        </button>
                                    </td>
                                </motion.tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* ACTION MENU PORTAL */}
            <AnimatePresence>
                {activeMenuUser && (
                    <Portal>
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="user-action-menu fixed z-[9999] w-48 bg-zinc-900 border text-white border-white/10 rounded-lg shadow-xl p-1"
                            style={{
                                top: menuPosition.top,
                                left: menuPosition.left,
                            }}
                        >
                            <button
                                onClick={() =>
                                    handleToggleStatus(
                                        activeMenuUser.uid,
                                        activeMenuUser.isListed
                                    )
                                }
                                className="w-full px-4 py-2 text-left text-sm hover:bg-white/5 flex gap-2"
                            >
                                {activeMenuUser.isListed ? (
                                    <UserX size={14} />
                                ) : (
                                    <UserCheck size={14} />
                                )}
                                {activeMenuUser.isListed
                                    ? "deactivate"
                                    : "activate"}
                            </button>

                            <button
                                onClick={() =>
                                    handleToggleAdmin(
                                        activeMenuUser.uid,
                                        activeMenuUser.isAdmin
                                    )
                                }
                                className="w-full px-4 py-2 text-left text-sm hover:bg-white/5 flex gap-2"
                                disabled={
                                    activeMenuUser.uid === currentUser?.uid
                                }
                            >
                                {activeMenuUser.isAdmin ? (
                                    <ShieldOff size={14} />
                                ) : (
                                    <Shield size={14} />
                                )}
                                {activeMenuUser.isAdmin
                                    ? "revoke admin"
                                    : "make admin"}
                            </button>

                            <button
                                onClick={() => {
                                    setShowDeleteModal(activeMenuUser);
                                    closeMenu();
                                }}
                                className="w-full px-4 py-2 text-left text-sm hover:bg-red-500/10 text-red-400 flex gap-2"
                                disabled={
                                    activeMenuUser.uid === currentUser?.uid
                                }
                            >
                                <Trash2 size={14} />
                                delete user
                            </button>
                        </motion.div>
                    </Portal>
                )}
            </AnimatePresence>

            {/* DELETE MODAL */}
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
                            initial={{ scale: 0.95 }}
                            animate={{ scale: 1 }}
                            exit={{ scale: 0.95 }}
                            onClick={(e) => e.stopPropagation()}
                            className="bg-zinc-900 border border-white/10 rounded-xl p-6 max-w-md w-full"
                        >
                            <div className="flex justify-between items-start mb-4">
                                <h3 className="text-lg font-light tracking-tight">
                                    confirm deletion
                                </h3>
                                <button
                                    onClick={() => setShowDeleteModal(null)}
                                    className="p-1 hover:bg-white/10 rounded"
                                >
                                    <X size={18} />
                                </button>
                            </div>

                            <p className="text-sm text-white/60 mb-6">
                                are you sure you want to permanently delete{" "}
                                <span className="text-white">
                                    {showDeleteModal.name}
                                </span>
                                ? this action cannot be undone.
                            </p>

                            <div className="flex gap-3">
                                <button
                                    onClick={() => setShowDeleteModal(null)}
                                    className="flex-1 px-4 py-2 bg-white/5 hover:bg-white/10 rounded-lg text-sm"
                                >
                                    cancel
                                </button>
                                <button
                                    onClick={() =>
                                        handleDeleteUser(showDeleteModal.uid)
                                    }
                                    className="flex-1 px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg text-sm"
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

export default UserManagement;
