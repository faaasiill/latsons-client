import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
    getWhatsAppSettings,
    addWhatsAppNumber,
    deleteWhatsAppNumber,
    setActiveWhatsAppNumber,
} from "../../firebase/whatsappSettingsService";
import { useAlert } from "../../context/AlertContext";
import { Trash2, CheckCircle2 } from "lucide-react";

const Settings = () => {
    const { showSuccess, showError } = useAlert();

    const [loading, setLoading] = useState(true);
    const [numbers, setNumbers] = useState([]);
    const [activeId, setActiveId] = useState(null);

    const [form, setForm] = useState({
        name: "",
        number: "",
    });

    const cleanNumber = (num) => {
        if (!num) return "";
        // Remove all non-digits
        let n = num.replace(/\D/g, "");
        // Remove leading country code 91
        if (n.startsWith("91") && n.length > 10) {
            n = n.slice(2);
        }
        return n;
    };

    // Load settings on mount
    useEffect(() => {
        (async () => {
            try {
                const data = await getWhatsAppSettings();

                setNumbers(data?.numbers || []);

                const active = data?.numbers?.find((n) => n.isActive);
                setActiveId(active?.id || null);
            } catch {
                showError("Failed to load settings");
            } finally {
                setLoading(false);
            }
        })();
    }, []);

    const handleAdd = async () => {
        if (!form.name.trim() || !form.number.trim()) {
            showError("Please fill both fields");
            return;
        }

        const cleaned = cleanNumber(form.number);

        if (cleaned.length !== 10) {
            showError("Invalid phone number");
            return;
        }

        try {
            await addWhatsAppNumber({
                name: form.name.trim(),
                number: cleaned,
            });

            const data = await getWhatsAppSettings();
            setNumbers(data.numbers);
            setForm({ name: "", number: "" });
            showSuccess("Number added successfully");
        } catch {
            showError("Failed to add number");
        }
    };

    const handleDelete = async (id) => {
        try {
            await deleteWhatsAppNumber(id);
            const data = await getWhatsAppSettings();
            setNumbers(data.numbers);

            const active = data.numbers.find((n) => n.isActive);
            setActiveId(active?.id || null);

            showSuccess("Number deleted");
        } catch {
            showError("Failed to delete");
        }
    };

    const handleActivate = async (id) => {
        try {
            setActiveId(id);
            await setActiveWhatsAppNumber(id);
            showSuccess("Active number updated");
        } catch {
            showError("Failed to update active number");
        }
    };

    if (loading)
        return (
            <div className="text-center py-20 text-zinc-400 tracking-tight">
                Loading Settings…
            </div>
        );

    return (
        <div className="space-y-8 max-w-5xl mx-auto tracking-tight">
            {/* Title */}
            <h1 className="text-3xl font-light tracking-tight">
                system settings
            </h1>

            {/* Add Number Block */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-6 rounded-xl border border-white/10 bg-white/5 backdrop-blur-sm space-y-4"
            >
                <h2 className="text-lg tracking-tight font-light">
                    add whatsapp number
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input
                        placeholder="Name (ex: Sales Team)"
                        className="px-4 py-3 bg-black/40 border border-white/10 rounded-xl text-white placeholder-white/30"
                        value={form.name}
                        onChange={(e) =>
                            setForm({ ...form, name: e.target.value })
                        }
                    />

                    <input
                        placeholder="Phone Number (+91...)"
                        className="px-4 py-3 bg-black/40 border border-white/10 rounded-xl text-white placeholder-white/30"
                        value={form.number}
                        onChange={(e) =>
                            setForm({ ...form, number: e.target.value })
                        }
                    />
                </div>

                <button
                    onClick={handleAdd}
                    className="px-6 py-3 bg-white text-black rounded-xl font-medium hover:bg-white/90 transition tracking-tight"
                >
                    add number
                </button>
            </motion.div>

            {/* Numbers List */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-xl border border-white/10 bg-white/5 backdrop-blur-sm p-6"
            >
                <h2 className="text-lg tracking-tight font-light mb-4">
                    whatsapp numbers
                </h2>

                <div className="space-y-3">
                    {numbers.map((item, index) => (
                        <motion.div
                            key={item.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.05 }}
                            className="flex items-center justify-between p-4 rounded-lg bg-black/30 border border-white/10 hover:bg-black/40 transition"
                        >
                            {/* Left side */}
                            <div>
                                <p className="text-lg font-light">
                                    {item.name}
                                </p>
                                <p className="text-sm text-white/50">
                                    {item.number}
                                </p>
                            </div>

                            {/* Right side */}
                            <div className="flex items-center gap-3">
                                {/* Activate */}
                                <button
                                    onClick={() => handleActivate(item.id)}
                                    className={`px-4 py-2 text-sm rounded-lg transition flex items-center gap-2 ${
                                        activeId === item.id
                                            ? "bg-green-500/20 text-green-400 border border-green-400/30"
                                            : "bg-white/10 text-white hover:bg-white/20"
                                    }`}
                                >
                                    {activeId === item.id ? (
                                        <>
                                            <CheckCircle2 size={16} /> active
                                        </>
                                    ) : (
                                        "set active"
                                    )}
                                </button>

                                {/* Delete */}
                                <button
                                    onClick={() => handleDelete(item.id)}
                                    className="px-3 py-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        </motion.div>
                    ))}

                    {numbers.length === 0 && (
                        <p className="text-white/50 text-sm">
                            No numbers added yet.
                        </p>
                    )}
                </div>
            </motion.div>
        </div>
    );
};

export default Settings;
