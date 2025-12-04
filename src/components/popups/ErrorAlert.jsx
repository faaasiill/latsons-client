import React from "react";
import { motion } from "framer-motion";

export const ErrorAlert = ({ message, onClose }) => {
    return (
        <motion.div
            initial={{ opacity: 0, y: -100, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -100, scale: 0.8 }}
            transition={{
                type: "spring",
                stiffness: 300,
                damping: 25,
            }}
            className="relative mx-auto w-[90%] max-w-md px-4 py-3 sm:px-6 sm:py-4 
                 rounded-lg shadow-2xl flex items-start gap-3 
                 bg-gradient-to-r from-red-500/10 to-red-600/10 
                 border border-red-500/30 backdrop-blur-sm"
        >
            <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ delay: 0.1, type: "spring", stiffness: 200 }}
                className="flex-shrink-0"
            >
                <svg
                    className="w-6 h-6 text-red-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                </svg>
            </motion.div>

            <div className="flex-1 pt-0.5">
                <motion.p
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.15 }}
                    className="text-sm sm:text-base font-medium text-red-200"
                >
                    {message}
                </motion.p>
            </div>

            <motion.button
                whileHover={{ scale: 1.1, rotate: 90 }}
                whileTap={{ scale: 0.9 }}
                onClick={onClose}
                className="flex-shrink-0 p-1 rounded-full transition-colors 
                   hover:bg-red-500/20 text-red-300 hover:text-red-200"
            >
                <svg
                    className="w-5 h-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M6 18L18 6M6 6l12 12"
                    />
                </svg>
            </motion.button>

            <motion.div
                initial={{ scaleX: 1 }}
                animate={{ scaleX: 0 }}
                transition={{ duration: 5, ease: "linear" }}
                className="absolute bottom-0 left-0 right-0 
                   h-1 rounded-b-lg origin-left bg-red-500/50"
            />
        </motion.div>
    );
};

export default ErrorAlert;
